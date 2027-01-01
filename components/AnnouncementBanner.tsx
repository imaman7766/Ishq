'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Sparkles, X } from 'lucide-react';

interface BannerData {
  enabled: boolean;
  text: string;
  couponCode?: string;
  linkHref?: string;
  linkLabel?: string;
}

export function AnnouncementBanner() {
  const [banner, setBanner] = useState<BannerData | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('ishq_banner_dismissed') === '1') {
        setDismissed(true);
        return;
      }
    } catch {}
    let active = true;
    fetch('/api/site-banner', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.ok && data.banner) setBanner(data.banner);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (dismissed || !banner || !banner.text) return null;

  const copyCode = async () => {
    if (!banner.couponCode) return;
    try {
      await navigator.clipboard.writeText(banner.couponCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem('ishq_banner_dismissed', '1');
    } catch {}
  };

  return (
    <div className="relative z-50 bg-[#7a1c33] text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-10 py-2 text-center text-xs sm:text-[13px]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Sparkles className="h-3.5 w-3.5 text-[#f7d894]" />
          {banner.text}
        </span>
        {banner.couponCode && (
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-1 rounded border border-white/30 bg-white/15 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide transition hover:bg-white/25 cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied!' : banner.couponCode}
          </button>
        )}
        {banner.linkHref && (
          banner.linkHref.startsWith('https://') ? (
            <a
              href={banner.linkHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 font-semibold text-[#ffe8b6] hover:text-white"
            >
              {banner.linkLabel || 'Explore'} →
            </a>
          ) : (
            <Link
              href={banner.linkHref}
              className="underline underline-offset-2 font-semibold text-[#ffe8b6] hover:text-white"
            >
              {banner.linkLabel || 'Explore'} →
            </Link>
          )
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close banner"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-white/75 transition hover:bg-white/15 hover:text-white cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
