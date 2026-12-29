'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { LoginPage } from '../../components/LoginPage';
import { AppPage } from '../../types/store';

function LoginRouteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [toast, setToast] = useState<string | null>(null);

  const rawNext = searchParams.get('next') || '/';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleNavigate = (page: AppPage, sectionId?: string) => {
    if (page === 'home') {
      router.push(sectionId ? `/#${sectionId}` : '/');
    } else if (page === 'templates') {
      router.push('/templates');
    } else if (page === 'login') {
      router.push('/login');
    } else {
      router.push('/create');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="login" onNavigate={handleNavigate} />
      <main>
        <LoginPage
          onBackHome={() => router.push('/')}
          onSuccessToast={setToast}
          onAuthSuccess={() => {
            window.setTimeout(() => {
              router.push(safeNext);
              router.refresh();
            }, 350);
          }}
        />
      </main>
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-md bg-[var(--color-ink)] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function LoginRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-canvas)]" />}>
      <LoginRouteContent />
    </Suspense>
  );
}