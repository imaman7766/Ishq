'use client';

import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playChime, startMusic, stopMusic } from './audio';
import { fireConfetti } from './confetti';
import { DEFAULT_SURPRISE } from './data';
import { RomanticBackdrop } from './RomanticBackdrop';
import { isSharedLinkActive, loadSavedSurprise, saveSurprise } from './share';
import { BalloonsStage } from './stages/BalloonsStage';
import { CakeCandleStage } from './stages/CakeCandleStage';
import { CakeChoiceStage } from './stages/CakeChoiceStage';
import { GreetingStage } from './stages/GreetingStage';
import { LetterFinaleStage } from './stages/LetterFinaleStage';
import { LightsStage } from './stages/LightsStage';
import { PhotoStackStage } from './stages/PhotoStackStage';
import { SecretCodeStage } from './stages/SecretCodeStage';
import { CakeFlavorId, SurpriseConfig } from './types';
import './velvet.css';

const TOTAL_STEPS = 7;

interface VelvetBirthdayTemplateProps {
  initialConfig?: SurpriseConfig;
  isDemo?: boolean;
}
export function VelvetBirthdayTemplate({ initialConfig, isDemo = false }: VelvetBirthdayTemplateProps) {

  const [config, setConfig] = useState<SurpriseConfig>(initialConfig ?? DEFAULT_SURPRISE);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    !(initialConfig ?? DEFAULT_SURPRISE).lockEnabled
  );
  const [step, setStep] = useState(0);
  const [lightsOn, setLightsOn] = useState(false);
  const [selectedCake, setSelectedCake] = useState<CakeFlavorId>(
    (initialConfig ?? DEFAULT_SURPRISE).defaultCake
  );
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [hydrated, setHydrated] = useState(Boolean(initialConfig));
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (initialConfig) return;
    const loaded = loadSavedSurprise(DEFAULT_SURPRISE);
    setConfig(loaded);
    setSelectedCake(loaded.defaultCake);
    setIsUnlocked(!loaded.lockEnabled);
    setHydrated(true);
  }, [initialConfig]);

  useEffect(() => {
    if (!hydrated || initialConfig || isSharedLinkActive()) return;
    saveSurprise(config);
  }, [config, hydrated, initialConfig]);

  useEffect(() => {
    return () => {
      stopMusic();
    };
  }, []);

  const celebrate = useCallback((ox = 0.5, oy = 0.45, count = 64) => {
    fireConfetti(confettiRef.current, ox, oy, count);
  }, []);

  const toggleMusic = () => {
    if (musicPlaying) {
      stopMusic();
      setMusicPlaying(false);
    } else {
      startMusic();
      setMusicPlaying(true);
    }
  };

  const handleUnlock = () => {
    setIsUnlocked(true);
    setStep(0);
    celebrate(0.5, 0.4, 58);
    startMusic();
    setMusicPlaying(true);
  };

  const handleStart = () => {
    if (!musicPlaying) {
      startMusic();
      setMusicPlaying(true);
    }
    playChime();
    celebrate(0.5, 0.45, 42);
    setStep(1);
  };

  const handleTurnOnLights = () => {
    setLightsOn(true);
    playChime();
    celebrate(0.5, 0.25, 78);
    window.setTimeout(() => celebrate(0.2, 0.3, 40), 220);
    window.setTimeout(() => celebrate(0.8, 0.3, 40), 360);
  };

  const handleReplay = () => {
    setLightsOn(false);
    setStep(0);
    if (config.lockEnabled) {
      stopMusic();
      setMusicPlaying(false);
      setIsUnlocked(false);
    }
  };

  const handleSelectStepDot = (targetStep: number) => {
    if (targetStep >= 2 && !lightsOn) setLightsOn(true);
    setStep(targetStep);
  };

  const locked = config.lockEnabled && !isUnlocked;

  return (
    <div className="vb-root relative h-[100dvh] w-full overflow-hidden bg-[#110814] text-white">
      <RomanticBackdrop lightsOn={lightsOn} />

      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />

      <div className="fixed right-4 top-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={musicPlaying ? 'Mute music' : 'Play music'}
          aria-pressed={musicPlaying}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/85 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
        >
          {musicPlaying ? (
            <Volume2 className="h-4 w-4 text-[#ff9eb8]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay surprise"
          title="Replay"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/75 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <main className="relative z-10 h-full w-full">
        {locked ? (
         <SecretCodeStage config={config} isDemo={isDemo} onUnlock={handleUnlock} />
        ) : (
          <>
            {step === 0 && <GreetingStage config={config} onStart={handleStart} />}
            {step === 1 && (
              <LightsStage
                config={config}
                lightsOn={lightsOn}
                onTurnOnLights={handleTurnOnLights}
                onNext={() => setStep(2)}
              />
            )}
            {step === 2 && (
              <BalloonsStage
                config={config}
                onCelebrate={celebrate}
                onNext={() => setStep(3)}
              />
            )}
            {step === 3 && (
              <CakeChoiceStage
                selectedFlavor={selectedCake}
                onSelect={(flavor) => {
                  setSelectedCake(flavor);
                  setConfig((prev) => ({ ...prev, defaultCake: flavor }));
                }}
                onNext={() => setStep(4)}
              />
            )}
            {step === 4 && (
              <CakeCandleStage
                config={config}
                selectedFlavor={selectedCake}
                onCelebrate={celebrate}
                onNext={() => setStep(5)}
              />
            )}
            {step === 5 && <PhotoStackStage config={config} onNext={() => setStep(6)} />}
            {step === 6 && (
              <LetterFinaleStage
                config={config}
                onCelebrate={celebrate}
                onReplay={handleReplay}
              />
            )}
          </>
        )}
      </main>

      {!locked && (
        <nav
          aria-label="Surprise steps"
          className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/25 px-3.5 py-2 backdrop-blur-md border border-white/10"
        >
          {Array.from({ length: TOTAL_STEPS }, (_, i) => {
            const active = i === step;
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectStepDot(i)}
                aria-label={`Go to step ${i + 1}`}
                aria-current={active ? 'step' : undefined}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-6 bg-[#ff7aa2] shadow-[0_0_10px_rgba(255,122,162,0.85)]'
                    : i < step
                      ? 'w-2 bg-white/55 hover:bg-white/80'
                      : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
              />
            );
          })}
        </nav>
      )}
    </div>
  );
}