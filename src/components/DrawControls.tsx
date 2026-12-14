import { Minus, Plus, Sparkles } from 'lucide-react';

interface DrawControlsProps {
  drawCount: number;
  onChangeDrawCount: (count: number) => void;
  maxCount: number;
  remainingPrizes: number | null;
  totalPrizeLimit: number | null;
  isDrawing: boolean;
  onDraw: () => void;
  isLightTheme: boolean;
  isClassicTheme: boolean;
}

const QUICK_COUNTS = [1, 3, 5, 10];

export function DrawControls({
  drawCount,
  onChangeDrawCount,
  maxCount,
  remainingPrizes,
  totalPrizeLimit,
  isDrawing,
  onDraw,
  isLightTheme,
  isClassicTheme,
}: DrawControlsProps) {
  const effectiveMax = remainingPrizes !== null ? Math.min(maxCount, remainingPrizes) : maxCount;
  const isPrizeExhausted = remainingPrizes !== null && remainingPrizes <= 0;
  const canDraw = effectiveMax > 0 && !isDrawing;

  const clampCount = (val: number) => {
    if (Number.isNaN(val) || val < 1) return 1;
    return effectiveMax > 0 ? Math.min(val, effectiveMax) : 1;
  };

  return (
    <footer className="relative z-10 mx-auto w-full max-w-2xl px-4 pt-2 pb-6 sm:px-6">
      <div
        className={`flex flex-col items-stretch gap-3 rounded-3xl border p-3 shadow-xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-4 ${
          isLightTheme
            ? 'border-emerald-950/10 bg-white/90 text-emerald-950'
            : 'border-amber-300/25 bg-black/45 text-amber-50'
        }`}
      >
        {/* Count Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wider uppercase opacity-75">
            Jumlah:
          </span>
          <div
            className={`flex items-center rounded-xl border ${
              isLightTheme
                ? 'border-emerald-950/15 bg-emerald-50/60'
                : 'border-white/15 bg-black/35'
            }`}
          >
            <button
              type="button"
              disabled={isDrawing || drawCount <= 1 || effectiveMax <= 0}
              onClick={() => onChangeDrawCount(clampCount(drawCount - 1))}
              className="p-2 opacity-80 transition hover:opacity-100 disabled:opacity-30"
              aria-label="Kurangi jumlah pemenang"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={1}
              max={Math.max(1, effectiveMax)}
              value={effectiveMax <= 0 ? 0 : drawCount}
              disabled={isDrawing || effectiveMax <= 0}
              onChange={(e) => onChangeDrawCount(clampCount(parseInt(e.target.value, 10)))}
              className="w-12 bg-transparent text-center text-base font-bold outline-none"
              aria-label="Jumlah nama yang diundi"
            />
            <button
              type="button"
              disabled={isDrawing || effectiveMax <= 0 || drawCount >= effectiveMax}
              onClick={() => onChangeDrawCount(clampCount(drawCount + 1))}
              className="p-2 opacity-80 transition hover:opacity-100 disabled:opacity-30"
              aria-label="Tambah jumlah pemenang"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="hidden items-center gap-1 md:flex">
            {QUICK_COUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isDrawing || effectiveMax <= 0 || preset > effectiveMax}
                onClick={() => onChangeDrawCount(clampCount(preset))}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  drawCount === preset && effectiveMax >= preset
                    ? isLightTheme
                      ? 'bg-emerald-900 text-white'
                      : 'bg-amber-400 text-emerald-950'
                    : isLightTheme
                      ? 'bg-emerald-950/5 text-emerald-900 hover:bg-emerald-950/10 disabled:opacity-30'
                      : 'bg-white/10 text-amber-100 hover:bg-white/20 disabled:opacity-30'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Main Draw Button */}
        <button
          type="button"
          disabled={!canDraw}
          onClick={onDraw}
          className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 text-base font-extrabold tracking-wide shadow-lg transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 ${
            isClassicTheme
              ? 'bg-[#c3f142] text-[#093624] hover:bg-[#b5e62f]'
              : 'bg-gradient-to-r from-[#fce38a] via-[#f0be42] to-[#e0a626] text-emerald-950 shadow-[0_0_24px_rgba(245,197,66,0.45)] hover:brightness-105'
          }`}
        >
          <Sparkles className="h-5 w-5" />
          <span>
            {isDrawing ? 'MENGUNDI...' : isPrizeExhausted ? 'HADIAH HABIS' : 'UNDI DOORPRIZE'}
          </span>
        </button>
      </div>
      <div
        className={`mt-2 text-center text-[11px] tracking-wide ${
          isPrizeExhausted
            ? 'font-semibold text-amber-300'
            : isLightTheme
              ? 'text-emerald-950/60'
              : 'text-amber-100/55'
        }`}
      >
        {isPrizeExhausted ? (
          <span>
            Batas jumlah hadiah ({totalPrizeLimit} doorprize) sudah tercapai. Buka Panel Data untuk
            menambah batas atau mulai ulang.
          </span>
        ) : (
          <>
            Shortcut: <kbd className="font-semibold">Space</kbd> untuk Undi •{' '}
            <kbd className="font-semibold">F</kbd> untuk Fullscreen LCD
          </>
        )}
      </div>
    </footer>
  );
}
