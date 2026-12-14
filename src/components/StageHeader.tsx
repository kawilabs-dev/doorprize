import { useEffect, useRef } from 'react';
import {
  Gift,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppSettings, Participant, WinnerRecord } from '../types/doorprize';
import { resolveTheme } from '../utils/theme';
import { ChristmasLogo } from './ChristmasLogo';
import type { DrawerTab } from './OperatorDrawer';
import {
  PrizeAllocationPopover,
  QuickParticipantsPopover,
  QuickWinnersPopover,
} from './StagePopups';

export type StagePopoverKind = 'participants' | 'winners' | 'prize';

interface StageHeaderProps {
  settings: AppSettings;
  participants: Participant[];
  winners: WinnerRecord[];
  remainingPrizes: number | null;
  isFullscreen: boolean;
  activePopover: StagePopoverKind | null;
  onChangePopover: (next: StagePopoverKind | null) => void;
  onToggleFullscreen: () => void;
  onToggleSound: () => void;
  onOpenDrawer: (tab?: DrawerTab) => void;
  onReplaceParticipants: (items: Participant[]) => void;
  onAppendParticipants: (items: Participant[]) => void;
  onRemoveMultipleParticipants: (ids: string[]) => void;
  onShuffleParticipants: () => void;
  onSortParticipants: () => void;
  onClearParticipants: () => void;
  onRestoreMultipleWinners: (winnerIds: string[]) => void;
  onRemoveMultipleWinners: (winnerIds: string[]) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export function StageHeader({
  settings,
  participants,
  winners,
  remainingPrizes,
  isFullscreen,
  activePopover,
  onChangePopover,
  onToggleFullscreen,
  onToggleSound,
  onOpenDrawer,
  onReplaceParticipants,
  onAppendParticipants,
  onRemoveMultipleParticipants,
  onShuffleParticipants,
  onSortParticipants,
  onClearParticipants,
  onRestoreMultipleWinners,
  onRemoveMultipleWinners,
  onUpdateSettings,
}: StageHeaderProps) {
  const actionsRef = useRef<HTMLDivElement | null>(null);
  const { isLight } = resolveTheme(settings);
  const hasCustomPng = settings.logoPreset === 'custom' && Boolean(settings.customLogoDataUrl);

  useEffect(() => {
    if (!activePopover) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        onChangePopover(null);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [activePopover, onChangePopover]);

  const togglePopover = (kind: StagePopoverKind) => {
    onChangePopover(activePopover === kind ? null : kind);
  };

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-4 px-5 pt-4 pb-2 sm:px-8">
      {/* Event Branding + Logo */}
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl shadow-md ${
            hasCustomPng
              ? 'bg-white/10 p-1 backdrop-blur-xs'
              : isLight
                ? 'bg-[#093624] text-[#c3f142]'
                : 'border border-amber-300/40 bg-amber-400/15 text-amber-300'
          }`}
        >
          <ChristmasLogo
            preset={settings.logoPreset}
            customLogoDataUrl={settings.customLogoDataUrl}
            className={hasCustomPng ? 'h-full w-full' : 'h-6 w-6'}
          />
        </div>
        <div>
          <h1
            className={`text-xl font-extrabold tracking-tight sm:text-2xl ${
              isLight ? 'text-[#093624]' : 'text-amber-50'
            }`}
          >
            {settings.eventTitle}
          </h1>
          {settings.eventSubtitle && (
            <p
              className={`text-xs font-medium tracking-wider uppercase ${
                isLight ? 'text-emerald-950/65' : 'text-amber-200/75'
              }`}
            >
              {settings.eventSubtitle}
            </p>
          )}
        </div>
      </div>

      {/* Status Pills + Anchored Popovers */}
      <div ref={actionsRef} className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => togglePopover('participants')}
            aria-expanded={activePopover === 'participants'}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              activePopover === 'participants'
                ? 'border-amber-400 bg-amber-400 text-slate-950'
                : isLight
                  ? 'border-emerald-950/15 bg-white text-emerald-950 hover:bg-emerald-50'
                  : 'border-white/15 bg-white/10 text-amber-50 backdrop-blur-xs hover:bg-white/20'
            }`}
            title="Tambah atau import database peserta"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Sisa: {participants.length}</span>
          </button>

          {activePopover === 'participants' && (
            <QuickParticipantsPopover
              participants={participants}
              onClose={() => onChangePopover(null)}
              onReplaceParticipants={onReplaceParticipants}
              onAppendParticipants={onAppendParticipants}
              onRemoveMultipleParticipants={onRemoveMultipleParticipants}
              onShuffleParticipants={onShuffleParticipants}
              onSortParticipants={onSortParticipants}
              onClearParticipants={onClearParticipants}
            />
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => togglePopover('winners')}
            aria-expanded={activePopover === 'winners'}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              activePopover === 'winners'
                ? 'border-amber-400 bg-amber-400 text-slate-950'
                : isLight
                  ? 'border-emerald-950/15 bg-white text-emerald-950 hover:bg-emerald-50'
                  : 'border-amber-300/30 bg-amber-400/15 text-amber-200 backdrop-blur-xs hover:bg-amber-400/25'
            }`}
            title="Kelola daftar pemenang langsung dari layar utama"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Menang: {winners.length}</span>
          </button>

          {activePopover === 'winners' && (
            <QuickWinnersPopover
              winners={winners}
              eventTitle={settings.eventTitle}
              onClose={() => onChangePopover(null)}
              onRestoreMultipleWinners={onRestoreMultipleWinners}
              onRemoveMultipleWinners={onRemoveMultipleWinners}
            />
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => togglePopover('prize')}
            aria-expanded={activePopover === 'prize'}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              activePopover === 'prize'
                ? 'border-amber-400 bg-amber-400 text-slate-950'
                : remainingPrizes === 0
                  ? 'border-red-400/50 bg-red-500/20 text-red-200 hover:bg-red-500/30'
                  : isLight
                    ? 'border-emerald-950/15 bg-white text-emerald-950 hover:bg-emerald-50'
                    : 'border-emerald-300/30 bg-emerald-400/15 text-emerald-100 backdrop-blur-xs hover:bg-emerald-400/25'
            }`}
            title="Atur alokasi jumlah hadiah"
          >
            <Gift className="h-3.5 w-3.5" />
            <span>
              {settings.totalPrizeLimit !== null && remainingPrizes !== null
                ? `Hadiah: ${remainingPrizes}/${settings.totalPrizeLimit}`
                : 'Alokasi Hadiah'}
            </span>
          </button>

