'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { VelvetBirthdayTemplate } from './velvet-birthday/VelvetBirthdayTemplate';
import { LanternProposalTemplate } from './lantern-proposal/LanternProposalTemplate';

interface DemoTemplateRendererProps {
  slug: string;
  embed?: boolean;
}

export function DemoTemplateRenderer({
  slug,
  embed = false,
}: DemoTemplateRendererProps) {
  let content: React.ReactNode = null;

  if (slug === 'velvet-midnight-birthday') {
    content = <VelvetBirthdayTemplate isDemo={true} />;
  } else if (slug === 'lantern-proposal') {
    content = <LanternProposalTemplate isDemo={true} />;
  }

  if (!content) return null;

  return (
    <>
      {content}
      {!embed && (
        <Link
          href={`/create?template=${encodeURIComponent(slug)}`}
          className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/75"
        >
          <span>Use this template</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </>
  );
}