import { RotateCcw } from 'lucide-react';
import type { Participant } from '../types/doorprize';

interface GoldenTicketCardProps {
  participant: Participant;
  totalInBatch: number;
  index: number;
  onReturnWinner?: () => void;
}

export function GoldenTicketCard({
  participant,
  totalInBatch,
  index,
  onReturnWinner,
}: GoldenTicketCardProps) {
  const isSingle = totalInBatch === 1;
  const isCompact = totalInBatch >= 5;
  const isDense = totalInBatch >= 9;

  const subMeta = [participant.ticketNo ? `#${participant.ticketNo}` : '', participant.group ?? '']
    .filter(Boolean)
    .join(' • ');

  return (
    <div
      data-ticket-card
      style={{ animationDelay: `${index * 0.15}s` }}
      className={`golden-ticket-surface group relative overflow-hidden rounded-2xl text-amber-950 select-none ${
        isSingle
          ? 'w-full max-w-[460px] px-8 py-8'
          : isDense
            ? 'w-full px-4 py-3.5'
            : isCompact
              ? 'w-full px-5 py-5'
              : 'w-full px-6 py-6'
      }`}
    >
      {/* Metallic shimmer overlay */}
      <div className="golden-ticket-shimmer pointer-events-none absolute inset-0" />

      {/* Subtle ticket notches on left & right */}
      <div className="pointer-events-none absolute top-1/2 -left-2.5 h-5 w-5 -translate-y-1/2 rounded-full bg-black/25" />
      <div className="pointer-events-none absolute top-1/2 -right-2.5 h-5 w-5 -translate-y-1/2 rounded-full bg-black/25" />

      {/* Inner dashed frame */}
      <div className="pointer-events-none absolute inset-2 rounded-xl border border-amber-900/20" />

      {/* Subtle return button for absent winners */}
      {onReturnWinner && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReturnWinner();
          }}
          title="Tidak hadir di lokasi — kembalikan ke daftar undian & pulihkan kuota"
          aria-label={`Kembalikan ${participant.name} ke daftar undian`}
          className="absolute top-2.5 right-2.5 z-20 inline-flex cursor-pointer items-center gap-1 rounded-full bg-amber-950/15 px-2 py-1 text-[10px] font-bold text-amber-950/75 opacity-75 transition hover:bg-amber-950/85 hover:text-amber-100 group-hover:opacity-100"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">Kembalikan</span>
        </button>
      )}

      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <div
          className={`font-semibold tracking-[0.22em] text-amber-950/75 uppercase ${
            isSingle ? 'text-xs sm:text-sm' : isDense ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          ★ GOLDEN TICKET ★
        </div>

        <div
          className={`my-2 leading-tight font-extrabold tracking-tight break-words text-amber-950 ${
            isSingle
              ? 'text-3xl sm:text-5xl'
              : isDense
                ? 'text-lg sm:text-xl'
                : isCompact
                  ? 'text-xl sm:text-2xl'
                  : 'text-2xl sm:text-3xl'
          }`}
        >
          {participant.name}
        </div>

        <div
          className={`font-semibold tracking-[0.18em] text-amber-950/75 uppercase ${
            isSingle ? 'text-xs sm:text-sm' : isDense ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          {subMeta || 'ADMIT ONE WINNER'}
        </div>
      </div>
    </div>
  );
}
