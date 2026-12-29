'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { PasswordSettingsCard } from '../../components/PasswordSettingsCard';
import { AppPage } from '../../types/store';

export default function SettingsPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (!active) return;
        if (!data?.user) {
          router.replace('/login?next=/settings');
        } else {
          setReady(true);
        }
      })
      .catch(() => {
        if (active) router.replace('/login?next=/settings');
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleNavigate = (page: AppPage, sectionId?: string) => {
    if (page === 'home') router.push(sectionId ? `/#${sectionId}` : '/');
    else if (page === 'templates') router.push('/templates');
    else if (page === 'login') router.push('/login');
    else router.push('/create');
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="home" onNavigate={handleNavigate} />

      <main className="mx-auto max-w-3xl px-6 py-10 md:py-14">
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Wishes
        </button>

        <div className="mt-5 border-b border-[var(--color-line)] pb-6">
          <p className="text-sm font-medium text-[var(--color-accent)]">Your Account</p>
          <h1 className="font-display mt-1 text-3xl font-medium tracking-tight sm:text-4xl">
            Password &amp; Security
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Set a password for email login or update your existing password.
          </p>
        </div>

        {ready ? (
          <PasswordSettingsCard />
        ) : (
          <div className="py-12 text-center text-sm text-[var(--color-muted)]">
            Loading account...
          </div>
        )}
      </main>
    </div>
  );
}