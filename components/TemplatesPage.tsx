'use client';

import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CURRENCIES,
  CurrencyCode,
  GIFT_TEMPLATES,
  GiftTemplate,
  OCCASION_CATEGORIES,
  OccasionCategory,
} from '../data/templates';
import { TemplateCard } from './TemplateCard';

interface TemplatesPageProps {
  currency: CurrencyCode;
  initialCategory?: OccasionCategory;
  notifiedIds: string[];
  onCurrencyChange: (code: CurrencyCode) => void;
  onPreview: (template: GiftTemplate) => void;
  onUseTemplate: (template: GiftTemplate) => void;
  onNotifyToggle: (templateId: string) => void;
  onOpenCreateBlank: () => void;
}

type StatusFilter = 'all' | 'live' | 'coming_soon';
type SortMode = 'featured' | 'free-first' | 'price-asc';

export function TemplatesPage({
  currency,
  initialCategory = 'All',
  notifiedIds,
  onCurrencyChange,
  onPreview,
  onUseTemplate,
  onNotifyToggle,
  onOpenCreateBlank,
}: TemplatesPageProps) {
  const [category, setCategory] = useState<OccasionCategory>(initialCategory);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const liveCount = useMemo(
    () => GIFT_TEMPLATES.filter((t) => t.status === 'live').length,
    [],
  );
  const upcomingCount = useMemo(
    () => GIFT_TEMPLATES.filter((t) => t.status === 'coming_soon').length,
    [],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = GIFT_TEMPLATES.filter((t) => {
      const matchCat = category === 'All' || t.category === category;
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q);
      return matchCat && matchStatus && matchSearch;
    });

    const sorted = [...list];
    if (sortMode === 'free-first') {
      sorted.sort((a, b) => (a.priceINR === 0 ? -1 : 1) - (b.priceINR === 0 ? -1 : 1));
    } else if (sortMode === 'price-asc') {
      sorted.sort((a, b) => a.priceINR - b.priceINR);
    } else {
      sorted.sort((a, b) => {
        if (a.status !== b.status) return a.status === 'live' ? -1 : 1;
        return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
      });
    }
    return sorted;
  }, [category, statusFilter, sortMode, searchQuery]);

  const resetFilters = () => {
    setCategory('All');
    setStatusFilter('all');
    setSortMode('featured');
    setSearchQuery('');
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--color-line)] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[var(--color-accent)]">Template library</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] text-balance sm:text-5xl">
            Every occasion, ready to personalize
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
            Browse interactive wish websites built for birthdays, anniversaries, proposals,
            festivals, and friendship. Preview all six stages live before customizing.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)] tabular-nums">
            <span>{liveCount} live templates</span>
            <span aria-hidden="true">·</span>
            <span>{upcomingCount} coming soon</span>
            <span aria-hidden="true">·</span>
            <span>New designs added regularly</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-[var(--color-muted)]">Currency</span>
          <div
            className="inline-flex rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] p-1"
            role="group"
            aria-label="Select display currency"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  currency === code
                    ? 'bg-[var(--color-ink)] text-white'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[var(--color-surface)] p-1"
            role="tablist"
            aria-label="Filter templates by occasion"
          >
            {OCCASION_CATEGORIES.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--color-paper)] text-[var(--color-ink)] shadow-sm'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              aria-label="Search templates"
              className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] py-2 pl-9 pr-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] p-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'live', label: 'Live Now' },
                { id: 'coming_soon', label: 'Coming Soon' },
              ] as { id: StatusFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`whitespace-nowrap shrink-0 rounded px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="tabular-nums text-xs text-[var(--color-muted)]">
              Showing {filtered.length} of {GIFT_TEMPLATES.length}
            </span>
            <select
              aria-label="Sort templates"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
/*              <option value="free-first">Sort: Free Starter First</option> */
              <option value="price-asc">Sort: Price Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              currency={currency}
              isNotified={notifiedIds.includes(template.id)}
              onPreview={onPreview}
              onUseTemplate={onUseTemplate}
              onNotifyToggle={onNotifyToggle}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] px-6 py-16 text-center">
          <p className="font-display text-xl font-medium text-[var(--color-ink)]">
            No matching templates found
          </p>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Try switching the occasion filter, availability toggle, or search keyword.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-md bg-[var(--color-ink)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--color-accent)] cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-7 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-xl font-medium text-[var(--color-ink)]">
            Want to build from scratch right now?
          </p>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Open the Wish Studio to customize titles, balloons, reasons, letter copy, photos, and
            music with a live mobile preview.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCreateBlank}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
        >
          Open Wish Studio
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}