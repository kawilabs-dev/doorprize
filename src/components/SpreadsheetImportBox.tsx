import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { ColumnMapping, ParsedSpreadsheet, Participant } from '../types/doorprize';
import {
  buildParticipantsFromParsed,
  downloadNameOnlyTemplate,
  downloadNameOriginTemplate,
  downloadSampleTemplate,
  parseSpreadsheetBuffer,
} from '../utils/excelParser';

interface SpreadsheetImportBoxProps {
  mode: 'drawer' | 'wizard';
  onImportReplace: (items: Participant[]) => void;
  onImportAppend?: (items: Participant[]) => void;
}

export function SpreadsheetImportBox({
  mode,
  onImportReplace,
  onImportAppend,
}: SpreadsheetImportBoxProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importBuffer, setImportBuffer] = useState<ArrayBuffer | null>(null);
  const [importFileName, setImportFileName] = useState<string>('');
  const [parsedSheet, setParsedSheet] = useState<ParsedSpreadsheet | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({ nameColumn: '' });

  const handleFilePicked = async (file: File) => {
    setImportError(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseSpreadsheetBuffer(buffer);
      setImportBuffer(buffer);
      setImportFileName(file.name);
      setParsedSheet(parsed);
      setMapping(parsed.suggestedMapping);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Gagal membaca file Excel/CSV.');
      setParsedSheet(null);
      setImportBuffer(null);
    }
  };

  const handleToggleHeaderMode = (hasHeader: boolean) => {
    if (!importBuffer) return;
    try {
      const parsed = parseSpreadsheetBuffer(importBuffer, hasHeader);
      setParsedSheet(parsed);
      setMapping(parsed.suggestedMapping);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Gagal memproses ulang kolom.');
    }
  };

  const handleConfirmImport = (action: 'replace' | 'append') => {
    if (!parsedSheet) return;
    const imported = buildParticipantsFromParsed(parsedSheet.rows, mapping);
    if (imported.length === 0) {
      setImportError('Tidak ada nama peserta valid yang ditemukan pada kolom terpilih.');
      return;
    }

    if (action === 'replace') {
      onImportReplace(imported);
    } else if (onImportAppend) {
      onImportAppend(imported);
    }
    setParsedSheet(null);
    setImportBuffer(null);
    setImportFileName('');
    setImportError(null);
  };

  return (
    <div className="rounded-2xl border border-amber-400/25 bg-slate-900 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Import File Excel / CSV</h3>
        </div>
      </div>
      <p className="mt-1 text-xs text-slate-400">
        Mendukung format <code className="text-slate-200">.xlsx</code>,{' '}
        <code className="text-slate-200">.xls</code>, atau{' '}
        <code className="text-slate-200">.csv</code> (hanya <strong>Nama</strong> saja,{' '}
        <strong>Nama + Asal</strong>, atau lengkap dengan <strong>No Undian</strong>).
      </p>

      {/* 3 Template Download Buttons */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={downloadNameOnlyTemplate}
          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-white/10"
        >
          <Download className="h-3 w-3" />
          <span>Template Nama Saja</span>
        </button>
        <button
          type="button"
          onClick={downloadNameOriginTemplate}
          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-white/10"
        >
          <Download className="h-3 w-3" />
          <span>Template Nama + Asal</span>
        </button>
        <button
          type="button"
          onClick={downloadSampleTemplate}
          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10"
        >
          <Download className="h-3 w-3" />
          <span>Template Lengkap</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFilePicked(file);
          e.target.value = '';
        }}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFilePicked(file);
        }}
        className="mt-3 flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 bg-slate-950/60 px-4 py-4 text-center transition hover:border-amber-400/70 hover:bg-slate-950"
      >
        <Upload className="h-5 w-5 text-amber-300" />
        <span className="mt-1 text-xs font-semibold text-slate-200">
          Klik atau tarik file Excel/CSV ke sini
        </span>
      </button>

      {importError && (
        <div className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {importError}
        </div>
      )}

      {parsedSheet && (
        <div className="mt-4 space-y-3 rounded-xl border border-emerald-400/30 bg-emerald-950/30 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-bold text-emerald-300">
              File: {importFileName} ({parsedSheet.rows.length} baris)
            </span>
            <button
              type="button"
              onClick={() => {
                setParsedSheet(null);
                setImportBuffer(null);
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Batal
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={parsedSheet.hasExplicitHeader}
              onChange={(e) => handleToggleHeaderMode(e.target.checked)}
              className="accent-amber-400"
            />
            <span>Baris pertama adalah header kolom</span>
          </label>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                Kolom Nama *
              </label>
              <select
                value={mapping.nameColumn}
                onChange={(e) => setMapping({ ...mapping, nameColumn: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-xs text-white"
              >
                {parsedSheet.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                No / ID (Opsional)
              </label>
              <select
                value={mapping.ticketNoColumn ?? ''}
                onChange={(e) =>
                  setMapping({
                    ...mapping,
                    ticketNoColumn: e.target.value || undefined,
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-xs text-white"
              >
                <option value="">-- Tidak ada --</option>
                {parsedSheet.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                Asal / Kelompok (Opsional)
              </label>
              <select
                value={mapping.groupColumn ?? ''}
                onChange={(e) =>
                  setMapping({
                    ...mapping,
                    groupColumn: e.target.value || undefined,
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-xs text-white"
              >
                <option value="">-- Tidak ada --</option>
                {parsedSheet.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="max-h-32 overflow-auto rounded-lg border border-white/10 bg-slate-950/70">
            <table className="w-full text-left text-[11px]">
              <thead className="border-b border-white/10 bg-slate-900 text-slate-300">
                <tr>
                  <th className="px-2 py-1.5">No/ID</th>
                  <th className="px-2 py-1.5">Nama</th>
                  <th className="px-2 py-1.5">Asal / Kelompok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {parsedSheet.rows.slice(0, 4).map((row, i) => (
                  <tr key={i}>
                    <td className="px-2 py-1">
                      {mapping.ticketNoColumn ? row[mapping.ticketNoColumn] || '-' : '-'}
                    </td>
                    <td className="px-2 py-1 font-semibold">{row[mapping.nameColumn] || '-'}</td>
                    <td className="px-2 py-1">
                      {mapping.groupColumn ? row[mapping.groupColumn] || '-' : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleConfirmImport('replace')}
              className="flex-1 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
            >
              {mode === 'wizard' ? 'Impor & Selesai Setup' : 'Ganti Daftar Peserta'}
            </button>
            {mode === 'drawer' && onImportAppend && (
              <button
                type="button"
                onClick={() => handleConfirmImport('append')}
                className="flex-1 rounded-lg border border-amber-400/50 px-3 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400/10"
              >
                Tambahkan ke Daftar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
