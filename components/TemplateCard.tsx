'use client';

import { Bell, Check, Eye } from 'lucide-react';
import { useState } from 'react';
import { CurrencyCode, GiftTemplate, formatPrice } from '../data/templates';

interface TemplateCardProps {
  template: GiftTemplate;
  currency: CurrencyCode;
  isNotified?: boolean;
  onPreview: (template: GiftTemplate) => void;
  onUseTemplate: (template: GiftTemplate) => void;
  onNotifyToggle?: (templateId: string) => void;
}

function FriendshipScrapbookVisual({ template }: { template: GiftTemplate }) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-5"
      style={{ backgroundColor: '#EDE7DC' }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(89, 99, 74, 0.25) 1px, transparent 0)',
          backgroundSize: '18px 18px',
        }}
      />

      <div className="absolute left-[18%] top-[18%] w-28 -rotate-6 rounded-[4px] border border-[#DDD5C5] bg-white p-2 pb-5 shadow-sm transition-transform duration-300 group-hover:-rotate-8 group-hover:-translate-x-1">
        <div className="flex aspect-square w-full flex-col justify-end rounded-[2px] bg-[#D5DACD] p-2">
          <span className="text-[10px] font-medium text-[#3F4734]">2 AM Chai</span>
        </div>
        <div className="mt-1.5 h-1.5 w-14 rounded-full bg-[#E5E0D6]" />
      </div>

      <div className="relative z-10 w-36 rounded-[18px] border-[5px] border-[#25221E] bg-[#F8F6F1] p-3 shadow-md transition-transform duration-300 group-hover:-translate-y-1">
        <div className="mx-auto mb-2.5 h-1 w-8 rounded-full bg-[#D9D2C4]" />
        <p className="text-[9px] font-medium text-[#6B6358]">For {template.defaultConfig.partnerName}</p>
        <p className="font-display mt-0.5 text-xs font-medium leading-snug text-[#1F1D1A]">
          Ten years of chaotic stories
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <div className="flex aspect-square items-center justify-center rounded-[4px] bg-[#C8CEBE] text-[9px] font-medium text-[#363E2C]">
            Trip
          </div>
          <div className="flex aspect-square items-center justify-center rounded-[4px] bg-[#E5D3C4] text-[9px] font-medium text-[#5A4231]">
            Laughs
          </div>
        </div>
        <div className="mt-2.5 rounded-[4px] bg-[#59634A] py-1 text-center text-[9px] font-medium text-white">
          Open Wish
        </div>
      </div>

      <div className="absolute bottom-[16%] right-[14%] w-24 rotate-6 rounded-[4px] border border-[#DFD6C7] bg-[#FFFDF9] p-2.5 shadow-sm transition-transform duration-300 group-hover:rotate-8 group-hover:translate-x-1">
        <p className="font-display text-[10px] italic leading-tight text-[#3E3932]">
          “Always shows up in 5 mins.”
        </p>
      </div>
    </div>
  );
}

function BlueprintPreviewVisual({ template }: { template: GiftTemplate }) {
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6 text-center"
      style={{ backgroundColor: template.theme.surface }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: `linear-gradient(to right, ${template.theme.border} 1px, transparent 1px), linear-gradient(to bottom, ${template.theme.border} 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />
      <div
        className="relative z-10 w-44 rounded-lg border p-4 shadow-xs"
        style={{ backgroundColor: template.theme.canvas, borderColor: template.theme.border }}
      >
        <p className="text-[10px] font-medium" style={{ color: template.theme.accent }}>
          In Development
        </p>
        <p className="font-display mt-1 text-sm font-medium leading-snug" style={{ color: template.theme.ink }}>
          {template.title}
        </p>
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-full rounded-full opacity-60" style={{ backgroundColor: template.theme.border }} />
          <div className="mx-auto h-1.5 w-2/3 rounded-full opacity-60" style={{ backgroundColor: template.theme.border }} />
        </div>
      </div>
    </div>
  );
}

export function TemplateCard({
  template,
  currency,
  isNotified = false,
  onPreview,
  onUseTemplate,
  onNotifyToggle,
}: TemplateCardProps) {
  const [imageError, setImageError] = useState(false);
  const isComingSoon = template.status === 'coming_soon';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onPreview(template)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent)] cursor-pointer"
        aria-label={`Open preview for ${template.title}`}
      >
        {isComingSoon ? (
          <BlueprintPreviewVisual template={template} />
        ) : template.imageUrl && !imageError ? (
          <img
            src={template.imageUrl}
            alt={template.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <FriendshipScrapbookVisual template={template} />
        )}
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
          <span>{template.category}</span>
          <span aria-hidden="true">·</span>
          <span>{template.stagesCount} stages</span>
          <span aria-hidden="true">·</span>
          <span>{isComingSoon ? 'Coming soon' : template.deliveryLabel}</span>
        </div>

        <h3 className="mt-2 font-sans text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">
          {template.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--color-muted)]">
          {template.summary}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-[var(--color-line)] pt-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-1.5">
                <p className="tabular-nums text-[15px] font-semibold text-[var(--color-ink)]">
                  {formatPrice(template.priceINR, currency)}
                </p>
                {template.originalPriceINR && template.originalPriceINR > template.priceINR && (
                  <>
                    <span className="tabular-nums text-xs text-[var(--color-muted)] line-through">
                      {formatPrice(template.originalPriceINR, currency)}
                    </span>
                    <span className="text-[11px] font-medium text-emerald-700">
                      {Math.round(
                        ((template.originalPriceINR - template.priceINR) /
                          template.originalPriceINR) *
                          100
                      )}
                      % off
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-[var(--color-muted)]">
                {isComingSoon ? 'Planned release' : 'Full theme'}
              </p>
            </div>

            {isComingSoon ? (
              <button
                type="button"
                onClick={() => onNotifyToggle?.(template.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  isNotified
                    ? 'border border-[var(--color-accent)] bg-[var(--color-blush)] text-[var(--color-accent)]'
                    : 'border border-[var(--color-line)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:bg-[var(--color-surface)]'
                }`}
              >
                {isNotified ? <Check className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                {isNotified ? 'Notified' : 'Notify Me'}
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onPreview(template)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[var(--color-line)] px-3 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-ink)]/40 hover:bg-[var(--color-surface)] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => onUseTemplate(template)}
                  className="whitespace-nowrap shrink-0 rounded-md bg-[var(--color-ink)] px-3.5 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[var(--color-accent)] cursor-pointer"
                >
                  Use Template
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}