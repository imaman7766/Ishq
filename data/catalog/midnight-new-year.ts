import type { GiftTemplate } from '../types';

export const midnightNewYearTemplate: GiftTemplate = {
  id: 'midnight-new-year',
  slug: 'midnight-new-year',
  title: 'Midnight New Year',
  category: 'Festivals',
  status: 'live',
  priceINR: 299,
  originalPriceINR: 499,
  stagesCount: 5,
  deliveryLabel: 'Instant shareable link',
  isFeatured: true,
  summary:
    'Two-in-one midnight fireworks New Year wish with Partner and Everyone modes, live countdown, gold-dust worry release, highlight cards, word-of-the-year toast, and a downloadable keepsake card.',
  includes: [
    'Switchable mode: For Partner or For Everyone',
    'Auto-updating New Year countdown & tap-for-fireworks sky',
    'Let-go gold-dust release ritual',
    '3 highlight chapters with champagne & rooftop photography',
    'Word-of-the-year toast & typewriter letter finale',
    'Downloadable PNG keepsake card',
  ],
  imageUrl: '/assets/images/new-year/newyear_skyline_fireworks_1798718483059.jpg',
  imageAlt: 'Golden midnight fireworks glowing over a city skyline for New Year',
  livePreviewUrl: '/demo/midnight-new-year?embed=1',
  theme: {
    canvas: '#070605',
    surface: '#14100b',
    ink: '#f8f2e4',
    muted: '#c7b9a1',
    accent: '#e5a948',
    accentText: '#161108',
    border: '#3a2d1b',
    envelope: '#1b1510',
    balloonColors: ['#fce7b2', '#e5a948', '#ffffff', '#ffad85'],
  },
  defaultMusicTrack: 'starlight-chime',
  defaultPhotos: [
    {
      url: '/assets/images/new-year/newyear_skyline_fireworks_1798718483059.jpg',
      caption: 'Midnight skyline fireworks',
    },
    {
      url: '/assets/images/new-year/newyear_champagne_sparklers_1798718145123.jpg',
      caption: 'Sparklers at twelve',
    },
    {
      url: '/assets/images/new-year/newyear_fireworks_rooftop_1798718144755.jpg',
      caption: 'Rooftop celebration',
    },
  ],
  defaultConfig: {
    welcomeTitle: 'Happy New Year',
    partnerName: 'Aanya',
    senderName: 'Aarav',
    balloonWords: ['Peace', 'Love', 'Growth', 'Joy'],
    reasons: [
      { tab: 'I', title: 'The laughs', text: 'Every small moment that carried the year.' },
      { tab: 'II', title: 'Quiet wins', text: 'Showing up and growing through every week.' },
      { tab: 'III', title: 'New sky', text: 'Fresh mornings, bold plans, and better days.' },
      { tab: 'IV', title: 'Together', text: 'Stepping into a brighter chapter ahead.' },
    ],
    letterSalutation: 'Hey you,',
    letterParagraphs: [
      'Thank you for being a part of this year.',
      'May this new year be extraordinarily kind to you.',
    ],
    letterSignature: 'Warmest wishes, Aarav',
    finalHeading: 'Cheers to the New Year',
    finalMessage: 'Wishing you peace, big laughs, good health, and everything you hoped for.',
  },
};
