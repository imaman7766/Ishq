'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Copy, ExternalLink, Heart, Sparkles, Users } from 'lucide-react';
import { RazorpayCheckoutButton } from '../../RazorpayCheckoutButton';
import {
  createNewYearDefault,
  NEWYEAR_SKYLINE_IMAGE,
  syncYearStrings,
} from './data';
import { NewYearConfig, NewYearPov } from './types';

export function MidnightNewYearCreator() {
  const [form, setForm] = useState<NewYearConfig>(() =>
    createNewYearDefault('everyone')
  );
  const [letGoText, setLetGoText] = useState(() =>
    createNewYearDefault('everyone').letGoTags.join(', ')
  );
  const [wordsText, setWordsText] = useState(() =>
    createNewYearDefault('everyone').wordOptions.join(', ')
  );
  const [priceINR, setPriceINR] = useState(299);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdSlug, setCreatedSlug] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/catalog-settings', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const live = data?.overrides?.['midnight-new-year']?.priceINR;
        if (typeof live === 'number' && live > 0) setPriceINR(live);
      })
      .catch(() => {});
  }, []);

  const switchMode = (pov: NewYearPov) => {
    const next = createNewYearDefault(pov, form.year);
    setForm(next);
    setLetGoText(next.letGoTags.join(', '));
    setWordsText(next.wordOptions.join(', '));
  };

  const updateField = <K extends keyof NewYearConfig>(
    key: K,
    value: NewYearConfig[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateMoment = (
    index: number,
    field: 'month' | 'title' | 'note',
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      moments: prev.moments.map((m, i) =>
        i === index ? { ...m, [field]: value } : m
      ),
    }));
  };

  const buildPayloadConfig = (): NewYearConfig => {
    const letGoTags = letGoText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    const wordOptions = wordsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    return {
      ...form,
      recipientName: form.recipientName.trim() || (form.pov === 'partner' ? 'My Love' : 'You'),
      senderName: form.senderName.trim() || 'Someone special',
      letGoTags: letGoTags.length > 0 ? letGoTags : form.letGoTags,
      wordOptions: wordOptions.length > 0 ? wordOptions : form.wordOptions,
    };
  };

  const validateForm = () => {
    if (!form.senderName.trim()) {
      setError('Please enter your name (Sender).');
      return false;
    }
    if (!form.recipientName.trim()) {
      setError('Please enter the recipient name.');
      return false;
    }
    if (!form.letterBody.trim()) {
      setError('Please write a New Year letter message.');
      return false;
    }
    setError('');
    return true;
  };

  const submitWish = async (orderId: string) => {
    setSubmitting(true);
    setError('');
    try {
      const customData = buildPayloadConfig();
      const paragraphs = customData.letterBody
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          orderId,
          templateSlug: 'midnight-new-year',
          occasion: 'new-year',
          customData,
          photos: [{ url: customData.toastImage || NEWYEAR_SKYLINE_IMAGE, caption: `Happy ${customData.year}` }],
          config: {
            welcomeTitle: `Happy ${customData.year}`,
            partnerName: customData.recipientName,
            senderName: customData.senderName,
            letterSalutation: customData.letterSalutation,
            letterParagraphs: paragraphs.length > 0 ? paragraphs : [customData.letterBody],
            letterSignature: customData.letterSignOff,
            finalHeading: `Cheers to ${customData.year}`,
            finalMessage: customData.rangInLine,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.slug) {
        throw new Error(data?.error || 'Could not publish your wish. Please contact support.');
      }
      setCreatedSlug(data.slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const shareUrl =
    typeof window !== 'undefined' && createdSlug
      ? `${window.location.origin}/wish/${createdSlug}`
      : createdSlug
      ? `/wish/${createdSlug}`
      : '';

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (createdSlug) {
    return (
      <div className="min-h-screen bg-[#0b0907] px-6 py-16 text-[#f8f2e4]">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#f2ce7e]/25 bg-[#15110d] p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f2ce7e]/15 text-[#fce7b2]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold">Your New Year wish is live!</h1>
          <p className="mt-2 text-sm text-[#c7b9a1]">
            Mode: <span className="font-medium text-[#fce7b2]">{form.pov === 'partner' ? 'For Partner' : 'For Everyone'}</span>
          </p>
          <div className="mt-6 flex items-center gap-2 rounded-lg border border-[#f2ce7e]/25 bg-[#0c0907] px-3 py-2 text-left text-xs">
            <span className="flex-1 truncate font-mono text-[#fce7b2]">{shareUrl}</span>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1 rounded bg-[#f2ce7e] px-2.5 py-1.5 font-medium text-[#161108] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={`/wish/${createdSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#e5a948] px-5 py-2.5 text-sm font-semibold text-[#161108]"
            >
              <ExternalLink className="h-4 w-4" />
              Open Wish
            </a>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#f2ce7e]/30 px-5 py-2.5 text-sm text-[#f8f2e4]"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf7f4] px-4 py-8 text-[#241b19]">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/templates"
            className="inline-flex items-center gap-1.5 text-sm text-[#6d5955] hover:text-[#241b19]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Templates
          </Link>
          <a
            href="/demo/midnight-new-year"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd2c8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#241b19]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview Live Demo
          </a>
        </div>

        <div className="rounded-2xl border border-[#e7ddd5] bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b47b21]">
            Midnight New Year · ₹{priceINR}
          </p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">
            Customize your New Year wish
          </h1>
          <p className="mt-1.5 text-sm text-[#6d5955]">
            Choose who you are sending it to — your final link stays locked to the selected mode.
          </p>

          {/* Dual Mode Switcher */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => switchMode('everyone')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition cursor-pointer ${
                form.pov === 'everyone'
                  ? 'border-[#b47b21] bg-[#fff8ea] text-[#6d4506]'
                  : 'border-[#e7ddd5] bg-white text-[#6d5955] hover:bg-[#faf7f4]'
              }`}
            >
              <Users className="h-4 w-4" />
              For Everyone (Friends / Family)
            </button>
            <button
              type="button"
              onClick={() => switchMode('partner')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition cursor-pointer ${
                form.pov === 'partner'
                  ? 'border-[#9e2442] bg-[#fff1f4] text-[#7a1c33]'
                  : 'border-[#e7ddd5] bg-white text-[#6d5955] hover:bg-[#faf7f4]'
              }`}
            >
              <Heart className="h-4 w-4" />
              For Partner (Romantic)
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-xs font-medium text-[#5c4b47]">
                Recipient Name
                <input
                  type="text"
                  value={form.recipientName}
                  onChange={(e) => updateField('recipientName', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
              <label className="block text-xs font-medium text-[#5c4b47]">
                Your Name (Sender)
                <input
                  type="text"
                  value={form.senderName}
                  onChange={(e) => updateField('senderName', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
              <label className="block text-xs font-medium text-[#5c4b47]">
                Year
                <input
                  type="text"
                  maxLength={4}
                  value={form.year}
                  onChange={(e) =>
                    setForm((prev) => syncYearStrings(prev, e.target.value))
                  }
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm tabular-nums text-[#241b19]"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#5c4b47]">
                Top Eyebrow Text
                <input
                  type="text"
                  value={form.eyebrow}
                  onChange={(e) => updateField('eyebrow', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
              <label className="block text-xs font-medium text-[#5c4b47]">
                Envelope Label
                <input
                  type="text"
                  value={form.envelopeLabel}
                  onChange={(e) => updateField('envelopeLabel', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-[#5c4b47]">
              Countdown Subtitle
              <input
                type="text"
                value={form.heroSubtitle}
                onChange={(e) => updateField('heroSubtitle', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
              />
            </label>

            <label className="block text-xs font-medium text-[#5c4b47]">
              After-Midnight Greeting Line
              <input
                type="text"
                value={form.rangInLine}
                onChange={(e) => updateField('rangInLine', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#5c4b47]">
                &quot;Let Go&quot; Tags (comma separated)
                <input
                  type="text"
                  value={letGoText}
                  onChange={(e) => setLetGoText(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
              <label className="block text-xs font-medium text-[#5c4b47]">
                Word of the Year Options (comma separated)
                <input
                  type="text"
                  value={wordsText}
                  onChange={(e) => setWordsText(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
            </div>

            <div className="space-y-3 rounded-xl border border-[#eee5dd] bg-[#faf7f4] p-4">
              <p className="text-xs font-semibold text-[#5c4b47]">
                3 Highlights / Chapters
              </p>
              {form.moments.slice(0, 3).map((m, idx) => (
                <div key={m.id} className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Label"
                    value={m.month}
                    onChange={(e) => updateMoment(idx, 'month', e.target.value)}
                    className="rounded-lg border border-[#dfd2c8] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Title"
                    value={m.title}
                    onChange={(e) => updateMoment(idx, 'title', e.target.value)}
                    className="rounded-lg border border-[#dfd2c8] bg-white px-3 py-2 text-xs sm:col-span-2"
                  />
                  <textarea
                    rows={2}
                    placeholder="Short note"
                    value={m.note}
                    onChange={(e) => updateMoment(idx, 'note', e.target.value)}
                    className="rounded-lg border border-[#dfd2c8] bg-white px-3 py-2 text-xs sm:col-span-3"
                  />
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#5c4b47]">
                Letter Salutation
                <input
                  type="text"
                  value={form.letterSalutation}
                  onChange={(e) => updateField('letterSalutation', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
              <label className="block text-xs font-medium text-[#5c4b47]">
                Letter Sign-Off
                <input
                  type="text"
                  value={form.letterSignOff}
                  onChange={(e) => updateField('letterSignOff', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-[#5c4b47]">
              New Year Letter Message
              <textarea
                rows={6}
                value={form.letterBody}
                onChange={(e) => updateField('letterBody', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
              />
            </label>

            <label className="block text-xs font-medium text-[#5c4b47]">
              Keepsake Card Footer
              <input
                type="text"
                value={form.cardFooter}
                onChange={(e) => updateField('cardFooter', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#dfd2c8] px-3 py-2 text-sm text-[#241b19]"
              />
            </label>

            {error && (
              <p className="rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                {error}
              </p>
            )}
            {submitting && (
              <p className="text-center text-xs text-[#6d5955]">
                Creating your private link...
              </p>
            )}

            <RazorpayCheckoutButton
              templateSlug="midnight-new-year"
              templateTitle="Midnight New Year"
              priceINR={priceINR}
              prefillName={form.senderName.trim()}
              onBeforePay={validateForm}
              onPaid={async (orderId) => {
                await submitWish(orderId);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
