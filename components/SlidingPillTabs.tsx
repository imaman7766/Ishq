'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export interface PillTabItem<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface SlidingPillTabsProps<T extends string> {
  items: PillTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  variant?: 'light' | 'hero' | 'ink';
  ariaLabel?: string;
  className?: string;
}

export function SlidingPillTabs<T extends string>({
  items,
  activeId,
  onChange,
  variant = 'light',
  ariaLabel = 'Tabs',
  className = '',
}: SlidingPillTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const update = () => {
      const btn = btnRefs.current[activeId];
      if (!btn) return;
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
    };
    update();
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeId, items]);

  const wrapperCls =
    variant === 'hero'
      ? 'relative inline-flex items-center gap-1'
      : variant === 'ink'
      ? 'relative inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] p-1'
      : 'relative inline-flex items-center gap-1 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] p-1';

  const pillCls =
    variant === 'hero'
      ? 'absolute top-0 bottom-0 left-0 rounded bg-white shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none'
      : variant === 'ink'
      ? 'absolute top-1 bottom-1 left-0 rounded-md bg-[var(--color-ink)] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none'
      : 'absolute top-1 bottom-1 left-0 rounded-md bg-[var(--color-paper)] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none';

  const getBtnCls = (active: boolean) => {
    if (variant === 'hero') {
      return `relative z-10 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors duration-200 cursor-pointer ${
        active ? 'text-[#171316]' : 'text-white/80 hover:text-white'
      }`;
    }
    if (variant === 'ink') {
      return `relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer ${
        active ? 'text-white' : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
      }`;
    }
    return `relative z-10 whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer ${
      active ? 'text-[var(--color-ink)]' : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
    }`;
  };

  return (
    <div ref={containerRef} role="tablist" aria-label={ariaLabel} className={`${wrapperCls} ${className}`}>
      <span
        aria-hidden="true"
        className={pillCls}
        style={{
          transform: `translateX(${indicator.left}px)`,
          width: `${indicator.width}px`,
          opacity: indicator.ready ? 1 : 0,
        }}
      />
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(node) => {
              btnRefs.current[item.id] = node;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={getBtnCls(active)}
          >
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
