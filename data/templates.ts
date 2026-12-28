import {
  CurrencyCode,
  CurrencyConfig,
  FaqItem,
  MusicPreset,
  OccasionCategory,
  PricingTier,
} from './types';

export * from './types';
export { GIFT_TEMPLATES } from './catalog';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', label: 'INR ₹', symbol: '₹', rateFromUSD: 35, roundTo: 10 },
  USD: { code: 'USD', label: 'USD $', symbol: '$', rateFromUSD: 1, roundTo: 1 },
  PKR: { code: 'PKR', label: 'PKR Rs', symbol: 'Rs ', rateFromUSD: 130, roundTo: 50 },
  GBP: { code: 'GBP', label: 'GBP £', symbol: '£', rateFromUSD: 0.85, roundTo: 1 },
};

export function formatPrice(amountUSD: number, currency: CurrencyCode): string {
  if (amountUSD === 0) return 'Free Starter';
  const cfg = CURRENCIES[currency];
  if (currency === 'USD') {
    return `${cfg.symbol}${amountUSD}`;
  }
  if (currency === 'GBP') {
    return `${cfg.symbol}${Math.max(1, Math.round(amountUSD * cfg.rateFromUSD))}`;
  }
  const raw = amountUSD * cfg.rateFromUSD;
  const rounded = Math.round(raw / cfg.roundTo) * cfg.roundTo;
  const adjusted = currency === 'INR' ? Math.max(249, rounded - 1) : Math.max(999, rounded - 1);
  return `${cfg.symbol}${adjusted.toLocaleString('en-US')}`;
}

export const MUSIC_PRESETS: MusicPreset[] = [
  { id: 'none', label: 'No Music', notes: [], intervalMs: 680 },
  {
    id: 'music-box',
    label: 'Romantic Music Box',
    notes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 880.0],
    intervalMs: 640,
  },
  {
    id: 'warm-piano',
    label: 'Warm Birthday Chime',
    notes: [392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 392.0],
    intervalMs: 720,
  },
  {
    id: 'starlight-chime',
    label: 'Midnight Starlight',
    notes: [440.0, 554.37, 659.25, 880.0, 739.99, 659.25, 554.37, 493.88],
    intervalMs: 780,
  },
];

export const HERO_IMAGE = '/assets/images/hero_digital_gift_showcase_1798350706060.jpg';

export const OCCASION_CATEGORIES: OccasionCategory[] = [
  'All',
  'Birthday',
  'Anniversary',
  'Love & Proposal',
  'Festivals',
  'Friendship',
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter Template',
    summary:
      'Create a complete interactive wish website yourself in minutes with a private shareable link.',
    priceUSD: 0,
    priceSuffix: 'always free',
    features: [
      'Access to starter live templates',
      'Custom names, balloon words & reasons',
      'Wax-sealed love letter & final message',
      'Instant mobile-friendly wish link',
    ],
    ctaLabel: 'Create Free Wish',
  },
  {
    id: 'edition',
    name: 'Signature Template',
    summary:
      'Unlock premium themed designs with richer editorial palettes, photo galleries, and custom soundtracks.',
    priceUSD: 9,
    priceSuffix: 'per template',
    features: [
      'Premium anniversary, proposal & festive themes',
      'Photo slider with custom captions',
      'Scheduled midnight unlock ready',
      'Human polish & preview review option',
    ],
    ctaLabel: 'Browse Templates',
    featured: true,
  },
  {
    id: 'studio',
    name: 'Custom Studio Build',
    summary:
      'For elaborate surprises, wedding stories, or a completely bespoke design built around your vision.',
    priceUSD: 35,
    priceSuffix: 'custom scope',
    features: [
      'One-of-a-kind art direction & layout',
      'Unlimited story sections & custom games',
      'Optional custom domain setup',
      'Direct WhatsApp revision support',
    ],
    ctaLabel: 'Plan Custom Design',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does the interactive wish flow work for the recipient?',
    answer:
      'Each template guides your recipient through personalized interactive screens—such as passcode gates, popping balloons, candle wishes, memory cards, and wax-sealed letters.',
  },
  {
    question: 'Can I add more templates to my Ishq platform later?',
    answer:
      'Yes. Each template lives in its own clean file inside data/catalog/. Add one new file and register it in data/catalog/index.ts—the Home page and Templates page filters update automatically.',
  },
  {
    question: 'Does the recipient need an app or account to open my link?',
    answer:
      'No. Every generated wish opens directly in any phone or desktop browser with zero installs or sign-ins.',
  },
  {
    question: 'How does background music work in the preview?',
    answer:
      'Built-in gentle chime presets play smoothly right in the browser without relying on missing MP3 files. You can also connect custom uploaded audio tracks later.',
  },
  {
    question: 'Can I edit my wish before sharing it?',
    answer:
      'Yes. Inside the Create Wish studio, the live mobile preview updates in real time so you can check spelling, messages, photos, and pacing before sharing your link.',
  },
  {
    question: 'Can I also connect MongoDB and Cloudinary from my repo?',
    answer:
      'Absolutely. The platform is built on Next.js, MongoDB, Mongoose, and Cloudinary so templates, saved wishes, and user accounts all live in one place.',
  },
];