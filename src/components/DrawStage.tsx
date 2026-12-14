import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import type { WinnerRecord } from '../types/doorprize';
import { GoldenTicketCard } from './GoldenTicketCard';
import { WinnerDispenser } from './WinnerDispenser';

interface DrawStageProps {
  currentWinners: WinnerRecord[];
  isDrawing: boolean;
  rollingText: string;
  isLightTheme: boolean;
  participantCount: number;
  revealKey: number;
  onReturnWinner?: (winnerId: string) => void;
}

function getGridClass(count: number): string {
  if (count <= 1) return 'flex justify-center';
  if (count === 2) return 'grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl mx-auto';
  if (count <= 4) return 'grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl mx-auto';
  if (count <= 6) return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-w-6xl mx-auto';
  return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-w-7xl mx-auto';
}

export function DrawStage({
  currentWinners,
  isDrawing,
  rollingText,
  isLightTheme,
  participantCount,
  revealKey,
  onReturnWinner,
}: DrawStageProps) {
  const dispenserRef = useRef<HTMLDivElement | null>(null);
  const ticketsContainerRef = useRef<HTMLDivElement | null>(null);

  // Animate Winner Dispenser shake while drawing
  useEffect(() => {
    const dispenser = dispenserRef.current;
    if (!dispenser) return;

    if (isDrawing) {
      const tween = gsap.to(dispenser, {
        x: '+=3',
        rotation: 0.7,
        duration: 0.06,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      });
      return () => {
        tween.kill();
        gsap.set(dispenser, { x: 0, rotation: 0 });
      };
    }
    gsap.set(dispenser, { x: 0, rotation: 0 });
  }, [isDrawing]);

  // Animate all Golden Ticket cards popping out simultaneously + confetti burst
  useEffect(() => {
    if (revealKey === 0 || currentWinners.length === 0) return;

    const container = ticketsContainerRef.current;
    if (container) {
      const cards = container.querySelectorAll('[data-ticket-card]');
      gsap.fromTo(
        cards,
        {
          opacity: 0,
          y: 72,
          scale: 0.58,
          rotateX: -25,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.72,
          ease: 'back.out(1.45)',
          clearProps: 'transform',
        },
      );
    }

    const festiveColors = isLightTheme
      ? ['#e5b545', '#f9e287', '#093624', '#b9f43d', '#ffffff']
      : ['#f5c542', '#fde68a', '#dc2626', '#10b981', '#ffffff'];

    void confetti({
      particleCount: 85,
      spread: 80,
      origin: { y: 0.55 },
      colors: festiveColors,
    });
    void confetti({
      particleCount: 45,
      angle: 60,
      spread: 58,
      origin: { x: 0.12, y: 0.65 },
      colors: festiveColors,
    });
    void confetti({
      particleCount: 45,
      angle: 120,
      spread: 58,
      origin: { x: 0.88, y: 0.65 },
      colors: festiveColors,
    });
  }, [revealKey, currentWinners.length, isLightTheme]);

  return (
    <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-4 sm:px-8">
      {/* Winner Tickets Area */}
      <div className="mb-6 flex w-full flex-col items-center justify-center">
        {currentWinners.length > 0 && !isDrawing ? (
          <div className="w-full">
            <div className="mb-4 flex items-center justify-center gap-2 text-center">
              <Sparkles
                className={`h-5 w-5 ${isLightTheme ? 'text-emerald-800' : 'text-amber-300'}`}
              />
              <span
                className={`text-sm font-bold tracking-[0.25em] uppercase sm:text-base ${
                  isLightTheme ? 'text-emerald-950' : 'text-amber-200'
                }`}
              >
                {currentWinners.length === 1
                  ? 'Pemenang Doorprize'
                  : `${currentWinners.length} Pemenang Doorprize`}
              </span>
              <Sparkles
                className={`h-5 w-5 ${isLightTheme ? 'text-emerald-800' : 'text-amber-300'}`}
              />
            </div>

            <div ref={ticketsContainerRef} className={getGridClass(currentWinners.length)}>
              {currentWinners.map((record, idx) => (
                <GoldenTicketCard
                  key={record.id}
                  participant={record.participant}
                  totalInBatch={currentWinners.length}
                  index={idx}
                  onReturnWinner={
                    onReturnWinner ? () => onReturnWinner(record.id) : undefined
                  }
                />
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`flex min-h-[175px] max-w-xl flex-col items-center justify-center rounded-3xl border border-dashed px-8 py-8 text-center backdrop-blur-xs ${
              isLightTheme
                ? 'border-emerald-900/20 bg-white/55 text-emerald-950/85'
                : 'border-amber-300/30 bg-black/25 text-amber-50'
            }`}
          >
            <div className="text-xs font-semibold tracking-[0.25em] uppercase opacity-80">
              {isDrawing ? 'Mengocok Undian...' : 'Siap Mengundi'}
            </div>
            <div className="mt-2 text-2xl font-bold sm:text-3xl">
              {isDrawing
                ? rollingText || 'Memilih pemenang...'
                : participantCount > 0
                  ? `${participantCount} Peserta Menunggu Golden Ticket`
                  : 'Belum Ada Peserta — Buka Panel Data untuk Import'}
            </div>
          </div>
        )}
      </div>

      {/* Winner Dispenser Machine */}
      <WinnerDispenser
        ref={dispenserRef}
        isDrawing={isDrawing}
        rollingText={rollingText}
        isLightTheme={isLightTheme}
        hasWinners={currentWinners.length > 0 && !isDrawing}
      />
    </main>
  );
}
