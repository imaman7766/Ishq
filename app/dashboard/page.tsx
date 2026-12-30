'use client';
import { Check, Copy, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { AppPage } from '../../types/store';

interface MyWishItem {
  id: string;
  slug: string;
  templateSlug: string;
  occasion: string;
  title: string;
  recipientName: string;
  createdAt: string | null;
  url: string;
}

const TEMPLATE_LABELS: Record<string, string> = {
  'velvet-midnight-birthday': 'Velvet Midnight Birthday',
  'lantern-proposal': 'Under the Lanterns',
  'signature-birthday-wish': 'Signature Birthday Wish',
};
export default function DashboardPage() {
  const router = useRouter();
  const [wishes, setWishes] = useState<MyWishItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleNavigate = (page: AppPage, sectionId?: string) => {
    if (page === 'home') router.push(sectionId ? `/#${sectionId}` : '/');
    else if (page === 'templates') router.push('/templates');
    else if (page === 'login') router.push('/login');
    else router.push('/create');
  };

  useEffect(() => {
    let active = true;
    fetch('/api/my-wishes', { credentials: 'include' })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace('/login?next=/dashboard');
          return null;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || 'Could not load wishes.');
        return data;
      })
      .then((data) => {
        if (!active || !data) return;
        setWishes(Array.isArray(data.wishes) ? data.wishes : []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Something went wrong.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const handleCopy = async (item: MyWishItem) => {
    const fullUrl = `${window.location.origin}${item.url}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError('');
    try {
      const res = await fetch(`/api/my-wishes/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'Could not delete wish.');
      }
      setWishes((prev) => prev.filter((w) => w.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="home" onNavigate={handleNavigate} />

      <main className="mx-auto max-w-5xl px-6 py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-line)] pb-6">
          <div>
            <p className="text-sm font-medium text-[var(--color-accent)]">Your Account</p>
            <h1 className="font-display mt-1 text-3xl font-medium tracking-tight sm:text-4xl">
              My Wishes
            </h1>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Access, copy, open, or remove any wish link you created.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push('/templates')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Wish
          </button>
        </div>

        {error && (
          <p className="mt-6 rounded-md bg-[var(--color-blush)] px-4 py-3 text-sm text-[var(--color-accent)]">
            {error}
          </p>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-[var(--color-muted)]">
            Loading your wishes...
          </div>
        ) : wishes.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-10 text-center">
            <p className="font-display text-2xl font-medium">No wishes yet</p>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Pick a template and create your first surprise link.
            </p>
            <button
              type="button"
              onClick={() => router.push('/templates')}
              className="mt-6 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
            >
              Browse Templates
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {wishes.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5"
              >
                <div>
                  <p className="text-xs font-medium text-[var(--color-accent)]">
                    {TEMPLATE_LABELS[item.templateSlug] || item.templateSlug}
                  </p>
                  <h2 className="font-display mt-1 text-xl font-medium text-[var(--color-ink)]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">
                    For {item.recipientName}
                    {item.createdAt
                      ? ` · ${new Date(item.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}`
                      : ''}
                  </p>
                  <p className="mt-3 rounded border border-[var(--color-line)] bg-[var(--color-canvas)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-muted)] truncate">
                    {item.url}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-ink)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--color-accent)] cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === item.id ? 'Copied' : 'Copy Link'}
                  </button>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open
                  </a>

                  {confirmDeleteId === item.id ? (
                    <div className="ml-auto flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        className="rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer disabled:opacity-60"
                      >
                        {deletingId === item.id ? '...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md border border-[var(--color-line)] px-2.5 py-1.5 text-xs text-[var(--color-muted)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label="Delete wish"
                      className="ml-auto rounded-md p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-blush)] hover:text-[var(--color-accent)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}