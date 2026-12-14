import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DrawControls } from './components/DrawControls';
import { DrawStage } from './components/DrawStage';
import { OperatorDrawer, type DrawerTab } from './components/OperatorDrawer';
import { SetupWizard } from './components/SetupWizard';
import { StageHeader, type StagePopoverKind } from './components/StageHeader';
import type { AppSettings, Participant, WinnerRecord } from './types/doorprize';
import { drawWinnersWithSpecialQuota, shuffleParticipants } from './utils/randomDraw';
import { playDispenserTick, playWinFanfare } from './utils/soundEffects';
import { DEFAULT_SETTINGS, loadPersistedState, savePersistedState } from './utils/storage';
import { resolveTheme } from './utils/theme';

const SNOWFLAKES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 4.3 + (idx % 3) * 2) % 100}%`,
  size: 4 + (idx % 4) * 2,
  duration: `${8 + (idx % 7) * 2.2}s`,
  delay: `${-(idx % 6) * 1.8}s`,
  opacity: 0.25 + (idx % 4) * 0.12,
}));

export function App() {
  const initial = useMemo(() => loadPersistedState(), []);
  const [participants, setParticipants] = useState<Participant[]>(initial.participants);
  const [specialParticipantIds, setSpecialParticipantIds] = useState<string[]>(
    initial.specialParticipantIds,
  );
  const [winners, setWinners] = useState<WinnerRecord[]>(initial.winners);
  const [round, setRound] = useState<number>(initial.round);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);
  const [setupCompleted, setSetupCompleted] = useState<boolean>(initial.setupCompleted);
  const [wizardKey, setWizardKey] = useState<number>(0);

  const [drawCount, setDrawCount] = useState<number>(1);
  const [currentWinners, setCurrentWinners] = useState<WinnerRecord[]>([]);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [rollingText, setRollingText] = useState<string>('');
  const [revealKey, setRevealKey] = useState<number>(0);

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('participants');
  const [activePopover, setActivePopover] = useState<StagePopoverKind | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const remainingPrizes =
    settings.totalPrizeLimit !== null
      ? Math.max(0, settings.totalPrizeLimit - winners.length)
      : null;

  const specialWinnersUsed = useMemo(
    () => winners.filter((w) => w.isSpecialSlot).length,
    [winners],
  );
  const specialQuotaRemaining = Math.max(0, settings.specialQuota - specialWinnersUsed);

  const clearActiveTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearActiveTimers();
  }, [clearActiveTimers]);

  useEffect(() => {
    savePersistedState({
      participants,
      specialParticipantIds,
      winners,
      round,
      settings,
      setupCompleted,
    });
  }, [participants, specialParticipantIds, winners, round, settings, setupCompleted]);

  useEffect(() => {
    const effectiveMax =
      remainingPrizes !== null ? Math.min(participants.length, remainingPrizes) : participants.length;
    if (effectiveMax > 0 && drawCount > effectiveMax) {
      setDrawCount(effectiveMax);
    }
  }, [participants.length, remainingPrizes, drawCount]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in some embedded contexts
    }
  }, []);

  const handleDraw = useCallback(() => {
    const effectiveMax =
      remainingPrizes !== null ? Math.min(participants.length, remainingPrizes) : participants.length;
    if (isDrawing || effectiveMax <= 0) return;

    const requested = Math.max(1, Math.min(drawCount, effectiveMax));
    const { winners: pickedItems, remaining } = drawWinnersWithSpecialQuota({
      participants,
      requestedCount: requested,
      removeWinners: settings.autoRemoveWinner,
      specialParticipantIds,
      specialQuotaRemaining,
      remainingPrizes,
    });

    if (pickedItems.length === 0) return;

    clearActiveTimers();
    setIsDrawing(true);

    const totalSteps = 14;
    const stepDelayMs = 95;

    for (let step = 0; step < totalSteps; step++) {
      const timerId = window.setTimeout(() => {
        const sample = participants[Math.floor(Math.random() * participants.length)];
        setRollingText(sample?.name ?? '...');
        if (settings.soundEnabled) {
          playDispenserTick(step / totalSteps);
        }
      }, step * stepDelayMs);
      timersRef.current.push(timerId);
    }

    const revealTimer = window.setTimeout(() => {
      const nowIso = new Date().toISOString();
      const newRecords: WinnerRecord[] = pickedItems.map((item, idx) => ({
        id: `win_${Date.now()}_${idx}_${item.participant.id}`,
        participant: item.participant,
        round,
        drawnAt: nowIso,
        isSpecialSlot: item.isSpecialSlot,
      }));

      setParticipants(remaining);
      setCurrentWinners(newRecords);
      setWinners((prev) => [...newRecords, ...prev]);
      setRound((prev) => prev + 1);
      setIsDrawing(false);
      setRollingText('');
      setRevealKey((prev) => prev + 1);

      if (settings.soundEnabled) {
        playWinFanfare();
      }
    }, totalSteps * stepDelayMs + 110);

    timersRef.current.push(revealTimer);
  }, [
    isDrawing,
    participants,
    drawCount,
    remainingPrizes,
    settings.autoRemoveWinner,
    settings.soundEnabled,
    specialParticipantIds,
    specialQuotaRemaining,
    round,
    clearActiveTimers,
  ]);

  // Keyboard shortcuts: Space/Enter to draw, F for Fullscreen, Escape to close popups
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePopover(null);
        return;
      }
      if (drawerOpen || activePopover !== null || !setupCompleted) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isInput) return;

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleDraw();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, activePopover, setupCompleted, handleDraw, toggleFullscreen]);

  const handleRestoreWinners = (winnerIds: string[]) => {
    if (winnerIds.length === 0) return;
    const idSet = new Set(winnerIds);
    const targets = winners.filter((w) => idSet.has(w.id));
    if (targets.length === 0) return;

    setWinners((prev) => prev.filter((w) => !idSet.has(w.id)));
    setCurrentWinners((prev) => prev.filter((w) => !idSet.has(w.id)));
    setParticipants((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const restored: Participant[] = [];
      for (const t of targets) {
        if (!existingIds.has(t.participant.id)) {
          existingIds.add(t.participant.id);
          restored.push(t.participant);
        }
      }
      return [...restored, ...prev];
    });
  };

  const handleRemoveMultipleParticipants = (ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setParticipants((prev) => prev.filter((p) => !idSet.has(p.id)));
    setSpecialParticipantIds((prev) => prev.filter((id) => !idSet.has(id)));
  };

  const handleRestartDraw = () => {
    clearActiveTimers();
    setIsDrawing(false);
    setRollingText('');
    setParticipants((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const restored: Participant[] = [];
      for (const w of winners) {
        if (!existingIds.has(w.participant.id)) {
          existingIds.add(w.participant.id);
          restored.push(w.participant);
        }
      }
      return [...restored, ...prev];
    });
    setWinners([]);
    setCurrentWinners([]);
    setRound(1);
    setDrawCount(1);
  };

  const handleResetAllAndWizard = () => {
    clearActiveTimers();
    setIsDrawing(false);
    setRollingText('');
    setParticipants([]);
    setSpecialParticipantIds([]);
    setWinners([]);
    setCurrentWinners([]);
    setRound(1);
    setDrawCount(1);
    setSettings(DEFAULT_SETTINGS);
    setDrawerOpen(false);
    setSetupCompleted(false);
    setWizardKey((prev) => prev + 1);
  };

  const resolvedTheme = resolveTheme(settings);

  return (
    <div
      style={{ background: resolvedTheme.background }}
      className={`relative flex min-h-screen flex-col overflow-hidden transition-colors duration-500 ${
        resolvedTheme.isLight ? 'text-[#093624]' : 'text-amber-50'
      }`}
    >
      {/* Optional Custom Background Image Layer */}
      {settings.backgroundImageDataUrl && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 bg-center bg-no-repeat transition-all duration-300"
            style={{
              backgroundImage: `url(${settings.backgroundImageDataUrl})`,
              backgroundSize: settings.backgroundSize,
              opacity: settings.backgroundOpacity / 100,
              filter:
                settings.backgroundBlur > 0 ? `blur(${settings.backgroundBlur}px)` : undefined,
              transform: settings.backgroundBlur > 0 ? 'scale(1.04)' : undefined,
            }}
          />
          {settings.backgroundOverlayOpacity > 0 && (
            <div
              className={`absolute inset-0 ${resolvedTheme.isLight ? 'bg-white' : 'bg-black'}`}
              style={{ opacity: settings.backgroundOverlayOpacity / 100 }}
            />
          )}
        </div>
      )}

      {/* Ambient Festive Glow / Snow */}
      {!resolvedTheme.isLight && settings.snowEnabled && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="snowflake absolute -top-4 rounded-full bg-white/80"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                opacity: flake.opacity,
              }}
            />
          ))}
        </div>
      )}

      <StageHeader
        settings={settings}
        participants={participants}
        winners={winners}
        remainingPrizes={remainingPrizes}
        isFullscreen={isFullscreen}
        activePopover={activePopover}
        onChangePopover={setActivePopover}
        onToggleFullscreen={() => void toggleFullscreen()}
        onToggleSound={() => setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        onOpenDrawer={(tab = 'participants') => {
          setActivePopover(null);
          setDrawerTab(tab);
          setDrawerOpen(true);
        }}
        onReplaceParticipants={(items) => {
          setParticipants(items);
          setSpecialParticipantIds([]);
          setCurrentWinners([]);
        }}
        onAppendParticipants={(items) => setParticipants((prev) => [...prev, ...items])}
        onRemoveMultipleParticipants={handleRemoveMultipleParticipants}
        onShuffleParticipants={() => setParticipants((prev) => shuffleParticipants(prev))}
        onSortParticipants={() =>
          setParticipants((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name, 'id')))
        }
        onClearParticipants={() => {
          setParticipants([]);
          setSpecialParticipantIds([]);
        }}
        onRestoreMultipleWinners={handleRestoreWinners}
        onRemoveMultipleWinners={(winnerIds) => {
          const idSet = new Set(winnerIds);
          setWinners((prev) => prev.filter((w) => !idSet.has(w.id)));
          setCurrentWinners((prev) => prev.filter((w) => !idSet.has(w.id)));
        }}
        onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
      />

      <DrawStage
        currentWinners={currentWinners}
        isDrawing={isDrawing}
        rollingText={rollingText}
        isLightTheme={resolvedTheme.isLight}
        participantCount={participants.length}
        revealKey={revealKey}
        onReturnWinner={(winnerId) => handleRestoreWinners([winnerId])}
      />

      <DrawControls
        drawCount={drawCount}
        onChangeDrawCount={setDrawCount}
        maxCount={participants.length}
        remainingPrizes={remainingPrizes}
        totalPrizeLimit={settings.totalPrizeLimit}
        isDrawing={isDrawing}
        onDraw={handleDraw}
        isLightTheme={resolvedTheme.isLight}
        isClassicTheme={resolvedTheme.isClassic}
      />

      <OperatorDrawer
        isOpen={drawerOpen}
        activeTab={drawerTab}
        onChangeTab={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        participants={participants}
        specialParticipantIds={specialParticipantIds}
        winners={winners}
        settings={settings}
        specialWinnersUsed={specialWinnersUsed}
        onReplaceParticipants={(items) => {
          setParticipants(items);
          setSpecialParticipantIds([]);
          setCurrentWinners([]);
        }}
        onAppendParticipants={(items) => setParticipants((prev) => [...prev, ...items])}
        onRemoveParticipant={(id) => handleRemoveMultipleParticipants([id])}
        onRemoveMultipleParticipants={handleRemoveMultipleParticipants}
        onShuffleParticipants={() => setParticipants((prev) => shuffleParticipants(prev))}
        onSortParticipants={() =>
          setParticipants((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name, 'id')))
        }
        onClearParticipants={() => {
          setParticipants([]);
          setSpecialParticipantIds([]);
        }}
        onToggleSpecialParticipant={(id) =>
          setSpecialParticipantIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
          )
        }
        onAddToSpecialList={(ids) =>
          setSpecialParticipantIds((prev) => Array.from(new Set([...prev, ...ids])))
        }
        onRemoveFromSpecialList={(ids) => {
          const removeSet = new Set(ids);
          setSpecialParticipantIds((prev) => prev.filter((id) => !removeSet.has(id)));
        }}
        onAddNewSpecialParticipant={(participant) => {
          setParticipants((prev) => [participant, ...prev]);
          setSpecialParticipantIds((prev) => [participant.id, ...prev]);
        }}
        onRestoreWinner={(winnerId) => handleRestoreWinners([winnerId])}
        onRestoreMultipleWinners={handleRestoreWinners}
        onRemoveMultipleWinners={(winnerIds) => {
          const idSet = new Set(winnerIds);
          setWinners((prev) => prev.filter((w) => !idSet.has(w.id)));
          setCurrentWinners((prev) => prev.filter((w) => !idSet.has(w.id)));
        }}
        onClearWinners={() => {
          setWinners([]);
          setCurrentWinners([]);
        }}
        onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        onImportSettings={(nextSettings) => setSettings(nextSettings)}
        onRestartDraw={handleRestartDraw}
        onResetAllAndWizard={handleResetAllAndWizard}
      />

      <SetupWizard
        key={wizardKey}
        isOpen={!setupCompleted}
        initialSettings={settings}
        onComplete={(nextSettings, nextParticipants) => {
          setSettings(nextSettings);
          setParticipants(nextParticipants);
          setSpecialParticipantIds([]);
          setWinners([]);
          setCurrentWinners([]);
          setRound(1);
          setDrawCount(1);
          setSetupCompleted(true);
        }}
      />
    </div>
  );
}

export default App;
