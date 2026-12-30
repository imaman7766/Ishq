export type CurrencyCode = 'INR' | 'USD' | 'PKR' | 'GBP';

export type OccasionCategory =
  | 'All'
  | 'Birthday'
  | 'Anniversary'
  | 'Love & Proposal'
  | 'Festivals'
  | 'Friendship';

export type TemplateStatus = 'live' | 'coming_soon';

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromUSD: number;
  roundTo: number;
}

export interface WishReason {
  tab: string;
  title: string;
  text: string;
}

export interface WishPhoto {
  url: string;
  caption: string;
}

export interface WishConfig {
  welcomeTitle: string;
  partnerName: string;
  senderName: string;
  balloonWords: [string, string, string, string];
  reasons: WishReason[];
  letterSalutation: string;
  letterParagraphs: string[];
  letterSignature: string;
  finalHeading: string;
  finalMessage: string;
}

export type MusicPresetId = 'none' | 'music-box' | 'warm-piano' | 'starlight-chime';

export interface MusicPreset {
  id: MusicPresetId;
  label: string;
  notes: number[];
  intervalMs: number;
}

export interface GiftTemplate {
  id: string;
  slug: string;
  title: string;
  category: Exclude<OccasionCategory, 'All'>;
  status: TemplateStatus;
  priceINR: number;
  originalPriceINR?: number | null;
  stagesCount: number;
  deliveryLabel: string;
  isFeatured?: boolean;
  summary: string;
  includes: string[];
  imageUrl: string | null;
  imageAlt: string;
  livePreviewUrl?: string;
  theme: {
    canvas: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentText: string;
    border: string;
    envelope: string;
    balloonColors: [string, string, string, string];
  };
  defaultConfig: WishConfig;
  defaultMusicTrack: MusicPresetId;
  defaultPhotos: WishPhoto[];
}

export interface PricingTier {
  id: string;
  name: string;
  summary: string;
  priceINR: number;
  priceSuffix: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}