import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileJson,
  Settings2,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { AppSettings, Participant } from '../types/doorprize';
import { exportConfigToJson, parseConfigJson } from '../utils/excelParser';
import { DEFAULT_SETTINGS, SAMPLE_PARTICIPANTS } from '../utils/storage';
import { SpreadsheetImportBox } from './SpreadsheetImportBox';
import { ThemeAppearanceEditor } from './ThemeAppearanceEditor';

type WizardStep = 'choose' | 'event' | 'quota' | 'data';

interface SetupWizardProps {
  isOpen: boolean;
  initialSettings: AppSettings;
  onComplete: (settings: AppSettings, participants: Participant[]) => void;
}

export function SetupWizard({ isOpen, initialSettings, onComplete }: SetupWizardProps) {
  const configInputRef = useRef<HTMLInputElement | null>(null);
  const [step, setStep] = useState<WizardStep>('choose');
  const [mode, setMode] = useState<'new' | 'import'>('new');
  const [draft, setDraft] = useState<AppSettings>(initialSettings);
  const [limitEnabled, setLimitEnabled] = useState<boolean>(
    initialSettings.totalPrizeLimit !== null,
  );
  const [prizeLimitInput, setPrizeLimitInput] = useState<number>(
    initialSettings.totalPrizeLimit ?? 30,
  );
  const [configError, setConfigError] = useState<string | null>(null);
  const [importedFileName, setImportedFileName] = useState<string | null>(null);

  if (!isOpen) return null;

  const buildSanitizedSettings = (): AppSettings => {
    const cleanLimit = limitEnabled ? Math.max(1, Math.floor(prizeLimitInput || 1)) : null;
    const rawQuota = Math.max(0, Math.floor(draft.specialQuota || 0));
    const cleanQuota = cleanLimit !== null ? Math.min(rawQuota, cleanLimit) : rawQuota;
    return {
      ...draft,
      eventTitle: draft.eventTitle.trim() || DEFAULT_SETTINGS.eventTitle,
      eventSubtitle: draft.eventSubtitle.trim(),
      totalPrizeLimit: cleanLimit,
      specialQuota: cleanQuota,
    };
  };

  const handleImportConfigFile = async (file: File) => {
    setConfigError(null);
    try {
      const text = await file.text();
      const parsed = parseConfigJson(text);
      setDraft(parsed);
      setLimitEnabled(parsed.totalPrizeLimit !== null);
      setPrizeLimitInput(parsed.totalPrizeLimit ?? 30);
      setImportedFileName(file.name);
      setMode('import');
      setStep('data');
    } catch (err) {
      setConfigError(err instanceof Error ? err.message : 'Gagal membaca file konfigurasi.');
    }
  };

  const startCreateNew = () => {
    setMode('new');
    setImportedFileName(null);
    setConfigError(null);
    setStep('event');
  };

  const stepLabels =
    mode === 'import'
      ? ['1. Pilih / Import Konfigurasi', '2. Data Peserta']
      : ['1. Metode', '2. Info Acara', '3. Hadiah & Kuota', '4. Data Peserta'];

  const currentStepIndex =
    mode === 'import'
      ? step === 'choose'
        ? 0
        : 1
      : step === 'choose'
        ? 0
        : step === 'event'
          ? 1
          : step === 'quota'
            ? 2
            : 3;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-400/30 bg-slate-950 p-6 text-slate-100 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-amber-300">
              Setup Awal Undian Doorprize
            </h2>
            <p className="text-xs text-slate-400">
              Siapkan konfigurasi acara sebelum memulai undian di layar LCD
            </p>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {stepLabels.map((label, idx) => (
            <div
              key={label}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                idx === currentStepIndex
                  ? 'bg-amber-400 text-slate-950'
                  : idx < currentStepIndex
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-900 text-slate-500'
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="mt-6">
          {step === 'choose' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Pilih apakah Anda ingin mengimpor file konfigurasi yang sudah pernah dibuat, atau
                membuat konfigurasi baru langkah demi langkah:
              </p>

              <input
                ref={configInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImportConfigFile(file);
                  e.target.value = '';
                }}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={startCreateNew}
                  className="flex cursor-pointer flex-col items-start rounded-2xl border border-amber-400/40 bg-slate-900/90 p-5 text-left transition hover:border-amber-300 hover:bg-slate-900"
                >
                  <div className="rounded-xl bg-amber-400/15 p-2.5 text-amber-300">
                    <Settings2 className="h-5 w-5" />
                  </div>
                  <div className="mt-3 text-base font-bold text-white">Buat Konfigurasi Baru</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Atur judul acara, tema, batas jumlah hadiah, kuota daftar undangan, lalu impor
                    daftar peserta.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => configInputRef.current?.click()}
                  className="flex cursor-pointer flex-col items-start rounded-2xl border border-emerald-400/35 bg-slate-900/90 p-5 text-left transition hover:border-emerald-300 hover:bg-slate-900"
                >
                  <div className="rounded-xl bg-emerald-400/15 p-2.5 text-emerald-300">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div className="mt-3 text-base font-bold text-white">
                    Import Konfigurasi (.json)
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Gunakan file konfigurasi yang sudah diekspor sebelumnya, lalu langsung lanjut
                    ke impor data peserta.
                  </p>
                </button>
              </div>

              {configError && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {configError}
                </div>
              )}
            </div>
          )}

          {step === 'event' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Judul Acara di Layar LCD *
                  </label>
                  <input
                    type="text"
                    value={draft.eventTitle}
                    onChange={(e) => setDraft({ ...draft, eventTitle: e.target.value })}
                    placeholder="Doorprize Natal 2026"
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Subjudul Acara
                  </label>
                  <input
                    type="text"
                    value={draft.eventSubtitle}
                    onChange={(e) => setDraft({ ...draft, eventSubtitle: e.target.value })}
                    placeholder="Sukacita Natal Bersama"
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <ThemeAppearanceEditor
                settings={draft}
                onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
              />

              <div className="space-y-2.5 rounded-2xl border border-white/10 bg-slate-900 p-4 text-xs">
                <label className="flex cursor-pointer items-center justify-between">
                  <span>Keluarkan pemenang otomatis setelah diundi</span>
                  <input
                    type="checkbox"
                    checked={draft.autoRemoveWinner}
                    onChange={(e) => setDraft({ ...draft, autoRemoveWinner: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between">
                  <span>Aktifkan efek suara mesin & fanfare</span>
                  <input
                    type="checkbox"
                    checked={draft.soundEnabled}
                    onChange={(e) => setDraft({ ...draft, soundEnabled: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between">
                  <span>Efek salju Natal (pada tema gelap)</span>
                  <input
                    type="checkbox"
                    checked={draft.snowEnabled}
                    onChange={(e) => setDraft({ ...draft, snowEnabled: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep('choose')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('quota')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <span>Lanjut: Batas Hadiah & Kuota</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 'quota' && (
            <div className="space-y-4">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-4">
                <label className="flex cursor-pointer items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-white">
                      Batasi Jumlah Total Hadiah Tersedia
                    </div>
                    <div className="text-xs text-slate-400">
                      Mencegah operator mengundi lebih banyak nama dari doorprize yang tersedia
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={limitEnabled}
                    onChange={(e) => setLimitEnabled(e.target.checked)}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>

                {limitEnabled && (
                  <div className="pt-1">
                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                      Total Hadiah Tersedia
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={prizeLimitInput}
                      onChange={(e) =>
                        setPrizeLimitInput(Math.max(1, parseInt(e.target.value, 10) || 1))
                      }
                      className="w-40 rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm font-bold text-amber-300 outline-none focus:border-amber-400"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2 rounded-2xl border border-amber-400/20 bg-slate-900 p-4">
                <div className="text-sm font-bold text-white">
                  Kuota Daftar Undangan (Tamu Undangan)
                </div>
                <p className="text-xs text-slate-400">
                  Menentukan berapa banyak hadiah yang dipastikan diambil dari anggota{' '}
                  <strong>Daftar Undangan</strong> (dapat dipilih dari daftar peserta nanti).
                  Setelah kuota undangan terpenuhi, sisa hadiah diundi secara acak merata untuk
                  seluruh peserta yang tersisa.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <input
                    type="number"
                    min={0}
                    max={limitEnabled ? prizeLimitInput : undefined}
                    value={draft.specialQuota}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                      setDraft({
                        ...draft,
                        specialQuota: limitEnabled ? Math.min(val, prizeLimitInput) : val,
                      });
                    }}
                    className="w-32 rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm font-bold text-amber-300 outline-none focus:border-amber-400"
                  />
                  <span className="text-xs text-slate-400">
                    {limitEnabled
                      ? `Dari ${prizeLimitInput} total hadiah (isi 0 jika tidak digunakan)`
                      : 'Hadiah undangan (isi 0 jika tidak digunakan)'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('event')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportConfigToJson(buildSanitizedSettings())}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Konfigurasi</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep('data')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <span>Lanjut: Impor Data</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 'data' && (
            <div className="space-y-4">
              {importedFileName && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-950/40 p-3.5 text-xs">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-200">
                      <FileJson className="h-3.5 w-3.5" />
                      <span>Konfigurasi dimuat: {importedFileName}</span>
                    </div>
                    <div className="text-slate-300">
                      Acara: <strong>{draft.eventTitle}</strong> • Batas Hadiah:{' '}
                      <strong>
                        {draft.totalPrizeLimit !== null ? `${draft.totalPrizeLimit} hadiah` : 'Tanpa batas'}
                      </strong>{' '}
                      • Kuota Undangan: <strong>{draft.specialQuota}</strong>
                    </div>
                  </div>
                </div>
              )}

              <SpreadsheetImportBox
                mode="wizard"
                onImportReplace={(items) => onComplete(buildSanitizedSettings(), items)}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(mode === 'import' ? 'choose' : 'quota')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onComplete(buildSanitizedSettings(), SAMPLE_PARTICIPANTS)}
                    className="rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                  >
                    Isi 8 Data Contoh
                  </button>
                  <button
                    type="button"
                    onClick={() => onComplete(buildSanitizedSettings(), [])}
                    className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    Biarkan Kosong & Masuk Panggung
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
