import { GiftTemplate } from '../types';

export const signatureBirthdayWish: GiftTemplate = {
  id: 'signature-birthday-wish',
  slug: 'signature-birthday-wish',
  title: 'Golden Hour Birthday Wish',
  category: 'Birthday',
  status: 'live',
  priceUSD: 0,
  stagesCount: 6,
  deliveryLabel: 'Instant link',
  isFeatured: true,
  summary:
    'Your signature 6-stage interactive birthday website: playful welcome screen, 4 balloon pops, cake candle wish, 4 reasons tabs, sealed letter, and photo gift box.',
  includes: [
    '6 interactive surprise stages',
    '4 custom balloon pop words',
    'Blow-out cake candles animation',
    'Photo slider, music chime & confetti',
  ],
  imageUrl: '/assets/images/template_birthday_editorial_1798350706552.jpg',
  imageAlt:
    'Smartphone resting on pale travertine stone displaying a warm golden birthday photo collage interface beside a lit taper candle',
  livePreviewUrl: 'https://birthday-rho-seven-74.vercel.app/',
  theme: {
    canvas: '#FDF7F0',
    surface: '#F4E8D9',
    ink: '#281C14',
    muted: '#6E5849',
    accent: '#B5622B',
    accentText: '#FFFFFF',
    border: '#E7D5C1',
    envelope: '#EED8C2',
    balloonColors: ['#D47A45', '#B5622B', '#C9925C', '#9E5436'],
  },
  defaultConfig: {
    welcomeTitle: 'Happy Birthday, My Love',
    partnerName: 'Mahi',
    senderName: 'Prince',
    balloonWords: ['You', 'are', 'my', 'Sunshine'],
    reasons: [
      {
        tab: 'Smile',
        title: 'Your Smile',
        text: 'It effortlessly softens even my longest, most tiring days.',
      },
      {
        tab: 'Kindness',
        title: 'Your Kind Heart',
        text: 'The thoughtful way you care for people makes every room warmer.',
      },
      {
        tab: 'Vibe',
        title: 'Your Presence',
        text: 'Ordinary chai runs and quiet evenings feel like home with you.',
      },
      {
        tab: 'Moments',
        title: 'Little Moments',
        text: 'Every candid laugh and late-night conversation stays with me.',
      },
    ],
    letterSalutation: 'Dearest Mahi,',
    letterParagraphs: [
      'From the moment you came into my life, every ordinary week started feeling a little brighter.',
      'Thank you for being yourself, for keeping our inside jokes alive, and for turning small moments into memories worth keeping.',
    ],
    letterSignature: 'Forever yours, Prince',
    finalHeading: 'Make a wish & keep smiling',
    finalMessage: 'Wishing you calm mornings, loud laughter, and everything you quietly hope for.',
  },
  defaultMusicTrack: 'warm-piano',
  defaultPhotos: [
    {
      url: '/assets/images/template_birthday_editorial_1798350706552.jpg',
      caption: 'Golden candlelit birthday memories',
    },
    {
      url: '/assets/images/hero_digital_gift_showcase_1798350706060.jpg',
      caption: 'A sealed note made just for you',
    },
  ],
};