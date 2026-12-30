'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Header } from './Header';
import type { AppPage } from '../types/store';

interface PolicyShellProps {
  eyebrow: string;
  title: string;
  updatedAt?: string;
  children: React.ReactNode;
}

export function PolicyShell({
  eyebrow,
  title,
  updatedAt = 'December 2026',
  children,
}: PolicyShellProps) {
  const router = useRouter();

  const handleNavigate = (page: AppPage, sectionId?: string) => {
    if (page === 'home') router.push(sectionId ? `/#${sectionId}` : '/');
    else if (page === 'templates') router.push('/templates');
    else if (page === 'login') router.push('/login');
    else router.push('/create');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="home" onNavigate={handleNavigate} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 md:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <p className="mt-6 text-sm font-medium text-[var(--color-accent)]">{eyebrow}</p>
        <h1 className="font-display mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-xs text-[var(--color-muted)]">Last updated: {updatedAt}</p>

        <div className="mt-8 space-y-7 border-t border-[var(--color-line)] pt-8 text-sm leading-relaxed text-[var(--color-muted)] [&_h2]:font-sans [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-[var(--color-ink)] [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
          {children}
        </div>
      </main>

      <footer className="border-t border-[var(--color-line)] bg-[var(--color-paper)] py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-[var(--color-muted)]">
          <p>© 2026 Ishq. All rights reserved.</p>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/#pricing" className="hover:text-[var(--color-ink)]">Pricing</Link>
            <Link href="/privacy" className="hover:text-[var(--color-ink)]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[var(--color-ink)]">Terms & Conditions</Link>
            <Link href="/refund" className="hover:text-[var(--color-ink)]">Refund Policy</Link>
            <Link href="/contact" className="hover:text-[var(--color-ink)]">Contact Us</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}