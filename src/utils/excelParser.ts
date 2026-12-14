import * as XLSX from 'xlsx';
import type {
  AppSettings,
  ColumnMapping,
  ExportedConfig,
  ParsedSpreadsheet,
  Participant,
  WinnerRecord,
} from '../types/doorprize';
import { sanitizeSettings } from './storage';

const NAME_HEADER_KEYWORDS = [
  'nama',
  'name',
  'peserta',
  'nama lengkap',
  'full name',
  'fullname',
  'jemaat',
  'anggota',
];

const TICKET_HEADER_KEYWORDS = [
  'no',
  'no.',
  'nomor',
  'no undian',
  'nomor undian',
  'id',
  'kode',
  'kupon',
  'ticket',
  'tiket',
];

const GROUP_HEADER_KEYWORDS = [
  'asal',
  'kelompok',
  'wilayah',
  'komisi',
  'sektor',
  'rayon',
  'komsel',
  'divisi',
  'kategori',
  'group',
  'keterangan',
  'gereja',
  'instansi',
  'alamat',
];

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
}

function findMatchingHeader(headers: string[], keywords: string[]): string | undefined {
  for (const header of headers) {
    const norm = normalizeHeader(header);
    if (keywords.includes(norm)) {
      return header;
    }
  }
  for (const header of headers) {
    const norm = normalizeHeader(header);
    if (keywords.some((kw) => norm.includes(kw))) {
      return header;
    }
  }
  return undefined;
}

export function createParticipantId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function parseSpreadsheetBuffer(
  buffer: ArrayBuffer,
  forceFirstRowAsHeader?: boolean,
): ParsedSpreadsheet {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('File Excel/CSV tidak memiliki sheet data.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawMatrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    blankrows: false,
  });

  const nonEmptyRows = rawMatrix.filter((row) =>
    row.some((cell) => String(cell ?? '').trim().length > 0),
  );

  if (nonEmptyRows.length === 0) {
    throw new Error('File Excel/CSV kosong atau tidak berisi baris peserta.');
  }

  const maxCols = nonEmptyRows.reduce((max, row) => Math.max(max, row.length), 0);
  const firstRowStrings = Array.from({ length: maxCols }, (_, idx) =>
    String(nonEmptyRows[0][idx] ?? '').trim(),
  );

  const firstRowLooksLikeHeader = firstRowStrings.some((cell) => {
    const norm = normalizeHeader(cell);
    return (
      NAME_HEADER_KEYWORDS.includes(norm) ||
      TICKET_HEADER_KEYWORDS.includes(norm) ||
      GROUP_HEADER_KEYWORDS.includes(norm)
    );
  });

  const hasExplicitHeader =
    forceFirstRowAsHeader !== undefined ? forceFirstRowAsHeader : firstRowLooksLikeHeader;

  const headers: string[] = hasExplicitHeader
    ? firstRowStrings.map((cell, idx) => (cell.length > 0 ? cell : `Kolom ${idx + 1}`))
    : Array.from({ length: maxCols }, (_, idx) => `Kolom ${idx + 1}`);

  // Ensure unique header names if a spreadsheet contains duplicate header titles
  const seenCounts = new Map<string, number>();
  const uniqueHeaders = headers.map((h) => {
    const count = (seenCounts.get(h) ?? 0) + 1;
    seenCounts.set(h, count);
    return count > 1 ? `${h} (${count})` : h;
  });

  const dataRows = hasExplicitHeader ? nonEmptyRows.slice(1) : nonEmptyRows;

  const rows: Record<string, string>[] = dataRows.map((rawRow) => {
    const record: Record<string, string> = {};
    uniqueHeaders.forEach((header, idx) => {
      record[header] = String(rawRow[idx] ?? '').trim();
    });
    return record;
  });

  const detectedName = findMatchingHeader(uniqueHeaders, NAME_HEADER_KEYWORDS) ?? uniqueHeaders[0];
  const remainingHeaders = uniqueHeaders.filter((h) => h !== detectedName);
  const detectedTicket = findMatchingHeader(remainingHeaders, TICKET_HEADER_KEYWORDS);
  const remainingForGroup = remainingHeaders.filter((h) => h !== detectedTicket);
  const detectedGroup =
    findMatchingHeader(remainingForGroup, GROUP_HEADER_KEYWORDS) ??
    (hasExplicitHeader ? undefined : remainingForGroup[0]);

  return {
    headers: uniqueHeaders,
    rows,
    hasExplicitHeader,
    suggestedMapping: {
      nameColumn: detectedName,
      ticketNoColumn: detectedTicket,
      groupColumn: detectedGroup,
    },
  };
}

export function buildParticipantsFromParsed(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
): Participant[] {
  const result: Participant[] = [];

  for (const row of rows) {
    const name = (row[mapping.nameColumn] ?? '').trim();
    if (!name) continue;

    const ticketNo = mapping.ticketNoColumn ? (row[mapping.ticketNoColumn] ?? '').trim() : '';
    const group = mapping.groupColumn ? (row[mapping.groupColumn] ?? '').trim() : '';

    result.push({
      id: createParticipantId(),
      name,
      ticketNo: ticketNo || undefined,
      group: group || undefined,
    });
  }

  return result;
}

