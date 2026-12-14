import { useState, type ReactNode } from 'react';
import {
  ArrowDownAZ,
  Download,
  FileSpreadsheet,
  Gift,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type { AppSettings, Participant, WinnerRecord } from '../types/doorprize';
import {
  createParticipantId,
  exportWinnersToCsv,
  exportWinnersToExcel,
  parseManualTextEntries,
} from '../utils/excelParser';
import { SpreadsheetImportBox } from './SpreadsheetImportBox';

interface PopoverShellProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  widthClass: string;
  minHeightClass?: string;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
}

function PopoverShell({
  icon,
  title,
  subtitle,
  widthClass,
  minHeightClass = 'min-h-[min(280px,calc(100dvh-5.5rem))]',
  onClose,
  closeLabel,
  children,
}: PopoverShellProps) {
  return (
    <div
      role="dialog"
      aria-label={title}
      className={`fixed inset-x-3 top-16 z-40 flex max-h-[min(640px,calc(100dvh-5.5rem))] flex-col rounded-2xl border border-amber-400/35 bg-slate-950/95 p-3.5 text-slate-100 shadow-[0_18px_45px_rgba(0,0,0,0.55)] backdrop-blur-md sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2.5 ${minHeightClass} ${widthClass}`}
    >
      {/* Tooltip caret */}
      <div className="pointer-events-none absolute -top-1.5 right-6 hidden h-3 w-3 rotate-45 border-t border-l border-amber-400/35 bg-slate-950 sm:block" />

      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="shrink-0 rounded-lg bg-white/10 p-1.5">{icon}</div>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-white">{title}</div>
            {subtitle && <div className="truncate text-[10px] text-slate-400">{subtitle}</div>}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label={closeLabel}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2.5 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pr-0.5">
        {children}
      </div>
    </div>
  );
}

interface QuickParticipantsPopoverProps {
  participants: Participant[];
  onClose: () => void;
  onReplaceParticipants: (items: Participant[]) => void;
  onAppendParticipants: (items: Participant[]) => void;
  onRemoveMultipleParticipants: (ids: string[]) => void;
  onShuffleParticipants: () => void;
  onSortParticipants: () => void;
  onClearParticipants: () => void;
}

