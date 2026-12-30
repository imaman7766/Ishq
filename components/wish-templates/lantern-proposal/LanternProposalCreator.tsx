'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Lock,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_PROPOSAL } from './data';
import { ProposalConfig } from './types';
import { useEffect } from 'react';
import { RazorpayCheckoutButton } from '../../RazorpayCheckoutButton';

export function LanternProposalCreator() {
  const [form, setForm] = useState<ProposalConfig>(DEFAULT_PROPOSAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdSlug, setCreatedSlug] = useState('');
  const [copied, setCopied] = useState(false);
  const [priceINR, setPriceINR] = useState(249);

  useEffect(() => {
    fetch('/api/catalog-settings', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const live = data?.settings?.['lantern-proposal']?.priceINR ?? data?.['lantern-proposal']?.priceINR;
        if (typeof live === 'number' && live > 0) setPriceINR(live);
      })
      .catch(() => {});
  }, []);

  const updateField = <K extends keyof ProposalConfig>(
    key: K,
    value: ProposalConfig[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateQuiz = (
    idx: number,
    patch: Partial<ProposalConfig['quiz'][number]>
  ) => {
    setForm((prev) => ({
      ...prev,
      quiz: prev.quiz.map((q, i) => (i === idx ? { ...q, ...patch } : q)),
    }));
  };

  const updateReason = (idx: number, reason: string) => {
    setForm((prev) => ({
      ...prev,
      reasons: prev.reasons.map((r, i) => (i === idx ? { ...r, reason } : r)),
    }));
  };

const validateForm = () => {
    setError('');
    if (!form.recipientName.trim() || !form.senderName.trim()) {
      setError('Please enter both recipient and sender names.');
      return false;
    }
    if (form.lockEnabled && !form.passcode.trim()) {
      setError('Please enter a secret passcode or disable the lock.');
      return false;
    }
    return true;
  };

  const submitWish = async (orderId?: string) => {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          orderId,
          templateSlug: 'lantern-proposal',
          occasion: 'proposal',
          title: `Under the Lanterns for ${form.recipientName.trim()}`,
          recipientName: form.recipientName.trim(),
          senderName: form.senderName.trim(),
          customData: {
            ...form,
            recipientName: form.recipientName.trim(),
            senderName: form.senderName.trim(),
            passcode: form.passcode.trim(),
          },
          config: {
            welcomeTitle: form.questionTitle.trim() || 'Will you be mine?',
            partnerName: form.recipientName.trim(),
            senderName: form.senderName.trim(),
            balloonWords: ['You', 'Me', 'Always', 'Forever'],
            reasons: form.reasons.map((r) => ({
              tab: r.label || 'Note',
              title: `Reason ${r.label || ''}`.trim(),
              text: r.reason.trim() || 'Because you mean everything to me.',
            })),
            letterSalutation: form.letterSalutation.trim(),
            letterParagraphs: form.letterBody
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean),
            letterSignature: `${form.letterSignOff.trim()} ${form.senderName.trim()}`.trim(),
            finalHeading: form.yesHeadline.trim(),
            finalMessage: form.yesMessage.trim(),
          },
          photos: [],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = '/login?next=/create?template=lantern-proposal';
          return;
        }
        throw new Error(data?.error || 'Could not create wish.');
      }

      const slug = data.slug || data.wish?.slug;
      if (!slug) throw new Error('Missing generated wish link.');
      setCreatedSlug(slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
  };


  const wishUrl =
    typeof window !== 'undefined' && createdSlug
      ? `${window.location.origin}/wish/${createdSlug}`
      : createdSlug
      ? `/wish/${createdSlug}`
      : '';

  const handleCopy = async () => {
    if (!wishUrl) return;
    await navigator.clipboard.writeText(wishUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (createdSlug) {
    return (
      <div className="min-h-screen bg-[#faf6f1] px-4 py-16 text-[#23181a]">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#e7d8c9] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#0b1633] text-[#ffd98e]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold">Your proposal link is ready</h1>
          <p className="mt-2 text-sm text-[#6d5955]">
            Share this private link with {form.recipientName}. The secret code is
            hidden on live links.
          </p>

          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-[#e7d8c9] bg-[#faf6f1] px-4 py-3 text-left text-xs font-mono text-[#3a2b29]">
            <span className="truncate flex-1">{wishUrl}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#23181a] px-3 py-1.5 text-xs font-sans font-medium text-white cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/wish/${createdSlug}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#0b1633] px-5 py-2.5 text-sm font-medium text-[#ffd98e]"
            >
              <span>Open Live Wish</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-[#d9c7b6] px-5 py-2.5 text-sm font-medium text-[#3a2b29]"
            >
              Go to My Wishes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf6f1] px-4 py-10 text-[#23181a]">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#6d5955] hover:text-[#23181a]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Link>
          <Link
            href="/demo/lantern-proposal"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d9c7b6] bg-white px-4 py-1.5 text-xs font-medium text-[#3a2b29]"
          >
            <span>Preview Demo</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-3xl border border-[#e7d8c9] bg-white p-6 sm:p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9b6b21]">
            Under the Lanterns · Proposal
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold">
            Personalize your proposal
          </h1>

          <form onSubmit={handleSubmit} className="mt-8 space-y-8">
            {/* Names */}
            <section className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-[#3a2b29]">Partner / Recipient Name</span>
                <input
                  type="text"
                  required
                  value={form.recipientName}
                  onChange={(e) => updateField('recipientName', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e0d2c3] px-3.5 py-2.5 text-sm focus:border-[#0b1633] focus:outline-none"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-[#3a2b29]">Your Name</span>
                <input
                  type="text"
                  required
                  value={form.senderName}
                  onChange={(e) => updateField('senderName', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e0d2c3] px-3.5 py-2.5 text-sm focus:border-[#0b1633] focus:outline-none"
                />
              </label>
            </section>

            {/* Secret lock */}
            <section className="rounded-2xl border border-[#ede1d4] bg-[#faf6f1] p-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Lock className="h-4 w-4 text-[#9b6b21]" />
                  <span>Secret passcode lock</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.lockEnabled}
                  onChange={(e) => updateField('lockEnabled', e.target.checked)}
                  className="h-4 w-4 accent-[#0b1633]"
                />
              </div>
              {form.lockEnabled && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-medium text-[#5a4743]">Passcode</span>
                    <input
                      type="text"
                      value={form.passcode}
                      onChange={(e) => updateField('passcode', e.target.value)}
                      placeholder="1402"
                      className="mt-1 w-full rounded-xl border border-[#e0d2c3] bg-white px-3 py-2 text-sm focus:border-[#0b1633] focus:outline-none"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-medium text-[#5a4743]">Hint</span>
                    <input
                      type="text"
                      value={form.passcodeHint}
                      onChange={(e) => updateField('passcodeHint', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#e0d2c3] bg-white px-3 py-2 text-sm focus:border-[#0b1633] focus:outline-none"
                    />
                  </label>
                </div>
              )}
            </section>

            {/* Greeting & Question */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-[#3a2b29]">Opening & Big Question</h2>
              <label className="block text-xs">
                <span className="font-medium text-[#5a4743]">Opening line</span>
                <input
                  type="text"
                  value={form.greetingLine}
                  onChange={(e) => updateField('greetingLine', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm focus:border-[#0b1633] focus:outline-none"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-medium text-[#5a4743]">Proposal question</span>
                  <input
                    type="text"
                    value={form.questionTitle}
                    onChange={(e) => updateField('questionTitle', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm focus:border-[#0b1633] focus:outline-none"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-medium text-[#5a4743]">Yes button text</span>
                  <input
                    type="text"
                    value={form.yesLabel}
                    onChange={(e) => updateField('yesLabel', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm focus:border-[#0b1633] focus:outline-none"
                  />
                </label>
              </div>
              <label className="block text-xs">
                <span className="font-medium text-[#5a4743]">Question subtitle</span>
                <textarea
                  rows={2}
                  value={form.questionSubtitle}
                  onChange={(e) => updateField('questionSubtitle', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm focus:border-[#0b1633] focus:outline-none"
                />
              </label>
            </section>

            {/* Mini quiz */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-[#3a2b29]">2 Playful Quiz Questions</h2>
              {form.quiz.map((q, idx) => (
                <div key={q.id} className="rounded-2xl border border-[#ede1d4] p-4 space-y-3">
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) => updateQuiz(idx, { question: e.target.value })}
                    placeholder={`Question ${idx + 1}`}
                    className="w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={q.options[0] || ''}
                      onChange={(e) =>
                        updateQuiz(idx, {
                          options: [e.target.value, q.options[1] || ''],
                        })
                      }
                      placeholder="Option 1"
                      className="rounded-xl border border-[#e0d2c3] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={q.options[1] || ''}
                      onChange={(e) =>
                        updateQuiz(idx, {
                          options: [q.options[0] || '', e.target.value],
                        })
                      }
                      placeholder="Option 2"
                      className="rounded-xl border border-[#e0d2c3] px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={q.reply}
                    onChange={(e) => updateQuiz(idx, { reply: e.target.value })}
                    placeholder="Sweet reply after answering"
                    className="w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-xs"
                  />
                </div>
              ))}
            </section>

            {/* 6 flip cards */}
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-[#3a2b29]">6 Flip-Card Reasons</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {form.reasons.map((card, idx) => (
                  <label key={card.id} className="block text-xs">
                    <span className="font-medium text-[#5a4743]">Card {card.label}</span>
                    <textarea
                      rows={2}
                      value={card.reason}
                      onChange={(e) => updateReason(idx, e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-xs focus:border-[#0b1633] focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </section>

            {/* Final love letter */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-[#3a2b29]">Love Letter Finale</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-medium text-[#5a4743]">Date / label</span>
                  <input
                    type="text"
                    value={form.letterDateLabel}
                    onChange={(e) => updateField('letterDateLabel', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-medium text-[#5a4743]">Salutation</span>
                  <input
                    type="text"
                    value={form.letterSalutation}
                    onChange={(e) => updateField('letterSalutation', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm"
                  />
                </label>
              </div>
              <label className="block text-xs">
                <span className="font-medium text-[#5a4743]">Letter body</span>
                <textarea
                  rows={6}
                  value={form.letterBody}
                  onChange={(e) => updateField('letterBody', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm focus:border-[#0b1633] focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[#5a4743]">Sign-off</span>
                <input
                  type="text"
                  value={form.letterSignOff}
                  onChange={(e) => updateField('letterSignOff', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e0d2c3] px-3 py-2 text-sm"
                />
              </label>
            </section>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            {submitting && (
              <p className="text-center text-xs text-[#6d5955]">Creating your private link...</p>
            )}
            <RazorpayCheckoutButton
              templateSlug="lantern-proposal"
              templateTitle="Under the Lanterns"
              priceINR={priceINR}
              prefillName={form.senderName.trim()}
              onBeforePay={validateForm}
              onPaid={async (orderId) => {
                await submitWish(orderId);
              }}
            />
          </form>
        </div>
      </div>
    </div>
  );
}