import { forwardRef } from 'react';

interface WinnerDispenserProps {
  isDrawing: boolean;
  rollingText?: string;
  isLightTheme: boolean;
  hasWinners: boolean;
}

export const WinnerDispenser = forwardRef<HTMLDivElement, WinnerDispenserProps>(
  function WinnerDispenser({ isDrawing, rollingText, isLightTheme, hasWinners }, ref) {
    return (
      <div
        ref={ref}
        className={`relative mx-auto w-full max-w-[360px] rounded-2xl border px-6 pt-5 pb-4 shadow-2xl transition-colors ${
          isLightTheme
            ? 'border-emerald-950 bg-[#093624] text-emerald-100'
            : 'border-amber-400/35 bg-gradient-to-b from-[#0b3f2b] to-[#062418] text-amber-100 shadow-[0_24px_48px_rgba(0,0,0,0.55)]'
        }`}
      >
        {/* Top Ticket Slot */}
        <div
          className={`relative flex h-9 items-center justify-center overflow-hidden rounded-full border px-4 shadow-inner ${
            isDrawing
              ? 'border-amber-300/70 bg-[#03150e] shadow-[0_0_18px_rgba(250,204,21,0.35)]'
              : 'border-white/10 bg-[#041810]'
          }`}
        >
          {isDrawing && rollingText ? (
            <span className="truncate text-sm font-bold tracking-wide text-amber-300">
              {rollingText}
            </span>
          ) : (
            <div className="h-1.5 w-3/4 rounded-full bg-black/50" />
          )}
        </div>

        {/* Bottom Dispenser Label + Indicator LED */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-emerald-100/70 uppercase">
            Winner Dispenser
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] tracking-wider text-emerald-100/50 uppercase">
              {isDrawing ? 'Drawing' : hasWinners ? 'Dispensed' : 'Ready'}
            </span>
            <span
              className={`h-3 w-3 rounded-full transition-all ${
                isDrawing
                  ? 'animate-ping bg-amber-300 shadow-[0_0_14px_#fde047]'
                  : hasWinners
                    ? 'bg-[#b9f43d] shadow-[0_0_10px_#b9f43d]'
                    : 'bg-emerald-400/80 shadow-[0_0_8px_rgba(52,211,153,0.6)]'
              }`}
            />
          </div>
        </div>
      </div>
    );
  },
);