export function QuickParticipantsPopover({
  participants,
  onClose,
  onReplaceParticipants,
  onAppendParticipants,
  onRemoveMultipleParticipants,
  onShuffleParticipants,
  onSortParticipants,
  onClearParticipants,
}: QuickParticipantsPopoverProps) {
  const [mode, setMode] = useState<'list' | 'import'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [singleName, setSingleName] = useState('');
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = participants.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.ticketNo ?? '').toLowerCase().includes(q) ||
      (p.group ?? '').toLowerCase().includes(q)
    );
  });

  const validSelected = selectedIds.filter((id) => participants.some((p) => p.id === id));

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleAddSingle = () => {
    const trimmed = singleName.trim();
    if (!trimmed) return;
    onAppendParticipants([{ id: createParticipantId(), name: trimmed }]);
    setSingleName('');
  };

  const handleBulkAdd = () => {
    const items = parseManualTextEntries(bulkText);
    if (items.length === 0) return;
    onAppendParticipants(items);
    setBulkText('');
    setShowBulkPaste(false);
  };

  return (
    <PopoverShell
      icon={<Users className="h-3.5 w-3.5 text-amber-300" />}
      title={`Peserta (${participants.length})`}
      subtitle="Tambah atau import Excel/CSV"
      widthClass="sm:w-[440px]"
      onClose={onClose}
      closeLabel="Tutup popover daftar peserta"
    >
      {/* Compact Sub-tabs */}
      <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1 text-[11px] font-bold">
        <button
          type="button"
          onClick={() => setMode('list')}
          className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
            mode === 'list' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Users className="h-3 w-3" />
          <span>Daftar & Tambah</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('import')}
          className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
            mode === 'import' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          <FileSpreadsheet className="h-3 w-3" />
          <span>Import Excel / CSV</span>
        </button>
      </div>

      {mode === 'import' ? (
        <div className="overflow-y-auto pr-0.5">
          <SpreadsheetImportBox
            mode="drawer"
            onImportReplace={(items) => {
              onReplaceParticipants(items);
              setSelectedIds([]);
              setMode('list');
            }}
            onImportAppend={(items) => {
              onAppendParticipants(items);
              setMode('list');
            }}
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col space-y-2.5">
          {/* Quick Manual Add */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddSingle();
                }}
                placeholder="Tambah 1 nama manual..."
                className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleAddSingle}
                className="rounded-xl bg-emerald-600 p-2 text-white transition hover:bg-emerald-500"
                aria-label="Tambah nama"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowBulkPaste(!showBulkPaste)}
              className="text-[11px] font-semibold text-amber-300 hover:underline"
            >
              {showBulkPaste ? 'Tutup paste nama' : '+ Paste banyak nama'}
            </button>

            {showBulkPaste && (
              <div className="space-y-1.5">
                <textarea
                  rows={3}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={'Satu nama per baris, atau:\nBudi Santoso | 012 | Betlehem'}
                  className="w-full rounded-xl border border-white/15 bg-slate-900 p-2 text-xs text-white outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleBulkAdd}
                  className="w-full rounded-lg bg-amber-400 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                >
                  Tambahkan Semua Baris
                </button>
              </div>
            )}
          </div>

          {/* Search & List Actions */}
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search className="absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari peserta..."
                className="w-full rounded-xl border border-white/15 bg-slate-900 py-1.5 pr-2.5 pl-8 text-xs text-white outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="button"
              onClick={onShuffleParticipants}
              className="rounded-lg border border-white/15 p-1.5 text-slate-300 hover:bg-white/10"
              title="Acak urutan"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onSortParticipants}
              className="rounded-lg border border-white/15 p-1.5 text-slate-300 hover:bg-white/10"
              title="Urutkan A-Z"
            >
              <ArrowDownAZ className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClearParticipants();
                setSelectedIds([]);
              }}
              className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-500/10"
              title="Kosongkan peserta"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  const visibleIds = filtered.map((p) => p.id);
                  if (visibleIds.every((id) => validSelected.includes(id))) {
                    setSelectedIds([]);
                  } else {
                    setSelectedIds(visibleIds);
                  }
                }}
                className="font-semibold text-amber-300 hover:underline"
              >
                {filtered.every((p) => validSelected.includes(p.id))
                  ? 'Batal Pilih'
                  : `Pilih Semua (${filtered.length})`}
              </button>

              {validSelected.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveMultipleParticipants(validSelected);
                    setSelectedIds([]);
                  }}
                  className="inline-flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300 hover:bg-red-500/30"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Hapus ({validSelected.length})</span>
                </button>
              )}
            </div>
          )}

          <div className="min-h-[160px] flex-1 divide-y divide-white/5 overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-slate-900/60">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                Tidak ada peserta yang ditampilkan.
              </div>
            ) : (
              filtered.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={validSelected.includes(p.id)}
                      onChange={() => toggleId(p.id)}
                      className="h-3.5 w-3.5 shrink-0 accent-amber-400"
                      aria-label={`Pilih ${p.name}`}
                    />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-white">{p.name}</div>
                      {(p.ticketNo || p.group) && (
                        <div className="truncate text-[10px] text-slate-400">
                          {[p.ticketNo ? `#${p.ticketNo}` : '', p.group ?? '']
                            .filter(Boolean)
                            .join(' • ')}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveMultipleParticipants([p.id])}
                    className="rounded p-1 text-slate-500 transition hover:bg-white/10 hover:text-red-400"
                    aria-label={`Hapus ${p.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </PopoverShell>
  );
}

interface PrizeAllocationPopoverProps {
  settings: AppSettings;
  winnersCount: number;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export function PrizeAllocationPopover({
  settings,
  winnersCount,
  onClose,
  onUpdateSettings,
}: PrizeAllocationPopoverProps) {
  const remainingPrizes =
    settings.totalPrizeLimit !== null
      ? Math.max(0, settings.totalPrizeLimit - winnersCount)
      : null;

  return (
    <PopoverShell
      icon={<Gift className="h-3.5 w-3.5 text-emerald-300" />}
      title="Alokasi Hadiah"
      subtitle="Batas doorprize tersedia"
      widthClass="sm:w-[320px]"
      minHeightClass="min-h-0"
      onClose={onClose}
      closeLabel="Tutup popover alokasi hadiah"
    >
      <div className="space-y-3 rounded-xl border border-white/10 bg-slate-900 p-3">
        <label className="flex cursor-pointer items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-white">Batasi Total Hadiah</div>
            <div className="text-[11px] text-slate-400">
              Keluar: <strong>{winnersCount}</strong>
              {remainingPrizes !== null ? ` • Sisa: ${remainingPrizes}` : ' • Tanpa batas'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.totalPrizeLimit !== null}
            onChange={(e) =>
              onUpdateSettings({
                totalPrizeLimit: e.target.checked ? Math.max(1, winnersCount || 30) : null,
              })
            }
            className="h-4 w-4 accent-amber-400"
          />
        </label>

        {settings.totalPrizeLimit !== null && (
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <span className="text-xs text-slate-300">Total Hadiah:</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  const next = Math.max(1, settings.totalPrizeLimit! - 1);
                  onUpdateSettings({
                    totalPrizeLimit: next,
                    specialQuota: Math.min(settings.specialQuota, next),
                  });
                }}
                className="rounded-lg border border-white/15 bg-slate-950 px-2 py-1 text-xs font-bold hover:bg-white/10"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                value={settings.totalPrizeLimit}
                onChange={(e) => {
                  const next = Math.max(1, parseInt(e.target.value, 10) || 1);
                  onUpdateSettings({
                    totalPrizeLimit: next,
                    specialQuota: Math.min(settings.specialQuota, next),
                  });
                }}
                className="w-16 rounded-lg border border-white/15 bg-slate-950 px-1.5 py-1 text-center text-xs font-bold text-amber-300 outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ totalPrizeLimit: settings.totalPrizeLimit! + 1 })
                }
                className="rounded-lg border border-white/15 bg-slate-950 px-2 py-1 text-xs font-bold hover:bg-white/10"
              >
                +
              </button>
            </div>
          </div>
        )}
      </div>
    </PopoverShell>
  );
}

interface QuickWinnersPopoverProps {
  winners: WinnerRecord[];
  eventTitle: string;
  onClose: () => void;
  onRestoreMultipleWinners: (winnerIds: string[]) => void;
  onRemoveMultipleWinners: (winnerIds: string[]) => void;
}

export function QuickWinnersPopover({
  winners,
  eventTitle,
  onClose,
  onRestoreMultipleWinners,
  onRemoveMultipleWinners,
}: QuickWinnersPopoverProps) {
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = winners.filter((w) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      w.participant.name.toLowerCase().includes(q) ||
      (w.participant.group ?? '').toLowerCase().includes(q) ||
      (w.participant.ticketNo ?? '').toLowerCase().includes(q)
    );
  });

  const validSelected = selectedIds.filter((id) => winners.some((w) => w.id === id));

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <PopoverShell
      icon={<Trophy className="h-3.5 w-3.5 text-amber-300" />}
      title={`Pemenang (${winners.length})`}
      subtitle="Kembalikan nama bila tidak hadir"
      widthClass="sm:w-[410px]"
      onClose={onClose}
      closeLabel="Tutup popover daftar pemenang"
    >
      <div className="flex min-h-0 flex-1 flex-col space-y-2.5">
        {/* Search + Export */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari pemenang..."
              className="w-full rounded-xl border border-white/15 bg-slate-900 py-1.5 pr-2.5 pl-8 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>
          <button
            type="button"
            disabled={winners.length === 0}
            onClick={() => exportWinnersToExcel(winners, eventTitle)}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
            title="Export Excel"
          >
            <Download className="h-3 w-3" />
            <span>XLS</span>
          </button>
          <button
            type="button"
            disabled={winners.length === 0}
            onClick={() => exportWinnersToCsv(winners, eventTitle)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/10 disabled:opacity-40"
            title="Export CSV"
          >
            <Download className="h-3 w-3" />
            <span>CSV</span>
          </button>
        </div>

        {/* Bulk Bar */}
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                const visibleIds = filtered.map((w) => w.id);
                if (visibleIds.every((id) => validSelected.includes(id))) {
                  setSelectedIds([]);
                } else {
                  setSelectedIds(visibleIds);
                }
              }}
              className="font-semibold text-amber-300 hover:underline"
            >
              {filtered.every((w) => validSelected.includes(w.id))
                ? 'Batal Pilih'
                : `Pilih Semua (${filtered.length})`}
            </button>

            {validSelected.length > 0 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreMultipleWinners(validSelected);
                    setSelectedIds([]);
                  }}
                  className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-amber-400/30"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Kembalikan ({validSelected.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveMultipleWinners(validSelected);
                    setSelectedIds([]);
                  }}
                  className="inline-flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300 hover:bg-red-500/30"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Hapus</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* List */}
        <div className="min-h-[160px] flex-1 space-y-1.5 overflow-y-auto overscroll-contain pr-0.5">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 p-5 text-center text-xs text-slate-400">
              {winners.length === 0
                ? 'Belum ada pemenang yang diundi.'
                : 'Tidak ada pemenang yang cocok.'}
            </div>
          ) : (
            filtered.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/20 bg-slate-900 p-2.5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={validSelected.includes(w.id)}
                    onChange={() => toggleId(w.id)}
                    className="h-3.5 w-3.5 shrink-0 accent-amber-400"
                    aria-label={`Pilih pemenang ${w.participant.name}`}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                        Ronde {w.round}
                      </span>
                    </div>
                    <div className="truncate text-xs font-bold text-white">
                      {w.participant.name}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {[
                        w.participant.ticketNo ? `#${w.participant.ticketNo}` : '',
                        w.participant.group ?? '',
                        new Date(w.drawnAt).toLocaleTimeString('id-ID'),
                      ]
                        .filter(Boolean)
                        .join(' • ')}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRestoreMultipleWinners([w.id])}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
                  title="Kembalikan ke daftar undian"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Kembalikan</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </PopoverShell>
  );
}
