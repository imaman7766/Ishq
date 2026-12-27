'use client';

import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Gift,
  Heart,
  Mail,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CurrencyCode,
  GiftTemplate,
  MusicPresetId,
  WishConfig,
  WishPhoto,
  formatPrice,
} from '../data/templates';
import { musicBox } from '../utils/audio';

interface LivePreviewModalProps {
  template: GiftTemplate | null;
  currency: CurrencyCode;
  overrideConfig?: WishConfig;
  overridePhotos?: WishPhoto[];
  overrideMusic?: MusicPresetId;
  slugLabel?: string;
  onClose: () => void;
  onUseTemplate?: (template: GiftTemplate) => void;
}

const STAGE_LABELS = ['Welcome', 'Balloons', 'Cake', 'Reasons', 'Letter', 'Gift'] as const;
const NO_HINTS = ['Nice try!', 'Are you sure?', 'Just click Yes'];

export function LivePreviewModal({
  template,
  currency,
  overrideConfig,
  overridePhotos,
  overrideMusic,
  slugLabel,
  onClose,
  onUseTemplate,
}: LivePreviewModalProps) {
  const [stage, setStage] = useState(0);
  const [noClicks, setNoClicks] = useState(0);
  const [noShift, setNoShift] = useState({ x: 0, y: 0 });
  const [popped, setPopped] = useState<number[]>([]);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [reasonTab, setReasonTab] = useState(0);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [previewMode, setPreviewMode] = useState<'live' | 'stages'>('live');

  const resetAll = () => {
    setStage(0);
    setNoClicks(0);
    setNoShift({ x: 0, y: 0 });
    setPopped([]);
    setCandlesBlown(false);
    setReasonTab(0);
    setEnvelopeOpen(false);
    setGiftOpen(false);
    setPhotoIdx(0);
  };

  useEffect(() => {
    resetAll();
    setMusicOn(false);
    musicBox.stop();
    setPreviewMode(template?.livePreviewUrl && !overrideConfig ? 'live' : 'stages');
  }, [template?.id, template?.livePreviewUrl, overrideConfig, slugLabel]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (template) document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      musicBox.stop();
    };
  }, [template, onClose]);

  if (!template) return null;

  const cfg = overrideConfig ?? template.defaultConfig;
  const photos = overridePhotos ?? template.defaultPhotos;
  const musicPreset = overrideMusic ?? template.defaultMusicTrack;
  const currentReason = cfg.reasons[reasonTab] ?? cfg.reasons[0];
  const currentPhoto = photos.length > 0 ? photos[photoIdx % photos.length] : null;
  const allPopped = popped.length >= 4;

  const handleNoDodge = () => {
    setNoClicks((c) => c + 1);
    setNoShift({
      x: (noClicks % 2 === 0 ? 1 : -1) * (36 + (noClicks % 3) * 14),
      y: noClicks % 3 === 0 ? -18 : 16,
    });
  };

  const toggleMusic = () => {
    if (musicOn) {
      musicBox.stop();
      setMusicOn(false);
    } else {
      musicBox.start(musicPreset === 'none' ? 'music-box' : musicPreset);
      setMusicOn(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview of ${template.title}`}
      onClick={onClose}
    >
      <div
        className="relative flex h-[100dvh] w-full max-w-4xl flex-col overflow-hidden bg-[var(--color-canvas)] shadow-2xl md:grid md:h-auto md:max-h-[90vh] md:grid-cols-12 md:rounded-xl md:border md:border-[var(--color-line)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--color-line)] bg-[var(--color-paper)] px-4 py-3 md:hidden">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-medium leading-tight text-[var(--color-ink)]">
              {template.title}
            </p>
            <p className="truncate text-[11px] text-[var(--color-muted)]">{template.category}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {template.livePreviewUrl && (
              <a
                href={template.livePreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live preview"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-canvas)] text-[var(--color-ink)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close live preview"
          className="absolute right-4 top-4 z-10 hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-surface)] md:inline-flex cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex-1 overflow-y-auto overscroll-contain md:contents">
          <div className="flex items-center justify-center bg-[var(--color-surface)] p-0 md:col-span-6 md:p-7">
            <div className="w-full md:max-w-[324px] md:rounded-[34px] md:border-[8px] md:border-[#1A1618] md:bg-[#1A1618] md:p-1 md:shadow-xl">
              <div
                className={`relative flex w-full flex-col overflow-hidden transition-colors duration-200 md:h-[540px] md:rounded-[26px] ${
                  template.livePreviewUrl && !overrideConfig && previewMode === 'live'
                    ? 'h-[72dvh] p-0 md:p-3'
                    : 'h-[70dvh] min-h-[470px] p-4 md:p-5'
                }`}
                style={{
                  backgroundColor: template.theme.canvas,
                  color: template.theme.ink,
                }}
              >
                <div
                  className={`flex items-center justify-between gap-2 text-[11px] ${
                    template.livePreviewUrl && !overrideConfig && previewMode === 'live'
                      ? 'hidden px-3 pt-2.5 md:flex md:px-1 md:pt-0'
                      : ''
                  }`}
                  style={{ color: template.theme.muted }}
                >
                  <span className="font-mono truncate max-w-[150px]">
                    {template.livePreviewUrl && previewMode === 'live'
                      ? 'birthday-rho-seven-74'
                      : slugLabel
                        ? `ishq/${slugLabel}`
                        : `ishq/${template.slug.slice(0, 12)}`}
                  </span>
                  {template.livePreviewUrl && previewMode === 'live' ? (
                    <a
                      href={template.livePreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium shrink-0"
                      style={{ backgroundColor: template.theme.surface, color: template.theme.ink }}
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Open</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={toggleMusic}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer shrink-0"
                      style={{ backgroundColor: template.theme.surface, color: template.theme.ink }}
                    >
                      {musicOn ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                      <span>{musicOn ? 'Playing' : 'Chime'}</span>
                    </button>
                  )}
                </div>

                {template.livePreviewUrl && !overrideConfig && (
                  <div
                    className={`grid grid-cols-2 gap-1 p-1 ${
                      previewMode === 'live'
                        ? 'border-b md:mt-2.5 md:rounded-lg md:border-b-0'
                        : 'mt-3 rounded-lg'
                    }`}
                    style={{
                      backgroundColor: template.theme.surface,
                      borderColor: template.theme.border,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewMode('live')}
                      className="rounded py-1.5 text-[11px] font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: previewMode === 'live' ? template.theme.accent : 'transparent',
                        color: previewMode === 'live' ? template.theme.accentText : template.theme.muted,
                      }}
                    >
                      Live Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('stages')}
                      className="rounded py-1.5 text-[11px] font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: previewMode === 'stages' ? template.theme.accent : 'transparent',
                        color: previewMode === 'stages' ? template.theme.accentText : template.theme.muted,
                      }}
                    >
                      6-Stage Flow
                    </button>
                  </div>
                )}

                {template.livePreviewUrl && !overrideConfig && previewMode === 'live' ? (
                  <div
                    className="flex flex-1 flex-col overflow-hidden md:mt-2.5 md:rounded-xl md:border"
                    style={{ borderColor: template.theme.border }}
                  >
                    <iframe
                      src={template.livePreviewUrl}
                      title={`${template.title} live preview`}
                      className="h-full w-full flex-1 border-0 bg-white"
                      allow="autoplay; fullscreen"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <>
                    <div
                      className="mt-3 grid grid-cols-6 gap-1 rounded-lg p-1"
                      style={{ backgroundColor: template.theme.surface }}
                    >
                      {STAGE_LABELS.map((label, idx) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setStage(idx)}
                          title={label}
                          className="rounded py-1 text-[10px] font-medium transition-colors cursor-pointer"
                          style={{
                            backgroundColor: stage === idx ? template.theme.accent : 'transparent',
                            color: stage === idx ? template.theme.accentText : template.theme.muted,
                          }}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-1 flex-col justify-center overflow-y-auto">
                      {stage === 0 && (
                        <div className="flex flex-col items-center text-center">
                          <p className="text-xs" style={{ color: template.theme.muted }}>
                            Made for {cfg.partnerName}
                          </p>
                          <h4 className="font-display mt-2 text-2xl font-medium leading-tight text-balance">
                            {cfg.welcomeTitle}
                          </h4>
                          <p className="mt-2.5 text-xs leading-relaxed" style={{ color: template.theme.muted }}>
                            {cfg.senderName} put together a small 6-stage surprise. Ready to open it?
                          </p>
                          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
                            <button
                              type="button"
                              onClick={() => setStage(1)}
                              className="rounded-md px-5 py-2.5 text-xs font-medium cursor-pointer"
                              style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                            >
                              Yes, Open It
                            </button>
                            <button
                              type="button"
                              onClick={handleNoDodge}
                              style={{
                                transform: `translate(${noShift.x}px, ${noShift.y}px)`,
                                borderColor: template.theme.border,
                                color: template.theme.muted,
                              }}
                              className="rounded-md border px-4 py-2.5 text-xs font-medium transition-transform duration-200 cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                          {noClicks > 0 && (
                            <p className="mt-4 text-xs font-medium" style={{ color: template.theme.accent }}>
                              {NO_HINTS[(noClicks - 1) % NO_HINTS.length]}
                            </p>
                          )}
                        </div>
                      )}

                      {stage === 1 && (
                        <div className="flex flex-col items-center text-center">
                          <p className="text-xs" style={{ color: template.theme.muted }}>
                            Stage 2 · Tap all 4 balloons
                          </p>
                          <h4 className="font-display mt-1.5 text-xl font-medium">
                            Pop to reveal a note
                          </h4>
                          <div className="mt-6 grid w-full grid-cols-2 gap-3">
                            {cfg.balloonWords.map((word, idx) => {
                              const isPopped = popped.includes(idx);
                              return (
                                <button
                                  key={`${word}-${idx}`}
                                  type="button"
                                  onClick={() =>
                                    setPopped((prev) => (prev.includes(idx) ? prev : [...prev, idx]))
                                  }
                                  className="flex h-24 flex-col items-center justify-center rounded-xl border transition-all duration-200 cursor-pointer"
                                  style={{
                                    backgroundColor: isPopped
                                      ? template.theme.surface
                                      : template.theme.balloonColors[idx],
                                    borderColor: isPopped
                                      ? template.theme.border
                                      : template.theme.balloonColors[idx],
                                    color: isPopped ? template.theme.ink : '#FFFFFF',
                                  }}
                                >
                                  {isPopped ? (
                                    <span className="font-display text-lg font-medium">{word}</span>
                                  ) : (
                                    <span className="text-xs font-medium">Tap to pop</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          <p className="mt-4 tabular-nums text-xs" style={{ color: template.theme.muted }}>
                            {allPopped ? cfg.balloonWords.join(' ') : `${popped.length} of 4 revealed`}
                          </p>
                          {allPopped && (
                            <button
                              type="button"
                              onClick={() => setStage(2)}
                              className="mt-4 rounded-md px-5 py-2 text-xs font-medium cursor-pointer"
                              style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                            >
                              Next: Cake Wish
                            </button>
                          )}
                        </div>
                      )}

                      {stage === 2 && (
                        <div className="flex flex-col items-center text-center">
                          <p className="text-xs" style={{ color: template.theme.muted }}>
                            Stage 3 · Make a wish
                          </p>
                          <h4 className="font-display mt-1.5 text-xl font-medium">
                            {candlesBlown ? 'Wish sent into the air' : 'Blow out the candles'}
                          </h4>

                          <svg viewBox="0 0 180 140" className="mt-5 h-32 w-40" aria-hidden="true">
                            {[60, 90, 120].map((cx) => (
                              <g key={cx}>
                                <rect x={cx - 4} y={36} width="8" height="28" rx="2" fill={template.theme.surface} stroke={template.theme.border} />
                                {!candlesBlown && (
                                  <ellipse cx={cx} cy={27} rx="5" ry="9" fill="#E89D3C" />
                                )}
                              </g>
                            ))}
                            <rect x="34" y="64" width="112" height="52" rx="10" fill={template.theme.envelope} stroke={template.theme.border} />
                            <path
                              d="M34 80 Q52 94 70 80 T106 80 T146 80"
                              fill="none"
                              stroke={template.theme.accent}
                              strokeWidth="4"
                              strokeLinecap="round"
                            />
                            <rect x="22" y="114" width="136" height="8" rx="4" fill={template.theme.border} />
                          </svg>

                          <button
                            type="button"
                            onClick={() => setCandlesBlown((prev) => !prev)}
                            className="mt-4 rounded-md px-5 py-2.5 text-xs font-medium cursor-pointer"
                            style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                          >
                            {candlesBlown ? 'Relight Candles' : 'Blow Out Candles'}
                          </button>

                          {candlesBlown && (
                            <button
                              type="button"
                              onClick={() => setStage(3)}
                              className="mt-3 text-xs font-medium underline underline-offset-4 cursor-pointer"
                              style={{ color: template.theme.accent }}
                            >
                              Continue to 4 Reasons
                            </button>
                          )}
                        </div>
                      )}

                      {stage === 3 && currentReason && (
                        <div className="flex flex-col">
                          <p className="text-center text-xs" style={{ color: template.theme.muted }}>
                            Stage 4 · Four little reasons
                          </p>
                          <div className="mt-4 grid grid-cols-2 gap-1.5">
                            {cfg.reasons.map((r, idx) => (
                              <button
                                key={`${r.tab}-${idx}`}
                                type="button"
                                onClick={() => setReasonTab(idx)}
                                className="rounded-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer"
                                style={{
                                  backgroundColor:
                                    reasonTab === idx ? template.theme.accent : template.theme.surface,
                                  borderColor:
                                    reasonTab === idx ? template.theme.accent : template.theme.border,
                                  color: reasonTab === idx ? template.theme.accentText : template.theme.ink,
                                }}
                              >
                                {r.tab}
                              </button>
                            ))}
                          </div>
                          <div
                            className="mt-4 rounded-xl border p-5"
                            style={{ backgroundColor: template.theme.surface, borderColor: template.theme.border }}
                          >
                            <p className="font-display text-lg font-medium">{currentReason.title}</p>
                            <p className="mt-2 text-sm leading-relaxed" style={{ color: template.theme.muted }}>
                              {currentReason.text}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStage(4)}
                            className="mt-5 self-center rounded-md px-5 py-2 text-xs font-medium cursor-pointer"
                            style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                          >
                            Open the Letter
                          </button>
                        </div>
                      )}

                      {stage === 4 && (
                        <div className="flex flex-col justify-center">
                          <div
                            className="rounded-xl border p-4"
                            style={{
                              backgroundColor: envelopeOpen ? template.theme.surface : template.theme.envelope,
                              borderColor: template.theme.border,
                            }}
                          >
                            {!envelopeOpen ? (
                              <div className="flex flex-col items-center py-9 text-center">
                                <Mail className="h-7 w-7" style={{ color: template.theme.accent }} />
                                <p className="font-display mt-3 text-lg font-medium">
                                  For {cfg.partnerName}
                                </p>
                                <p className="mt-1 text-xs" style={{ color: template.theme.muted }}>
                                  Sealed note from {cfg.senderName}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setEnvelopeOpen(true)}
                                  className="mt-5 rounded-md px-4 py-2 text-xs font-medium cursor-pointer"
                                  style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                                >
                                  Break Wax Seal
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <p className="text-xs font-medium" style={{ color: template.theme.muted }}>
                                  {cfg.letterSalutation}
                                </p>
                                {cfg.letterParagraphs.map((para, i) => (
                                  <p key={i} className="font-display text-sm leading-relaxed">
                                    {para}
                                  </p>
                                ))}
                                <p className="pt-1 text-right text-xs font-medium" style={{ color: template.theme.muted }}>
                                  {cfg.letterSignature}
                                </p>
                              </div>
                            )}
                          </div>
                          {envelopeOpen && (
                            <button
                              type="button"
                              onClick={() => setStage(5)}
                              className="mt-4 self-center rounded-md px-5 py-2 text-xs font-medium cursor-pointer"
                              style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                            >
                              Reveal Final Gift
                            </button>
                          )}
                        </div>
                      )}

                      {stage === 5 && (
                        <div className="flex flex-col items-center text-center">
                          {!giftOpen ? (
                            <div className="py-6">
                              <div
                                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl"
                                style={{ backgroundColor: template.theme.surface, color: template.theme.accent }}
                              >
                                <Gift className="h-7 w-7" />
                              </div>
                              <p className="font-display mt-4 text-xl font-medium">One last surprise</p>
                              <p className="mt-1.5 text-xs" style={{ color: template.theme.muted }}>
                                Tap below to unwrap your photos & final note
                              </p>
                              <button
                                type="button"
                                onClick={() => setGiftOpen(true)}
                                className="mt-5 rounded-md px-5 py-2.5 text-xs font-medium cursor-pointer"
                                style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                              >
                                Open Gift Box
                              </button>
                            </div>
                          ) : (
                            <div className="w-full space-y-3">
                              {currentPhoto && (
                                <div className="overflow-hidden rounded-lg border" style={{ borderColor: template.theme.border }}>
                                  <div className="relative aspect-[4/3] w-full bg-black/10">
                                    <img
                                      src={currentPhoto.url}
                                      alt={currentPhoto.caption || 'Wish memory photo'}
                                      referrerPolicy="no-referrer"
                                      className="h-full w-full object-cover"
                                    />
                                    {photos.length > 1 && (
                                      <>
                                        <button
                                          type="button"
                                          aria-label="Previous photo"
                                          onClick={() => setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
                                          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white cursor-pointer"
                                        >
                                          <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        <button
                                          type="button"
                                          aria-label="Next photo"
                                          onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white cursor-pointer"
                                        >
                                          <ChevronRight className="h-4 w-4" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                  {currentPhoto.caption && (
                                    <p className="px-3 py-2 text-xs" style={{ color: template.theme.muted, backgroundColor: template.theme.surface }}>
                                      {currentPhoto.caption}
                                    </p>
                                  )}
                                </div>
                              )}

                              <div className="flex items-center justify-center gap-1.5">
                                <Heart className="h-4 w-4" style={{ color: template.theme.accent }} />
                                <h4 className="font-display text-lg font-medium leading-tight">
                                  {cfg.finalHeading}
                                </h4>
                              </div>
                              {cfg.finalMessage && (
                                <p className="text-xs leading-relaxed" style={{ color: template.theme.muted }}>
                                  {cfg.finalMessage}
                                </p>
                              )}
                              <button
                                type="button"
                                onClick={resetAll}
                                className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4 cursor-pointer"
                                style={{ color: template.theme.accent }}
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Replay Surprise
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div
                      className="mt-4 flex items-center justify-between border-t pt-3 text-[11px]"
                      style={{ borderColor: template.theme.border, color: template.theme.muted }}
                    >
                      <span className="tabular-nums">
                        Stage {stage + 1} / 6 · {STAGE_LABELS[stage]}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStage((s) => (s + 1) % 6)}
                        className="font-medium cursor-pointer"
                        style={{ color: template.theme.accent }}
                      >
                        Next stage
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between border-t border-[var(--color-line)] p-5 pb-8 md:col-span-6 md:max-h-[90vh] md:overflow-y-auto md:border-t-0 md:p-8">
            <div>
              <p className="text-xs font-medium text-[var(--color-muted)]">
                {template.category} · {template.stagesCount} interactive stages
              </p>
              <h3 className="font-display mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)]">
                {template.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                {template.summary}
              </p>

              <div className="mt-6 border-t border-[var(--color-line)] pt-5">
                <p className="text-xs font-semibold text-[var(--color-ink)]">What recipients experience</p>
                <ul className="mt-3 space-y-2 text-sm text-[var(--color-muted)]">
                  {template.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 border-t border-[var(--color-line)] pt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[var(--color-muted)]">Template tier</span>
                <span className="tabular-nums text-2xl font-semibold text-[var(--color-ink)]">
                  {formatPrice(template.priceUSD, currency)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                Click any stage number (1–6) inside the phone to jump directly between screens.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                {template.status === 'live' && onUseTemplate && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onUseTemplate(template);
                    }}
                    className="flex-1 whitespace-nowrap rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] cursor-pointer"
                  >
                    Use This Template
                  </button>
                )}
                {template.livePreviewUrl && (
                  <a
                    href={template.livePreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Live Site
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="whitespace-nowrap rounded-md border border-[var(--color-line)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface)] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}