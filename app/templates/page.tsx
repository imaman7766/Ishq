'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { LivePreviewModal } from '../../components/LivePreviewModal';
import { TemplatesPage } from '../../components/TemplatesPage';
import {
  CurrencyCode,
  GiftTemplate,
  OCCASION_CATEGORIES,
  OccasionCategory,
} from '../../data/templates';
import { AppPage } from '../../types/store';

function TemplatesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get('category');

  const initialCategory: OccasionCategory =
    rawCategory && OCCASION_CATEGORIES.includes(rawCategory as OccasionCategory)
      ? (rawCategory as OccasionCategory)
      : 'All';

  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [previewTemplate, setPreviewTemplate] = useState<GiftTemplate | null>(null);
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('ishq_notified_templates');
      if (saved) setNotifiedIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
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

  const handleUseTemplate = (template: GiftTemplate) => {
    router.push(`/create?template=${encodeURIComponent(template.slug)}`);
  };

  const handleNotifyToggle = (templateId: string) => {
    setNotifiedIds((prev) => {
      const exists = prev.includes(templateId);
      const next = exists ? prev.filter((id) => id !== templateId) : [...prev, templateId];
      try {
        window.localStorage.setItem('ishq_notified_templates', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      setToast(exists ? 'Notification removed.' : 'We will notify you when this template launches.');
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="templates" savedWishCount={0} onNavigate={handleNavigate} />

      <main>
        <TemplatesPage
          currency={currency}
          initialCategory={initialCategory}
          notifiedIds={notifiedIds}
          onCurrencyChange={setCurrency}
          onPreview={setPreviewTemplate}
          onUseTemplate={handleUseTemplate}
          onNotifyToggle={handleNotifyToggle}
          onOpenCreateBlank={() => router.push('/create')}
        />
      </main>

      <LivePreviewModal
        template={previewTemplate}
        currency={currency}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={handleUseTemplate}
      />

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

export default function TemplatesRoute() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--color-canvas)] px-6 py-24 text-center text-sm text-[var(--color-muted)]">
          Loading templates...
        </div>
      }
    >
      <TemplatesPageContent />
    </Suspense>
  );
}