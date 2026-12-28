'use client';

import type { SurpriseConfig } from './types';

const STORAGE_KEY = 'velvet_birthday_surprise_v1';
const HASH_PREFIX = '#wish=';

function decodeHashConfig(): SurpriseConfig | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (!hash.startsWith(HASH_PREFIX)) return null;

  try {
    const raw = decodeURIComponent(hash.slice(HASH_PREFIX.length));
    const json = decodeURIComponent(escape(window.atob(raw)));
    const parsed = JSON.parse(json) as Partial<SurpriseConfig>;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as SurpriseConfig;
  } catch {
    return null;
  }
}

export function isSharedLinkActive(): boolean {
  if (typeof window === 'undefined') return false;
  return (window.location.hash || '').startsWith(HASH_PREFIX);
}

export function loadSavedSurprise(fallback: SurpriseConfig): SurpriseConfig;
export function loadSavedSurprise(): SurpriseConfig | null;
export function loadSavedSurprise(
  fallback?: SurpriseConfig
): SurpriseConfig | null {
  if (typeof window === 'undefined') return fallback ?? null;

  const fromHash = decodeHashConfig();
  if (fromHash) return fromHash;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return fallback ?? null;
    const parsed = JSON.parse(stored) as Partial<SurpriseConfig>;
    if (!parsed || typeof parsed !== 'object') return fallback ?? null;
    return fallback ? ({ ...fallback, ...parsed } as SurpriseConfig) : (parsed as SurpriseConfig);
  } catch {
    return fallback ?? null;
  }
}

export function saveSurprise(config: SurpriseConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}