          {activePopover === 'prize' && (
            <PrizeAllocationPopover
              settings={settings}
              winnersCount={winners.length}
              onClose={() => onChangePopover(null)}
              onUpdateSettings={onUpdateSettings}
            />
          )}
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          className={`cursor-pointer rounded-full border p-2 transition ${
            isLight
              ? 'border-emerald-950/15 bg-white text-emerald-950 hover:bg-emerald-50'
              : 'border-white/15 bg-white/10 text-amber-50 backdrop-blur-xs hover:bg-white/20'
          }`}
          aria-label={settings.soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
          title={settings.soundEnabled ? 'Suara Aktif' : 'Suara Nonaktif'}
        >
          {settings.soundEnabled ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4 opacity-60" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className={`cursor-pointer rounded-full border p-2 transition ${
            isLight
              ? 'border-emerald-950/15 bg-white text-emerald-950 hover:bg-emerald-50'
              : 'border-white/15 bg-white/10 text-amber-50 backdrop-blur-xs hover:bg-white/20'
          }`}
          aria-label="Toggle Fullscreen"
          title="Layar Penuh LCD (F)"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => onOpenDrawer('participants')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
            isLight
              ? 'border-[#093624] bg-[#093624] text-white hover:bg-emerald-900'
              : 'border-amber-300/40 bg-black/35 text-amber-200 backdrop-blur-xs hover:bg-black/50'
          }`}
          title="Buka panel pengaturan lanjutan"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Pengaturan</span>
        </button>
      </div>
    </header>
  );
}
