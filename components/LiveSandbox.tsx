'use client';

import { Heart, Mail, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GIFT_TEMPLATES, GiftTemplate } from '../data/templates';
import { musicBox } from '../utils/audio';

interface LiveSandboxProps {
  onUseTemplate: (template: GiftTemplate) => void;
}

const SANDBOX_IDS = [
  'signature-birthday-wish',
  'rosewood-anniversary',
  'midnight-confession',
  'crescent-lantern-eid',
];

export function LiveSandbox({ onUseTemplate }: LiveSandboxProps) {
  const sandboxTemplates = GIFT_TEMPLATES.filter((t) => SANDBOX_IDS.includes(t.id));
  const [selectedId, setSelectedId] = useState(sandboxTemplates[0].id);
  const template = sandboxTemplates.find((t) => t.id === selectedId) ?? sandboxTemplates[0];

  const [partnerName, setPartnerName] = useState('Mahi');
  const [senderName, setSenderName] = useState('Prince');
  const [note, setNote] = useState(
    'Thank you for turning ordinary days into my favorite memories. Here is a quiet little corner built just for you.',
  );
  const [letterOpen, setLetterOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [burstCount, setBurstCount] = useState(0);

  useEffect(() => {
    return () => {
      musicBox.stop();
    };
  }, []);

  const handleToggleMusic = () => {
    if (musicPlaying) {
      musicBox.stop();
      setMusicPlaying(false);
    } else {
      musicBox.start(template.defaultMusicTrack === 'none' ? 'music-box' : template.defaultMusicTrack);
      setMusicPlaying(true);
    }
  };

  const handleSelectTheme = (next: GiftTemplate) => {
    setSelectedId(next.id);
    setLetterOpen(false);
    if (musicPlaying && next.defaultMusicTrack !== 'none') {
      musicBox.start(next.defaultMusicTrack);
    }
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="text-sm font-medium text-[var(--color-accent)]">Try the wish card</p>
        <h2 className="mt-2 max-w-xl text-3xl font-medium leading-tight tracking-tight text-[var(--color-ink)] text-balance sm:text-4xl">
          Test how your message looks inside any theme
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--color-muted)]">
          Switch occasions, type a name, and break open the sealed envelope. When you are ready,
          open the full 6-stage builder with balloon words, cake candles, reasons tabs, and photos.
        </p>

        <div className="mt-6">
          <p className="mb-2 text-xs font-medium text-[var(--color-muted)]">Select template mood</p>
          <div className="flex flex-wrap gap-2">
            {sandboxTemplates.map((item) => {
              const active = item.id === template.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTheme(item)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[var(--color-ink)] text-white'
                      : 'border border-[var(--color-line)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-surface)]'
                  }`}
                >
                  {item.category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sandbox-partner" className="block text-xs font-medium text-[var(--color-muted)]">
              Partner / recipient name
            </label>
            <input
              id="sandbox-partner"
              type="text"
              maxLength={28}
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sandbox-sender" className="block text-xs font-medium text-[var(--color-muted)]">
              From
            </label>
            <input
              id="sandbox-sender"
              type="text"
              maxLength={28}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="sandbox-note" className="block text-xs font-medium text-[var(--color-muted)]">
            Envelope note
          </label>
          <textarea
            id="sandbox-note"
            rows={3}
            maxLength={220}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-1.5 w-full resize-none rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onUseTemplate(template)}
            className="whitespace-nowrap shrink-0 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--color-accent-hover)] cursor-pointer"
          >
            Open in Wish Studio
          </button>
          <span className="font-mono text-xs text-[var(--color-muted)]">
            /wish/{(partnerName || 'you').toLowerCase().replace(/[^a-z0-9]+/g, '-')}
          </span>
        </div>
      </div>

      <div className="flex justify-center lg:col-span-5 lg:justify-end">
        <div className="w-full max-w-[310px] rounded-[34px] border-[8px] border-[#1A1618] bg-[#1A1618] p-1 shadow-lg">
          <div
            className="relative flex min-h-[500px] flex-col overflow-hidden rounded-[26px] p-5 transition-colors duration-300"
            style={{ backgroundColor: template.theme.canvas, color: template.theme.ink }}
          >
            <div className="flex items-center justify-between text-[11px]" style={{ color: template.theme.muted }}>
              <span className="font-mono">ishq</span>
              <button
                type="button"
                onClick={handleToggleMusic}
                aria-label={musicPlaying ? 'Stop chime preview' : 'Play chime preview'}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                style={{ backgroundColor: template.theme.surface, color: template.theme.ink }}
              >
                {musicPlaying ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                <span>{musicPlaying ? 'Playing' : 'Chime'}</span>
              </button>
            </div>

            <div className="mt-7 text-center">
              <p className="text-xs" style={{ color: template.theme.muted }}>
                {template.category} · 6 Stages
              </p>
              <h3 className="font-display mt-2 text-2xl font-medium leading-tight">
                For {partnerName.trim() || 'You'}
              </h3>
              <p className="mt-1 text-xs" style={{ color: template.theme.muted }}>
                From {senderName.trim() || 'Someone who cares'}
              </p>
            </div>

            <div className="relative mt-6 flex-1">
              {burstCount > 0 && (
                <div
                  key={burstCount}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-6 flex justify-center gap-4"
                >
                  <Sparkles className="h-4 w-4 animate-float-up" style={{ color: template.theme.accent }} />
                  <Heart className="h-4 w-4 animate-float-up" style={{ color: template.theme.accent }} />
                  <Sparkles className="h-3.5 w-3.5 animate-float-up" style={{ color: template.theme.accent }} />
                </div>
              )}

              <div
                className="rounded-xl border p-4 transition-all duration-200"
                style={{
                  backgroundColor: letterOpen ? template.theme.surface : template.theme.envelope,
                  borderColor: template.theme.border,
                }}
              >
                {!letterOpen ? (
                  <div className="flex flex-col items-center py-6 text-center">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full"
                      style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                    >
                      <Mail className="h-5 w-5" />
                    </div>
                    <p className="font-display mt-3 text-base font-medium">A sealed note awaits</p>
                    <p className="mt-1 text-xs" style={{ color: template.theme.muted }}>
                      Tap below to break the seal
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setLetterOpen(true);
                        setBurstCount((c) => c + 1);
                      }}
                      className="mt-4 rounded-md px-4 py-2 text-xs font-medium cursor-pointer"
                      style={{ backgroundColor: template.theme.accent, color: template.theme.accentText }}
                    >
                      Open Envelope
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="font-display text-sm leading-relaxed">
                      “{note.trim() || template.defaultConfig.letterParagraphs[0]}”
                    </p>
                    <p className="mt-3 text-right text-xs font-medium" style={{ color: template.theme.muted }}>
                      — {senderName.trim() || 'Always'}
                    </p>
                    <div
                      className="mt-4 flex items-center justify-between border-t pt-3"
                      style={{ borderColor: template.theme.border }}
                    >
                      <button
                        type="button"
                        onClick={() => setBurstCount((c) => c + 1)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                        style={{ color: template.theme.accent }}
                      >
                        <Heart className="h-3.5 w-3.5" />
                        Send Warmth
                      </button>
                      <button
                        type="button"
                        onClick={() => setLetterOpen(false)}
                        className="text-xs underline underline-offset-2 cursor-pointer"
                        style={{ color: template.theme.muted }}
                      >
                        Fold Note
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div
              className="mt-5 flex items-center justify-between border-t pt-3 text-[11px]"
              style={{ borderColor: template.theme.border, color: template.theme.muted }}
            >
              <span className="truncate">{template.title}</span>
              {musicPlaying && (
                <span className="flex h-3 shrink-0 items-end gap-0.5" aria-hidden="true">
                  <span className="h-3 w-0.5 rounded-full animate-eq-1" style={{ backgroundColor: template.theme.accent }} />
                  <span className="h-3 w-0.5 rounded-full animate-eq-2" style={{ backgroundColor: template.theme.accent }} />
                  <span className="h-3 w-0.5 rounded-full animate-eq-3" style={{ backgroundColor: template.theme.accent }} />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}