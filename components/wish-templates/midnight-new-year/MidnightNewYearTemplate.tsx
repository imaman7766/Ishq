'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  isMusicPlaying,
  setMusicMode,
  startMusic,
  stopMusic,
} from './audio';
import { fireConfetti } from './confetti';
import { createNewYearDefault } from './data';
import { NewYearBackdrop } from './NewYearBackdrop';
import { NewYearCountdownStage } from './NewYearCountdownStage';
import { NewYearLetterStage } from './NewYearLetterStage';
import { NewYearMemoriesStage } from './NewYearMemoriesStage';
import { NewYearReleaseStage } from './NewYearReleaseStage';
import { NewYearToastStage } from './NewYearToastStage';
import { NewYearConfig, NewYearPov } from './types';
import './newyear.css';

interface MidnightNewYearTemplateProps {
  initialConfig?: Partial<NewYearConfig>;
  isDemo?: boolean;
}

const TOTAL_STEPS = 5;

function mergeConfig(initial?: Partial<NewYearConfig>): NewYearConfig {
  const pov: NewYearPov = initial?.pov === 'partner' ? 'partner' : 'everyone';
  const base = createNewYearDefault(pov, initial?.year);
  return {
    ...base,
    ...initial,
    pov,
    letGoTags:
      initial?.letGoTags && initial.letGoTags.length > 0
        ? initial.letGoTags
        : base.letGoTags,
    moments:
      initial?.moments && initial.moments.length > 0
        ? initial.moments
        : base.moments,
    wordOptions:
      initial?.wordOptions && initial.wordOptions.length > 0
        ? initial.wordOptions
        : base.wordOptions,
  };
}

export function MidnightNewYearTemplate({
  initialConfig,
  isDemo = false,
}: MidnightNewYearTemplateProps) {
  const [config, setConfig] = useState<NewYearConfig>(() =>
    mergeConfig(initialConfig)
  );
  const [step, setStep] = useState(0);
  const [countdownUnlocked, setCountdownUnlocked] = useState(isDemo);
  const [previewRequested, setPreviewRequested] = useState(false);
  const [finale, setFinale] = useState(isDemo);
  const [muted, setMuted] = useState(true);
  const [wordOfYear, setWordOfYear] = useState(
    config.wordOptions[0] || 'Peace'
  );
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setMusicMode('newyear');
    return () => {
      stopMusic();
    };
  }, []);

  const safeWord = config.wordOptions.includes(wordOfYear)
    ? wordOfYear
    : config.wordOptions[0] || 'Peace';

  const celebrate = useCallback((ox = 0.5, oy = 0.45, count = 64) => {
    fireConfetti(confettiRef.current, ox, oy, count, 'newyear');
  }, []);

  const ensureMusic = useCallback(() => {
    if (!isMusicPlaying()) {
      startMusic('newyear');
      setMuted(false);
    }
  }, []);

  const toggleMusic = () => {
    if (isMusicPlaying()) {
      stopMusic();
      setMuted(true);
    } else {
      startMusic('newyear');
      setMuted(false);
    }
  };

  const handleChangePov = (nextPov: NewYearPov) => {
    if (!isDemo) return;
    const nextConfig = createNewYearDefault(nextPov, config.year);
    setConfig(nextConfig);
    setWordOfYear(nextConfig.wordOptions[0] || 'Peace');
  };

  const handleReplay = () => {
    setFinale(false);
    setCountdownUnlocked(false);
    setStep(0);
  };

  const handlePreviewMidnight = () => {
    if (!isDemo) return;
    setFinale(false);
    setCountdownUnlocked(false);
    setStep(0);
    setPreviewRequested(true);
  };

  return (
    <div
      className={`theme-newyear relative h-screen w-screen overflow-hidden bg-[#070605] text-[#f8f2e4] ${
        isDemo ? '' : 'ny-hide-pov'
      }`}
    >
      <NewYearBackdrop finale={finale} />

      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />

      {/* Demo-only Watch Countdown button (hidden on paid customer wish links) */}
      {isDemo && (
        <button
          type="button"
          onClick={handlePreviewMidnight}
          className="fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-[#f2ce7e]/35 bg-[#0c0907]/75 px-3.5 py-2 text-xs font-medium text-[#fce7b2] backdrop-blur-md transition hover:bg-[#1a140d] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Watch Countdown
        </button>
      )}

      {/* Music toggle */}
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={muted ? 'Unmute ambient music' : 'Mute ambient music'}
        className="fixed top-4 right-4 z-50 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f2ce7e]/30 bg-[#0c0907]/70 text-[#fce7b2] backdrop-blur-md transition hover:bg-[#1a140d] cursor-pointer"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      <main className="relative z-10 h-full w-full">
        {step === 0 && (
          <NewYearCountdownStage
            config={config}
            pov={config.pov}
            previewRequested={previewRequested}
            onPreviewConsumed={() => setPreviewRequested(false)}
            isUnlocked={countdownUnlocked}
            onUnlock={() => setCountdownUnlocked(true)}
            onChangePov={handleChangePov}
            onStartMusic={ensureMusic}
            onCelebrate={celebrate}
            onFinaleChange={setFinale}
            onNext={() => setStep(1)}
          />
        )}
        {step === 1 && (
          <NewYearReleaseStage
            config={config}
            onCelebrate={celebrate}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <NewYearMemoriesStage
            config={config}
            onNext={() => setStep(3)}
          />
        )}
        {step === 3 && (
          <NewYearToastStage
            config={config}
            wordOfYear={safeWord}
            onSelectWord={setWordOfYear}
            onCelebrate={celebrate}
            onNext={() => setStep(4)}
          />
        )}
        {step === 4 && (
          <NewYearLetterStage
            config={config}
            wordOfYear={safeWord}
            onCelebrate={celebrate}
            onReplay={handleReplay}
          />
        )}
      </main>

      {/* Progress dots hidden until midnight countdown unlocks */}
      {countdownUnlocked && (
        <nav
          aria-label="New Year steps"
          className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#f2ce7e]/25 bg-[#0c0907]/65 px-3.5 py-2 backdrop-blur-md"
        >
          {Array.from({ length: TOTAL_STEPS }, (_, i) => {
            const active = i === step;
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (i > 0) setFinale(true);
                  setStep(i);
                }}
                aria-label={`Go to step ${i + 1}`}
                aria-current={active ? 'step' : undefined}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-6 bg-[#fce7b2] shadow-[0_0_12px_rgba(252,231,178,0.85)]'
                    : i < step
                    ? 'w-2 bg-[#e5a948]/55 hover:bg-[#fce7b2]'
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
