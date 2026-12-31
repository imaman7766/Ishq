'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SignatureBirthdayTemplate } from './signature-birthday/SignatureBirthdayTemplate';
import { VelvetBirthdayTemplate } from './velvet-birthday/VelvetBirthdayTemplate';
import { LanternProposalTemplate } from './lantern-proposal/LanternProposalTemplate';
import { MidnightNewYearTemplate } from './midnight-new-year/MidnightNewYearTemplate';

const DEMO_SIGNATURE_WISH = {
  occasion: 'birthday',
  musicUrl: '',
  musicVolume: 0.45,
  photos: [
    {
      url: '/assets/images/template_birthday_editorial_1798350706552.jpg',
      caption: 'Golden candlelit birthday memories',
    },
  ],
  config: {
    welcomeTitle: 'Happy Birthday, My Love',
    partnerName: 'Mahi',
    senderName: 'Prince',
    balloonWords: ['You', 'are', 'my', 'Sunshine'],
    reasons: [
      { icon: '💖', tab: 'Smile', title: 'Your Smile', text: 'It brightens even my hardest days.' },
      { icon: '✨', tab: 'Kindness', title: 'Your Kind Heart', text: 'The way you care makes everything warmer.' },
      { icon: '🌸', tab: 'Vibe', title: 'Your Presence', text: 'Being around you feels like home.' },
      { icon: '🎶', tab: 'Moments', title: 'Little Moments', text: 'Every memory with you stays special.' },
    ],
    letterSalutation: 'Dearest Mahi,',
    letterParagraphs: [
      'From the moment you came into my life, every day has felt a little brighter.',
      'Thank you for being you and making these moments unforgettable.',
    ],
    letterSignature: 'Forever yours, Prince ❤️',
    finalHeading: 'Make a wish & keep smiling',
    finalMessage: 'Wishing you endless joy today and always.',
  },
};

interface DemoTemplateRendererProps {
  slug: string;
  embed?: boolean;
}

export function DemoTemplateRenderer({
  slug,
  embed = false,
}: DemoTemplateRendererProps) {
  let content: React.ReactNode = null;

  if (slug === 'signature-birthday-wish') {
    content = <SignatureBirthdayTemplate demoWish={DEMO_SIGNATURE_WISH} />;
  } else if (slug === 'velvet-midnight-birthday') {
    content = <VelvetBirthdayTemplate isDemo={true} />;
  } else if (slug === 'lantern-proposal') {
    content = <LanternProposalTemplate isDemo={true} />;
  } else if (slug === 'midnight-new-year') {
  content = <MidnightNewYearTemplate isDemo={true} />;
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