export function parseManualTextEntries(input: string): Participant[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines
    .map((line): Participant | null => {
      // Support optional separator: "Nama | No | Kelompok" or tab-separated
      const parts = line.includes('\t')
        ? line.split('\t').map((p) => p.trim())
        : line.includes('|')
          ? line.split('|').map((p) => p.trim())
          : [line];

      const name = parts[0] ?? '';
      if (!name) return null;

      return {
        id: createParticipantId(),
        name,
        ticketNo: parts[1] || undefined,
        group: parts[2] || undefined,
      };
    })
    .filter((item): item is Participant => item !== null);
}

export function downloadNameOnlyTemplate(): void {
  const sampleData = [
    { Nama: 'Andreas Wijaya' },
    { Nama: 'Beatrice Santoso' },
    { Nama: 'Christian Halim' },
    { Nama: 'Debora Kusuma' },
    { Nama: 'Emmanuel Putra' },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  worksheet['!cols'] = [{ wch: 30 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Peserta');
  XLSX.writeFile(workbook, 'template-peserta-nama-saja.xlsx');
}

export function downloadNameOriginTemplate(): void {
  const sampleData = [
    { Nama: 'Andreas Wijaya', Asal: 'Wilayah Betlehem' },
    { Nama: 'Beatrice Santoso', Asal: 'Komisi Pemuda' },
    { Nama: 'Christian Halim', Asal: 'Wilayah Nazaret' },
    { Nama: 'Debora Kusuma', Asal: 'Paduan Suara' },
    { Nama: 'Emmanuel Putra', Asal: 'Tamu Undangan' },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  worksheet['!cols'] = [{ wch: 28 }, { wch: 26 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Peserta');
  XLSX.writeFile(workbook, 'template-peserta-nama-asal.xlsx');
}

export function downloadSampleTemplate(): void {
  const sampleData = [
    { 'No Undian': '001', Nama: 'Andreas Wijaya', 'Kelompok / Asal': 'Wilayah Betlehem' },
    { 'No Undian': '002', Nama: 'Beatrice Santoso', 'Kelompok / Asal': 'Komisi Pemuda' },
    { 'No Undian': '003', Nama: 'Christian Halim', 'Kelompok / Asal': 'Wilayah Nazaret' },
    { 'No Undian': '004', Nama: 'Debora Kusuma', 'Kelompok / Asal': 'Paduan Suara' },
    { 'No Undian': '005', Nama: 'Emmanuel Putra', 'Kelompok / Asal': 'Wilayah Yerusalem' },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  worksheet['!cols'] = [{ wch: 14 }, { wch: 28 }, { wch: 24 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Peserta');
  XLSX.writeFile(workbook, 'template-peserta-lengkap.xlsx');
}

export function exportWinnersToExcel(winners: WinnerRecord[], eventTitle: string): void {
  const rows = winners.map((w, index) => ({
    No: index + 1,
    Ronde: w.round,
    'No Undian': w.participant.ticketNo || '-',
    'Nama Pemenang': w.participant.name,
    'Asal / Kelompok': w.participant.group || '-',
    'Waktu Undian': new Date(w.drawnAt).toLocaleString('id-ID'),
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 8 },
    { wch: 14 },
    { wch: 28 },
    { wch: 24 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Pemenang');
  const safeSlug = eventTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  XLSX.writeFile(workbook, `pemenang-${safeSlug || 'doorprize'}.xlsx`);
}

export function exportWinnersToCsv(winners: WinnerRecord[], eventTitle: string): void {
  const rows = winners.map((w, index) => ({
    No: index + 1,
    Ronde: w.round,
    'No Undian': w.participant.ticketNo || '-',
    'Nama Pemenang': w.participant.name,
    'Asal / Kelompok': w.participant.group || '-',
    'Waktu Undian': new Date(w.drawnAt).toLocaleString('id-ID'),
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeSlug = eventTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  link.href = url;
  link.download = `pemenang-${safeSlug || 'doorprize'}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function serializeConfigToJson(settings: AppSettings): string {
  const payload: ExportedConfig = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
  };
  return JSON.stringify(payload, null, 2);
}

export function exportConfigToJson(settings: AppSettings): void {
  const json = serializeConfigToJson(settings);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeSlug = settings.eventTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.href = url;
  link.download = `konfigurasi-${safeSlug || 'doorprize'}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseConfigJson(jsonText: string): AppSettings {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('File konfigurasi bukan format JSON yang valid.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Struktur konfigurasi tidak valid.');
  }

  const candidate =
    'settings' in parsed && parsed.settings && typeof parsed.settings === 'object'
      ? (parsed.settings as Partial<AppSettings>)
      : (parsed as Partial<AppSettings>);

  if (typeof candidate.eventTitle !== 'string' && candidate.totalPrizeLimit === undefined) {
    throw new Error('File JSON tidak berisi konfigurasi Doorprize yang dikenali.');
  }

  return sanitizeSettings(candidate);
}
