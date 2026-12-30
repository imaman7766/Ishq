'use client';

import { ArrowLeft, Check, Copy, ExternalLink, ImagePlus, Trash2, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { AppPage } from '../../../types/store';
import { Header } from '../../Header';
import { CAKE_OPTIONS, DEFAULT_SURPRISE } from './data';
import { CakeFlavorId, MemoryItem, SurpriseConfig } from './types';
import { RazorpayCheckoutButton } from '../../RazorpayCheckoutButton';

const MAX_IMAGE_MB = 10;
const ROTATIONS = [-3, 2, -2, 3, -1, 2];

function isValidImageUrl(url: string): boolean {
  return url.startsWith('https://') || url.startsWith('http://') || url.startsWith('/');
}

export function VelvetBirthdayCreator() {
  const router = useRouter();
  const [form, setForm] = useState<SurpriseConfig>(() => ({
    ...DEFAULT_SURPRISE,
    balloons: DEFAULT_SURPRISE.balloons.map((b) => ({ ...b })),
    memories: DEFAULT_SURPRISE.memories.map((m) => ({ ...m })),
  }));

  const [manualUrl, setManualUrl] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [manualCaption, setManualCaption] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [createdUrl, setCreatedUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [priceINR, setPriceINR] = useState(149);

  useEffect(() => {
    fetch('/api/catalog-settings', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const live =
          data?.settings?.['velvet-midnight-birthday']?.priceINR ??
          data?.['velvet-midnight-birthday']?.priceINR;
        if (typeof live === 'number' && live > 0) setPriceINR(live);
      })
      .catch(() => {});
  }, []);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  const handleNavigate = (page: AppPage, sectionId?: string) => {
    if (page === 'home') router.push(sectionId ? `/#${sectionId}` : '/');
    else if (page === 'templates') router.push('/templates');
    else if (page === 'login') router.push('/login');
    else router.push('/create');
  };

  const updateBalloon = (index: number, note: string) => {
    setForm((prev) => ({
      ...prev,
      balloons: prev.balloons.map((b, i) => (i === index ? { ...b, note } : b)),
    }));
  };

  const updateMemory = (index: number, patch: Partial<MemoryItem>) => {
    setForm((prev) => ({
      ...prev,
      memories: prev.memories.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }));
  };

  const removeMemory = (index: number) => {
    setForm((prev) => ({
      ...prev,
      memories: prev.memories.filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setError('');

    if (!cloudName || !uploadPreset) {
      setError(
        'Cloudinary keys (.env.local) set nahi hain. Abhi neeche Direct Photo URL se image add kar sakte hain.'
      );
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const added: MemoryItem[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) {
          throw new Error('Please sirf image files upload karein.');
        }
        if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
          throw new Error(`Image ${MAX_IMAGE_MB}MB se chhoti rakhein.`);
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.secure_url) {
          throw new Error(data?.error?.message || 'Cloudinary upload failed.');
        }

        const fallbackTitle = file.name.replace(/\.[^/.]+$/, '').slice(0, 40) || 'Sweet Memory';
        added.push({
          id: `mem-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          title: fallbackTitle,
          date: '',
          caption: uploadCaption.trim(),
          kind: 'photo',
          image: String(data.secure_url),
          rotation: ROTATIONS[(form.memories.length + i) % ROTATIONS.length],
        });
      }

      setForm((prev) => ({
        ...prev,
        memories: [...prev.memories, ...added],
      }));
      setUploadCaption('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload me error aaya.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddManualUrl = () => {
    setError('');
    const trimmedUrl = manualUrl.trim();
    if (!trimmedUrl) return;
    if (!isValidImageUrl(trimmedUrl)) {
      setError('Valid image URL dalein (https://... ya /assets/...).');
      return;
    }

    const newItem: MemoryItem = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: manualTitle.trim() || 'Sweet Memory',
      date: '',
      caption: manualCaption.trim(),
      kind: 'photo',
      image: trimmedUrl,
      rotation: ROTATIONS[form.memories.length % ROTATIONS.length],
    };

    setForm((prev) => ({
      ...prev,
      memories: [...prev.memories, newItem],
    }));
    setManualUrl('');
    setManualTitle('');
    setManualCaption('');
  };

  const validateForm = () => {
    setError('');
    setCreatedUrl('');
    if (uploading) {
      setError('Photo upload complete hone do pehle.');
      return false;
    }
    if (!form.recipientName.trim() || !form.senderName.trim()) {
      setError('Recipient and sender name are required.');
      return false;
    }
    return true;
  };

  const submitWish = async (orderId?: string) => {
    setSaving(true);
    setError('');
    try {
      const cleanedMemories: MemoryItem[] = form.memories.map((m) => ({
        ...m,
        title: m.title.trim(),
        date: m.date.trim(),
        caption: m.caption.trim(),
        quoteText: m.quoteText?.trim(),
      }));

      const payload: SurpriseConfig = {
        ...form,
        recipientName: form.recipientName.trim(),
        senderName: form.senderName.trim() || 'Someone special',
        headline: `Happy Birthday, ${form.recipientName.trim()}`,
        letterSalutation: form.letterSalutation.trim() || `My dearest ${form.recipientName.trim()},`,
        memories: cleanedMemories,
      };

      const photoList = cleanedMemories
        .filter((m) => m.kind === 'photo' && m.image)
        .map((m) => ({
          url: m.image as string,
          caption: m.caption || m.title,
        }));

      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          orderId,
          templateSlug: 'velvet-midnight-birthday',
          occasion: 'birthday',
          customData: payload,
          photos: photoList,
          config: {
            welcomeTitle: payload.headline,
            partnerName: payload.recipientName,
            senderName: payload.senderName,
            letterSalutation: payload.letterSalutation,
            letterParagraphs: payload.letterBody.split(/\n{2,}/).filter(Boolean),
            letterSignature: `${payload.letterSignOff} ${payload.senderName}`,
            finalHeading: payload.headline,
            finalMessage: payload.bonusBalloonNote,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Could not save wish.');
        return;
      }

      const fullUrl = `${window.location.origin}${data.url}`;
      setCreatedUrl(fullUrl);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
  };

  const handleCopy = async () => {
    if (!createdUrl) return;
    try {
      await navigator.clipboard.writeText(createdUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="create" onNavigate={handleNavigate} />

      <main className="mx-auto max-w-4xl px-6 py-10 md:py-14">
        <button
          type="button"
          onClick={() => router.push('/templates')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Templates
        </button>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-line)] pb-6">
          <div>
            <p className="text-sm font-medium text-[var(--color-accent)]">Velvet Midnight Birthday</p>
            <h1 className="font-display mt-1 text-3xl font-medium tracking-tight sm:text-4xl">
              Personalize your birthday surprise
            </h1>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Add names, passcode, balloon notes, memory photos, and your wax-seal letter.
            </p>
          </div>
          <a
            href="https://ishq-birthday-ananya.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--color-surface)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview Demo
          </a>
        </div>

        {createdUrl && (
          <div className="mt-6 rounded-lg border border-[var(--color-accent)]/40 bg-[var(--color-blush)] p-5">
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              Your Velvet Midnight Birthday link is ready!
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                type="text"
                readOnly
                value={createdUrl}
                className="flex-1 min-w-[220px] rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-2 font-mono text-xs text-[var(--color-ink)]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-ink)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--color-accent)] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <a
                href={createdUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-accent)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--color-accent-hover)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Wish
              </a>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-6 sm:p-8"
        >
          {/* Names */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--color-muted)]">Recipient Name</label>
              <input
                type="text"
                required
                value={form.recipientName}
                onChange={(e) => setForm((p) => ({ ...p, recipientName: e.target.value }))}
                className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-muted)]">Your Name</label>
              <input
                type="text"
                required
                value={form.senderName}
                onChange={(e) => setForm((p) => ({ ...p, senderName: e.target.value }))}
                className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
          </div>

          {/* Age & Lock */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--color-muted)]">Birthday Age</label>
              <input
                type="text"
                maxLength={3}
                value={form.birthdayAge}
                onChange={(e) => setForm((p) => ({ ...p, birthdayAge: e.target.value }))}
                className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-muted)]">Passcode Lock</label>
              <label className="mt-2.5 flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.lockEnabled}
                  onChange={(e) => setForm((p) => ({ ...p, lockEnabled: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                Enable secret code
              </label>
            </div>
          </div>

          {form.lockEnabled && (
            <div className="space-y-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--color-muted)]">Secret Passcode</label>
                  <input
                    type="text"
                    maxLength={12}
                    value={form.passcode}
                    onChange={(e) => setForm((p) => ({ ...p, passcode: e.target.value }))}
                    className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2.5 text-sm font-mono focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--color-muted)]">Passcode Hint</label>
                  <input
                    type="text"
                    value={form.passcodeHint}
                    onChange={(e) => setForm((p) => ({ ...p, passcodeHint: e.target.value }))}
                    className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
              </div>
              <p className="text-xs text-[var(--color-muted)]">
                Shared wish link pe sirf hint dikhega — secret code hidden rahega.
              </p>
            </div>
          )}

          {/* Built-in Cake Flavor Picker */}
          <div>
            <p className="text-xs font-medium text-[var(--color-muted)]">
              Default Cake (built-in designs)
            </p>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {CAKE_OPTIONS.map((cake) => {
                const active = form.defaultCake === cake.id;
                return (
                  <button
                    key={cake.id}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, defaultCake: cake.id as CakeFlavorId }))}
                    className={`overflow-hidden rounded-lg border text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/20 bg-[var(--color-blush)]/40'
                        : 'border-[var(--color-line)] bg-[var(--color-canvas)] hover:border-[var(--color-muted)]'
                    }`}
                  >
                    <img
                      src={cake.image}
                      alt={cake.name}
                      className="h-24 w-full object-cover"
                    />
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-[var(--color-ink)]">{cake.name}</p>
                      <p className="text-[11px] text-[var(--color-muted)] line-clamp-1">{cake.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Memory Photos Upload */}
          <div className="space-y-4 border-t border-[var(--color-line)] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[var(--color-ink)]">
                  Memory Photos ({form.memories.length})
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Upload your own photos for the polaroid stack stage.
                </p>
              </div>
              <span className="text-xs text-[var(--color-muted)]">
                {cloudName && uploadPreset ? 'Cloudinary Ready' : 'Direct URL mode active'}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-center gap-2 rounded-md border border-dashed border-[var(--color-accent)]/60 bg-[var(--color-blush)]/40 px-4 py-3 text-xs font-medium text-[var(--color-accent)] hover:bg-[var(--color-blush)] cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={uploadCaption}
                onChange={(e) => setUploadCaption(e.target.value)}
                placeholder="Caption for uploaded photos (optional)"
                className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div className="grid gap-2 sm:grid-cols-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-3">
              <input
                type="url"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                placeholder="Direct image URL (https://...)"
                className="sm:col-span-2 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-2 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--color-ink)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--color-accent)] cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Add Photo
              </button>
              <input
                type="text"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="Memory title (optional)"
                className="rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-2 text-xs focus:border-[var(--color-accent)] focus:outline-none"
              />
              <input
                type="text"
                value={manualCaption}
                onChange={(e) => setManualCaption(e.target.value)}
                placeholder="Memory caption (optional)"
                className="sm:col-span-2 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-2 text-xs focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            {form.memories.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {form.memories.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-3"
                  >
                    {item.kind === 'photo' && item.image ? (
                      <img
                        src={item.image}
                        alt={item.title || `Memory ${idx + 1}`}
                        className="h-20 w-20 shrink-0 rounded-md object-cover border border-[var(--color-line)]"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md border border-[var(--color-line)] bg-[var(--color-blush)]/60 text-xs font-medium text-[var(--color-accent)]">
                        Quote
                      </div>
                    )}

                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateMemory(idx, { title: e.target.value })}
                          placeholder="Title"
                          className="w-full rounded border border-[var(--color-line)] bg-[var(--color-paper)] px-2 py-1 text-xs font-medium focus:border-[var(--color-accent)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeMemory(idx)}
                          aria-label="Remove memory"
                          className="rounded p-1 text-[var(--color-muted)] hover:bg-[var(--color-blush)] hover:text-[var(--color-accent)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.date}
                        onChange={(e) => updateMemory(idx, { date: e.target.value })}
                        placeholder="Date (e.g. Oct 2026)"
                        className="w-full rounded border border-[var(--color-line)] bg-[var(--color-paper)] px-2 py-1 text-xs focus:border-[var(--color-accent)] focus:outline-none"
                      />
                      {item.kind === 'photo' ? (
                        <input
                          type="text"
                          value={item.caption}
                          onChange={(e) => updateMemory(idx, { caption: e.target.value })}
                          placeholder="Caption"
                          className="w-full rounded border border-[var(--color-line)] bg-[var(--color-paper)] px-2 py-1 text-xs focus:border-[var(--color-accent)] focus:outline-none"
                        />
                      ) : (
                        <input
                          type="text"
                          value={item.quoteText || ''}
                          onChange={(e) => updateMemory(idx, { quoteText: e.target.value })}
                          placeholder="Quote text"
                          className="w-full rounded border border-[var(--color-line)] bg-[var(--color-paper)] px-2 py-1 text-xs focus:border-[var(--color-accent)] focus:outline-none"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Balloons */}
          <div>
            <p className="text-xs font-medium text-[var(--color-muted)]">6 Balloon Secret Notes</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {form.balloons.map((b, idx) => (
                <input
                  key={b.id}
                  type="text"
                  value={b.note}
                  onChange={(e) => updateBalloon(idx, e.target.value)}
                  placeholder={`Balloon ${idx + 1} note`}
                  className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                />
              ))}
            </div>
          </div>

          {/* Letter */}
          <div>
            <label className="block text-xs font-medium text-[var(--color-muted)]">Wax-Seal Letter Body</label>
            <textarea
              rows={5}
              value={form.letterBody}
              onChange={(e) => setForm((p) => ({ ...p, letterBody: e.target.value }))}
              className="mt-1.5 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm leading-relaxed focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-[var(--color-blush)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-accent)]">
              {error}
            </p>
          )}

          {saving && (
            <p className="text-center text-xs text-[var(--color-muted)]">Generating link...</p>
          )}
          <RazorpayCheckoutButton
            templateSlug="velvet-midnight-birthday"
            templateTitle="Velvet Midnight Birthday"
            priceINR={priceINR}
            prefillName={form.senderName.trim()}
            onBeforePay={validateForm}
            onPaid={async (orderId) => {
              await submitWish(orderId);
            }}
          />
        </form>
      </main>
    </div>
  );
}