import * as XLSX from 'xlsx';
import { describe, expect, it } from 'vitest';
import type { AppSettings } from '../../types/doorprize';
import {
  buildParticipantsFromParsed,
  parseConfigJson,
  parseManualTextEntries,
  parseSpreadsheetBuffer,
  serializeConfigToJson,
} from '../excelParser';

function createWorkbookBuffer(rows: unknown[][]): ArrayBuffer {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Peserta');
  return XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
}

describe('excelParser', () => {
  it('auto-detects Indonesian headers for Nama, No Undian, and Kelompok', () => {
    const buffer = createWorkbookBuffer([
      ['No Undian', 'Nama Lengkap', 'Wilayah'],
      ['101', 'Budi Santoso', 'Betlehem'],
      ['102', 'Sari Dewi', 'Nazaret'],
    ]);

    const parsed = parseSpreadsheetBuffer(buffer);
    expect(parsed.hasExplicitHeader).toBe(true);
    expect(parsed.suggestedMapping).toEqual({
      nameColumn: 'Nama Lengkap',
      ticketNoColumn: 'No Undian',
      groupColumn: 'Wilayah',
    });

    const participants = buildParticipantsFromParsed(parsed.rows, parsed.suggestedMapping);
    expect(participants).toHaveLength(2);
    expect(participants[0]).toMatchObject({
      name: 'Budi Santoso',
      ticketNo: '101',
      group: 'Betlehem',
    });
  });

  it('processes Nama-only file with explicit Nama header', () => {
    const buffer = createWorkbookBuffer([['Nama'], ['Andreas'], ['Beatrice'], ['Christian']]);

    const parsed = parseSpreadsheetBuffer(buffer);
    expect(parsed.hasExplicitHeader).toBe(true);
    expect(parsed.suggestedMapping).toEqual({
      nameColumn: 'Nama',
      ticketNoColumn: undefined,
      groupColumn: undefined,
    });

    const participants = buildParticipantsFromParsed(parsed.rows, parsed.suggestedMapping);
    expect(participants.map((p) => p.name)).toEqual(['Andreas', 'Beatrice', 'Christian']);
  });

  it('processes Nama + Asal file cleanly', () => {
    const buffer = createWorkbookBuffer([
      ['Nama', 'Asal'],
      ['Kepala Desa', 'Pemerintah Desa'],
      ['Camat', 'Kecamatan'],
    ]);

    const parsed = parseSpreadsheetBuffer(buffer);
    expect(parsed.hasExplicitHeader).toBe(true);
    expect(parsed.suggestedMapping).toEqual({
      nameColumn: 'Nama',
      ticketNoColumn: undefined,
      groupColumn: 'Asal',
    });

    const participants = buildParticipantsFromParsed(parsed.rows, parsed.suggestedMapping);
    expect(participants).toHaveLength(2);
    expect(participants[0]).toMatchObject({ name: 'Kepala Desa', group: 'Pemerintah Desa' });
    expect(participants[1]).toMatchObject({ name: 'Camat', group: 'Kecamatan' });
  });

  it('handles headerless single-column list without dropping first row', () => {
    const buffer = createWorkbookBuffer([['Andi'], ['Bella'], ['Candra']]);

    const parsed = parseSpreadsheetBuffer(buffer);
    expect(parsed.hasExplicitHeader).toBe(false);
    expect(parsed.rows).toHaveLength(3);

    const participants = buildParticipantsFromParsed(parsed.rows, parsed.suggestedMapping);
    expect(participants.map((p) => p.name)).toEqual(['Andi', 'Bella', 'Candra']);
  });

  it('handles headerless 2-column Nama + Asal list without dropping first row', () => {
    const buffer = createWorkbookBuffer([
      ['Andi', 'Betlehem'],
      ['Bella', 'Nazaret'],
    ]);

    const parsed = parseSpreadsheetBuffer(buffer);
    expect(parsed.hasExplicitHeader).toBe(false);
    expect(parsed.rows).toHaveLength(2);

    const participants = buildParticipantsFromParsed(parsed.rows, parsed.suggestedMapping);
    expect(participants[0]).toMatchObject({ name: 'Andi', group: 'Betlehem' });
    expect(participants[1]).toMatchObject({ name: 'Bella', group: 'Nazaret' });
  });

  it('parses manual pipe-delimited and plain lines', () => {
    const entries = parseManualTextEntries('Dina\nEko | 099 | Pemuda\n\n');
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({ name: 'Dina' });
    expect(entries[1]).toMatchObject({ name: 'Eko', ticketNo: '099', group: 'Pemuda' });
  });

  it('round-trips exported JSON configuration and clamps specialQuota to totalPrizeLimit', () => {
    const settings: AppSettings = {
      eventTitle: 'Natal Pemuda 2026',
      eventSubtitle: 'Suka Cita',
      theme: 'christmas-red',
      customThemeColor: '#88131d',
      logoPreset: 'tree',
      customLogoDataUrl: null,
      backgroundImageDataUrl: null,
      backgroundOpacity: 45,
      backgroundBlur: 4,
      backgroundOverlayOpacity: 30,
      backgroundSize: 'cover',
      soundEnabled: false,
      snowEnabled: true,
      autoRemoveWinner: true,
      totalPrizeLimit: 30,
      specialQuota: 5,
    };

    const json = serializeConfigToJson(settings);
    const parsed = parseConfigJson(json);
    expect(parsed).toEqual(settings);

    const invalidLimitJson = JSON.stringify({
      settings: { ...settings, totalPrizeLimit: 3, specialQuota: 10 },
    });
    expect(parseConfigJson(invalidLimitJson).specialQuota).toBe(3);
  });
});
