import { useRef, useState } from 'react';
import {
  ArrowDownAZ,
  Crown,
  Download,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  Star,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { AppSettings, Participant, WinnerRecord } from '../types/doorprize';
import {
  createParticipantId,
  exportConfigToJson,
  exportWinnersToCsv,
  exportWinnersToExcel,
  parseConfigJson,
  parseManualTextEntries,
} from '../utils/excelParser';
import { SpreadsheetImportBox } from './SpreadsheetImportBox';
import { ThemeAppearanceEditor } from './ThemeAppearanceEditor';

export type DrawerTab = 'participants' | 'special' | 'winners' | 'settings';

interface OperatorDrawerProps {
  isOpen: boolean;
  activeTab: DrawerTab;
  onChangeTab: (tab: DrawerTab) => void;
  onClose: () => void;
  participants: Participant[];
  specialParticipantIds: string[];
  winners: WinnerRecord[];
  settings: AppSettings;
  specialWinnersUsed: number;
  onReplaceParticipants: (items: Participant[]) => void;
  onAppendParticipants: (items: Participant[]) => void;
  onRemoveParticipant: (id: string) => void;
  onRemoveMultipleParticipants: (ids: string[]) => void;
  onShuffleParticipants: () => void;
  onSortParticipants: () => void;
  onClearParticipants: () => void;
  onToggleSpecialParticipant: (id: string) => void;
  onAddToSpecialList: (ids: string[]) => void;
  onRemoveFromSpecialList: (ids: string[]) => void;
  onAddNewSpecialParticipant: (participant: Participant) => void;
  onRestoreWinner: (winnerId: string) => void;
  onRestoreMultipleWinners: (winnerIds: string[]) => void;
  onRemoveMultipleWinners: (winnerIds: string[]) => void;
  onClearWinners: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportSettings: (nextSettings: AppSettings) => void;
  onRestartDraw: () => void;
  onResetAllAndWizard: () => void;
}

export function OperatorDrawer({
  isOpen,
  activeTab,
  onChangeTab,
  onClose,
  participants,
  specialParticipantIds,
  winners,
  settings,
  specialWinnersUsed,
  onReplaceParticipants,
  onAppendParticipants,
  onRemoveParticipant,
  onRemoveMultipleParticipants,
  onShuffleParticipants,
  onSortParticipants,
  onClearParticipants,
  onToggleSpecialParticipant,
  onAddToSpecialList,
  onRemoveFromSpecialList,
  onAddNewSpecialParticipant,
  onRestoreWinner,
  onRestoreMultipleWinners,
  onRemoveMultipleWinners,
  onClearWinners,
  onUpdateSettings,
  onImportSettings,
  onRestartDraw,
  onResetAllAndWizard,
}: OperatorDrawerProps) {
  const configFileRef = useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [singleName, setSingleName] = useState('');
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Multi-select states
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<string[]>([]);
  const [selectedSpecialIds, setSelectedSpecialIds] = useState<string[]>([]);
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([]);
  const [selectedWinnerIds, setSelectedWinnerIds] = useState<string[]>([]);

  // Special tab add-new states
  const [newSpecialName, setNewSpecialName] = useState('');
  const [newSpecialGroup, setNewSpecialGroup] = useState('');
  const [specialPickerQuery, setSpecialPickerQuery] = useState('');
  const [showCandidatePicker, setShowCandidatePicker] = useState(false);

  // Settings confirmations & import status
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [configNotice, setConfigNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const specialIdSet = new Set(specialParticipantIds);
  const specialMembersActive = participants.filter((p) => specialIdSet.has(p.id));
  const regularCandidates = participants.filter((p) => !specialIdSet.has(p.id));

  const filteredParticipants = participants.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.ticketNo ?? '').toLowerCase().includes(q) ||
      (p.group ?? '').toLowerCase().includes(q)
    );
  });

  const filteredCandidates = regularCandidates.filter((p) => {
    const q = specialPickerQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.ticketNo ?? '').toLowerCase().includes(q) ||
      (p.group ?? '').toLowerCase().includes(q)
    );
  });

  const validSelectedParticipants = selectedParticipantIds.filter((id) =>
    participants.some((p) => p.id === id),
  );
  const validSelectedSpecials = selectedSpecialIds.filter((id) =>
    specialMembersActive.some((p) => p.id === id),
  );
  const validSelectedCandidates = selectedCandidateIds.filter((id) =>
    regularCandidates.some((p) => p.id === id),
  );
  const validSelectedWinners = selectedWinnerIds.filter((id) =>
    winners.some((w) => w.id === id),
  );

  const toggleInList = (list: string[], id: string, setter: (next: string[]) => void) => {
    if (list.includes(id)) {
      setter(list.filter((item) => item !== id));
    } else {
      setter([...list, id]);
    }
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

  const handleAddNewSpecial = () => {
    const trimmed = newSpecialName.trim();
    if (!trimmed) return;
    onAddNewSpecialParticipant({
      id: createParticipantId(),
      name: trimmed,
      group: newSpecialGroup.trim() || undefined,
    });
    setNewSpecialName('');
    setNewSpecialGroup('');
  };

  const handleImportConfigInSettings = async (file: File) => {
    setConfigNotice(null);
    try {
      const text = await file.text();
      const imported = parseConfigJson(text);
      onImportSettings(imported);
      setConfigNotice(`Konfigurasi dari "${file.name}" berhasil diterapkan.`);
    } catch (err) {
      setConfigNotice(err instanceof Error ? err.message : 'Gagal mengimpor konfigurasi.');
    }
  };

  const quotaRemaining = Math.max(0, settings.specialQuota - specialWinnersUsed);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-2xl flex-col bg-slate-950 text-slate-100 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-amber-300">Panel Operator Doorprize</h2>
            <p className="text-xs text-slate-400">
              Kelola peserta, daftar undangan, pemenang, batas hadiah, & reset acara
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Tutup panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 border-b border-white/10 bg-slate-900/60 px-2 pt-2">
          <button
            type="button"
            onClick={() => onChangeTab('participants')}
            className={`flex items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 text-xs font-bold transition ${
              activeTab === 'participants'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Peserta ({participants.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('special')}
            className={`flex items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 text-xs font-bold transition ${
              activeTab === 'special'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crown className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Undangan ({specialMembersActive.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('winners')}
            className={`flex items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 text-xs font-bold transition ${
              activeTab === 'winners'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Pemenang ({winners.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('settings')}
            className={`flex items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 text-xs font-bold transition ${
              activeTab === 'settings'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="truncate">Pengaturan</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'participants' && (
            <div className="space-y-5">
              <SpreadsheetImportBox
                mode="drawer"
                onImportReplace={(items) => {
                  onReplaceParticipants(items);
                  setSelectedParticipantIds([]);
                }}
                onImportAppend={onAppendParticipants}
              />

              {/* Manual Entry */}
              <div className="space-y-2 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddSingle();
                    }}
                    placeholder="Tambah 1 nama manual..."
                    className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddSingle}
                    className="rounded-xl bg-emerald-600 p-2.5 text-white transition hover:bg-emerald-500"
                    aria-label="Tambah nama"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBulkPaste(!showBulkPaste)}
                  className="text-xs font-semibold text-amber-300 hover:underline"
                >
                  {showBulkPaste ? 'Tutup paste daftar nama' : '+ Paste banyak nama sekaligus'}
                </button>

                {showBulkPaste && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={4}
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      placeholder={
                        'Satu nama per baris, atau format:\nBudi Santoso | 012 | Wilayah Betlehem'
                      }
                      className="w-full rounded-xl border border-white/15 bg-slate-950 p-3 text-xs text-white outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleBulkAdd}
                      className="w-full rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      Tambahkan Semua Baris
                    </button>
                  </div>
                )}
              </div>

              {/* Active Pool Controls & Multi-select */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari peserta..."
                      className="w-full rounded-xl border border-white/15 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onShuffleParticipants}
                      className="rounded-lg border border-white/15 p-2 text-slate-300 hover:bg-white/10"
                      title="Acak urutan"
                    >
                      <Shuffle className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={onSortParticipants}
                      className="rounded-lg border border-white/15 p-2 text-slate-300 hover:bg-white/10"
                      title="Urutkan A-Z"
                    >
                      <ArrowDownAZ className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClearParticipants();
                        setSelectedParticipantIds([]);
                      }}
                      className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                      title="Kosongkan semua peserta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Multi-select Bar */}
                {filteredParticipants.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const visibleIds = filteredParticipants.map((p) => p.id);
                          const allSelected = visibleIds.every((id) =>
                            validSelectedParticipants.includes(id),
                          );
                          if (allSelected) {
                            setSelectedParticipantIds([]);
                          } else {
                            setSelectedParticipantIds(visibleIds);
                          }
                        }}
                        className="font-semibold text-amber-300 hover:underline"
                      >
                        {filteredParticipants.every((p) =>
                          validSelectedParticipants.includes(p.id),
                        )
                          ? 'Batal Pilih Semua'
                          : `Pilih Semua (${filteredParticipants.length})`}
                      </button>
                      {validSelectedParticipants.length > 0 && (
                        <span className="text-slate-400">
                          • {validSelectedParticipants.length} dipilih
                        </span>
                      )}
                    </div>

                    {validSelectedParticipants.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onAddToSpecialList(validSelectedParticipants);
                            setSelectedParticipantIds([]);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-400/30"
                        >
                          <Crown className="h-3 w-3" />
                          <span>Masukkan Undangan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onRemoveMultipleParticipants(validSelectedParticipants);
                            setSelectedParticipantIds([]);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-300 hover:bg-red-500/30"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Hapus ({validSelectedParticipants.length})</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="max-h-72 divide-y divide-white/5 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/50">
                  {filteredParticipants.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Tidak ada peserta yang ditampilkan.
                    </div>
                  ) : (
                    filteredParticipants.map((p) => {
                      const isSpecial = specialIdSet.has(p.id);
                      const isChecked = validSelectedParticipants.includes(p.id);
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() =>
                                toggleInList(
                                  validSelectedParticipants,
                                  p.id,
                                  setSelectedParticipantIds,
                                )
                              }
                              className="h-4 w-4 shrink-0 accent-amber-400"
                              aria-label={`Pilih ${p.name}`}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-semibold text-white">{p.name}</span>
                                {isSpecial && (
                                  <span className="shrink-0 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                    Undangan
                                  </span>
                                )}
                              </div>
                              {(p.ticketNo || p.group) && (
                                <div className="truncate text-[11px] text-slate-400">
                                  {[p.ticketNo ? `#${p.ticketNo}` : '', p.group ?? '']
                                    .filter(Boolean)
                                    .join(' • ')}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onToggleSpecialParticipant(p.id)}
                              className={`rounded p-1.5 transition ${
                                isSpecial
                                  ? 'text-amber-300 hover:bg-amber-400/15'
                                  : 'text-slate-500 hover:bg-white/10 hover:text-amber-300'
                              }`}
                              title={
                                isSpecial
                                  ? 'Keluarkan dari Daftar Undangan'
                                  : 'Masukkan ke Daftar Undangan'
                              }
                            >
                              <Star className={`h-4 w-4 ${isSpecial ? 'fill-amber-300' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveParticipant(p.id)}
                              className="rounded p-1 text-slate-500 transition hover:bg-white/10 hover:text-red-400"
                              aria-label={`Hapus ${p.name}`}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'special' && (
            <div className="space-y-5">
              {/* Quota & Explanation Card */}
              <div className="rounded-2xl border border-amber-400/30 bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crown className="h-5 w-5 text-amber-300" />
                    <h3 className="text-sm font-bold text-white">
                      Daftar Undangan (Tamu Undangan)
                    </h3>
                  </div>
                  <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                    Sisa Kuota: {quotaRemaining} / {settings.specialQuota}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Peserta di daftar ini dipastikan mendapatkan jatah sesuai{' '}
                  <strong>Kuota Undangan</strong> dari total hadiah yang tersedia. Setelah kuota
                  undangan habis, undian berikutnya berjalan acak merata untuk semua peserta tersisa.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
                  <label className="text-xs font-semibold text-slate-300">
                    Kuota Daftar Undangan:
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={settings.totalPrizeLimit ?? undefined}
                    value={settings.specialQuota}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                      onUpdateSettings({
                        specialQuota:
                          settings.totalPrizeLimit !== null
                            ? Math.min(val, settings.totalPrizeLimit)
                            : val,
                      });
                    }}
                    className="w-24 rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-amber-300 outline-none focus:border-amber-400"
                  />
                  <span className="text-[11px] text-slate-400">
                    Terpakai: {specialWinnersUsed}
                    {settings.totalPrizeLimit !== null
                      ? ` • Maks: ${settings.totalPrizeLimit} hadiah`
                      : ''}
                  </span>
                </div>
              </div>

              {/* Add from existing participants OR add new VIP directly */}
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <div className="text-xs font-bold text-slate-200">
                  Tambah Nama Baru ke Daftar Undangan
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                  <input
                    type="text"
                    value={newSpecialName}
                    onChange={(e) => setNewSpecialName(e.target.value)}
                    placeholder="Nama (mis. Kepala Desa)"
                    className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-400 sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={newSpecialGroup}
                    onChange={(e) => setNewSpecialGroup(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddNewSpecial();
                    }}
                    placeholder="Asal / Jabatan (opsional)"
                    className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-400 sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={handleAddNewSpecial}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>

                <div className="border-t border-white/10 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCandidatePicker(!showCandidatePicker)}
                    className="text-xs font-semibold text-amber-300 hover:underline"
                  >
                    {showCandidatePicker
                      ? 'Tutup pemilih dari Daftar Peserta'
                      : `+ Pilih dari Daftar Peserta (${regularCandidates.length} tersedia)`}
                  </button>

                  {showCandidatePicker && (
                    <div className="mt-3 space-y-2 rounded-xl border border-white/10 bg-slate-950/70 p-3">
                      <div className="relative">
                        <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={specialPickerQuery}
                          onChange={(e) => setSpecialPickerQuery(e.target.value)}
                          placeholder="Cari nama dari daftar peserta..."
                          className="w-full rounded-lg border border-white/15 bg-slate-900 py-1.5 pr-3 pl-8 text-xs text-white outline-none focus:border-amber-400"
                        />
                      </div>

                      <div className="max-h-40 divide-y divide-white/5 overflow-y-auto">
                        {filteredCandidates.length === 0 ? (
                          <div className="py-4 text-center text-xs text-slate-500">
                            Tidak ada peserta reguler yang cocok.
                          </div>
                        ) : (
                          filteredCandidates.map((c) => (
                            <label
                              key={c.id}
                              className="flex cursor-pointer items-center gap-2.5 px-2 py-1.5 text-xs hover:bg-white/5"
                            >
                              <input
                                type="checkbox"
                                checked={validSelectedCandidates.includes(c.id)}
                                onChange={() =>
                                  toggleInList(
                                    validSelectedCandidates,
                                    c.id,
                                    setSelectedCandidateIds,
                                  )
                                }
                                className="h-3.5 w-3.5 accent-amber-400"
                              />
                              <span className="font-semibold text-white">{c.name}</span>
                              {c.group && <span className="text-slate-400">({c.group})</span>}
                            </label>
                          ))
                        )}
                      </div>

                      {validSelectedCandidates.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onAddToSpecialList(validSelectedCandidates);
                            setSelectedCandidateIds([]);
                          }}
                          className="w-full rounded-lg bg-amber-400 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                        >
                          Tambahkan {validSelectedCandidates.length} Orang ke Daftar Undangan
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Special Members List + Multi-select Remove */}
              <div className="space-y-2">
                {specialMembersActive.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        const allIds = specialMembersActive.map((p) => p.id);
                        if (allIds.every((id) => validSelectedSpecials.includes(id))) {
                          setSelectedSpecialIds([]);
                        } else {
                          setSelectedSpecialIds(allIds);
                        }
                      }}
                      className="font-semibold text-amber-300 hover:underline"
                    >
                      {specialMembersActive.every((p) => validSelectedSpecials.includes(p.id))
                        ? 'Batal Pilih Semua'
                        : `Pilih Semua (${specialMembersActive.length})`}
                    </button>

                    {validSelectedSpecials.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveFromSpecialList(validSelectedSpecials);
                          setSelectedSpecialIds([]);
                        }}
                        className="rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-300 hover:bg-red-500/30"
                      >
                        Keluarkan Terpilih ({validSelectedSpecials.length})
                      </button>
                    )}
                  </div>
                )}

                <div className="max-h-64 divide-y divide-white/5 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/50">
                  {specialMembersActive.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Belum ada anggota di Daftar Undangan. Tambahkan undangan baru atau pilih dari
                      Tab Peserta.
                    </div>
                  ) : (
                    specialMembersActive.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={validSelectedSpecials.includes(p.id)}
                            onChange={() =>
                              toggleInList(validSelectedSpecials, p.id, setSelectedSpecialIds)
                            }
                            className="h-4 w-4 shrink-0 accent-amber-400"
                          />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-amber-200">{p.name}</div>
                            {(p.ticketNo || p.group) && (
                              <div className="truncate text-[11px] text-slate-400">
                                {[p.ticketNo ? `#${p.ticketNo}` : '', p.group ?? '']
                                  .filter(Boolean)
                                  .join(' • ')}
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveFromSpecialList([p.id])}
                          className="rounded p-1 text-slate-500 transition hover:bg-white/10 hover:text-red-400"
                          title="Keluarkan dari Daftar Undangan (tetap ada di peserta reguler)"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'winners' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={winners.length === 0}
                    onClick={() => exportWinnersToExcel(winners, settings.eventTitle)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-40"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Excel</span>
                  </button>
                  <button
                    type="button"
                    disabled={winners.length === 0}
                    onClick={() => exportWinnersToCsv(winners, settings.eventTitle)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>CSV</span>
                  </button>
                </div>

                {winners.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClearWinners();
                      setSelectedWinnerIds([]);
                    }}
                    className="text-xs font-semibold text-red-400 hover:underline"
                  >
                    Hapus Riwayat
                  </button>
                )}
              </div>

              {/* Multi-select bar for Winners */}
              {winners.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const allIds = winners.map((w) => w.id);
                        if (allIds.every((id) => validSelectedWinners.includes(id))) {
                          setSelectedWinnerIds([]);
                        } else {
                          setSelectedWinnerIds(allIds);
                        }
                      }}
                      className="font-semibold text-amber-300 hover:underline"
                    >
                      {winners.every((w) => validSelectedWinners.includes(w.id))
                        ? 'Batal Pilih Semua'
                        : `Pilih Semua (${winners.length})`}
                    </button>
                    {validSelectedWinners.length > 0 && (
                      <span className="text-slate-400">
                        • {validSelectedWinners.length} dipilih
                      </span>
                    )}
                  </div>

                  {validSelectedWinners.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreMultipleWinners(validSelectedWinners);
                          setSelectedWinnerIds([]);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-400/30"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Kembalikan ({validSelectedWinners.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveMultipleWinners(validSelectedWinners);
                          setSelectedWinnerIds([]);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-300 hover:bg-red-500/30"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus ({validSelectedWinners.length})</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {winners.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-400">
                  Belum ada pemenang yang diundi.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {winners.map((w) => {
                    const isChecked = validSelectedWinners.includes(w.id);
                    return (
                      <div
                        key={w.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/20 bg-slate-900 p-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() =>
                              toggleInList(validSelectedWinners, w.id, setSelectedWinnerIds)
                            }
                            className="h-4 w-4 shrink-0 accent-amber-400"
                            aria-label={`Pilih pemenang ${w.participant.name}`}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                Ronde {w.round}
                              </span>
                              {w.isSpecialSlot && (
                                <span className="rounded-md bg-purple-400/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-200">
                                  Daftar Undangan
                                </span>
                              )}
                            </div>
                            <div className="mt-1 truncate text-base font-bold text-white">
                              {w.participant.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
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
                          onClick={() => onRestoreWinner(w.id)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                          title="Kembalikan nama ini ke daftar undian (misal tidak hadir)"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Kembalikan</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-5">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Judul Acara di Layar LCD
                  </label>
                  <input
                    type="text"
                    value={settings.eventTitle}
                    onChange={(e) => onUpdateSettings({ eventTitle: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Subjudul Acara
                  </label>
                  <input
                    type="text"
                    value={settings.eventSubtitle}
                    onChange={(e) => onUpdateSettings({ eventSubtitle: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Prize Limit & Special Quota */}
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-4">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      Batasi Jumlah Hadiah Tersedia
                    </div>
                    <div className="text-xs text-slate-400">
                      Sudah diundi: {winners.length} hadiah
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.totalPrizeLimit !== null}
                    onChange={(e) =>
                      onUpdateSettings({
                        totalPrizeLimit: e.target.checked
                          ? Math.max(1, winners.length || 30)
                          : null,
                      })
                    }
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>

                {settings.totalPrizeLimit !== null && (
                  <div className="flex items-center gap-3">
                    <label className="text-xs text-slate-300">Total Hadiah:</label>
                    <input
                      type="number"
                      min={1}
                      value={settings.totalPrizeLimit}
                      onChange={(e) => {
                        const limit = Math.max(1, parseInt(e.target.value, 10) || 1);
                        onUpdateSettings({
                          totalPrizeLimit: limit,
                          specialQuota: Math.min(settings.specialQuota, limit),
                        });
                      }}
                      className="w-28 rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-amber-300 outline-none focus:border-amber-400"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <div>
                    <div className="text-xs font-semibold text-white">Kuota Daftar Undangan</div>
                    <div className="text-[11px] text-slate-400">
                      Terpakai {specialWinnersUsed} dari {settings.specialQuota}
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={settings.totalPrizeLimit ?? undefined}
                    value={settings.specialQuota}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                      onUpdateSettings({
                        specialQuota:
                          settings.totalPrizeLimit !== null
                            ? Math.min(val, settings.totalPrizeLimit)
                            : val,
                      });
                    }}
                    className="w-24 rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-amber-300 outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <ThemeAppearanceEditor settings={settings} onChange={onUpdateSettings} />

              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-4">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      Keluarkan pemenang otomatis
                    </div>
                    <div className="text-xs text-slate-400">
                      Nama pemenang langsung dihapus dari daftar undian berikutnya
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoRemoveWinner}
                    onChange={(e) => onUpdateSettings({ autoRemoveWinner: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">Efek Suara Undian</div>
                    <div className="text-xs text-slate-400">
                      Suara mesin & fanfare pemenang (offline)
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.soundEnabled}
                    onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">Efek Salju Natal</div>
                    <div className="text-xs text-slate-400">
                      Animasi salju lembut pada tema gelap
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.snowEnabled}
                    onChange={(e) => onUpdateSettings({ snowEnabled: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>
              </div>

              {/* Export / Import Config JSON */}
              <div className="space-y-2.5 rounded-2xl border border-white/10 bg-slate-900 p-4">
                <div className="text-xs font-bold text-slate-200">
                  Backup / Transfer Konfigurasi (.json)
                </div>
                <input
                  ref={configFileRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleImportConfigInSettings(file);
                    e.target.value = '';
                  }}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => exportConfigToJson(settings)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Konfigurasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => configFileRef.current?.click()}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Import Konfigurasi</span>
                  </button>
                </div>
                {configNotice && <p className="text-xs text-amber-300">{configNotice}</p>}
              </div>

              {/* Mulai Ulang vs Reset Semua */}
              <div className="space-y-3 rounded-2xl border border-amber-400/25 bg-amber-950/15 p-4">
                {!confirmRestart ? (
                  <button
                    type="button"
                    onClick={() => setConfirmRestart(true)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/15"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Mulai Ulang Undian (Kembalikan Semua Pemenang)</span>
                  </button>
                ) : (
                  <div className="space-y-2 text-center">
                    <p className="text-xs text-amber-200">
                      Daftar pemenang akan dikosongkan dan dikembalikan ke daftar peserta. Peserta &
                      konfigurasi tetap dipertahankan. Lanjutkan?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onRestartDraw();
                          setConfirmRestart(false);
                        }}
                        className="flex-1 rounded-lg bg-amber-400 py-1.5 text-xs font-bold text-slate-950"
                      >
                        Ya, Mulai Ulang
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRestart(false)}
                        className="flex-1 rounded-lg border border-white/15 py-1.5 text-xs text-slate-300"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-red-500/25 bg-red-950/20 p-4">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full rounded-xl border border-red-500/40 py-2 text-xs font-bold text-red-300 hover:bg-red-500/15"
                  >
                    Reset Semua Data & Buka Setup Wizard
                  </button>
                ) : (
                  <div className="space-y-2 text-center">
                    <p className="text-xs text-red-200">
                      Semua peserta, daftar undangan, riwayat pemenang, & pengaturan akan dihapus
                      lalu Wizard Setup awal akan dibuka. Lanjutkan?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllAndWizard();
                          setConfirmReset(false);
                        }}
                        className="flex-1 rounded-lg bg-red-600 py-1.5 text-xs font-bold text-white"
                      >
                        Ya, Reset Semua
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 rounded-lg border border-white/15 py-1.5 text-xs text-slate-300"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
