import { GiftTemplate } from '../types';

export const velvetMidnightBirthday: GiftTemplate = {
  id: 'velvet-midnight-birthday',
  slug: 'velvet-midnight-birthday',
  title: 'Velvet Midnight Birthday',
  category: 'Birthday',
  status: 'live',
  priceUSD: 9,
  stagesCount: 8,
  deliveryLabel: 'Instant link',
  isFeatured: true,
  summary:
    'A dark starry birthday surprise with a secret passcode gate, fairy lights reveal, 6 balloon notes, cake picker with number candles, polaroid memory deck, and wax-seal letter.',
  includes: [
    'Secret passcode lock screen with hint',
    'Turn-on-lights fairy garland reveal',
    '6 popping balloons with hidden notes',
    '3-flavor cake picker & number candles',
    'Stacked polaroid photo memories',
    'Typewriter wax-seal letter finale',
  ],
  imageUrl: '/assets/images/velvet-birthday/birthday_hero_table_1798443884639.jpg',
  imageAlt: 'Candlelit midnight velvet birthday cake table setup',
  livePreviewUrl: 'https://ishq-birthday-ananya.vercel.app/',
  theme: {
    canvas: '#140818',
    surface: '#24122b',
    ink: '#fff6f8',
    muted: '#d8b8c4',
    accent: '#e84c7c',
    accentText: '#ffffff',
    border: '#3f2149',
    envelope: '#2c1433',
    balloonColors: ['#e84c7c', '#c9386b', '#f28aa7', '#f0b27a'],
  },
  defaultConfig: {
    welcomeTitle: 'Happy Birthday, Mahi',
    partnerName: 'Mahi',
    senderName: 'Prince',
    balloonWords: ['Warm', 'Bright', 'Kind', 'Mine'],
    reasons: [
      { tab: 'Smile', title: 'Your laugh', text: 'Still my favorite sound in the world.' },
      { tab: 'Calm', title: 'Quiet magic', text: 'You make ordinary days feel warm.' },
      { tab: 'Calls', title: 'Midnight talks', text: 'Thank you for every sweet call.' },
      { tab: 'Always', title: 'Every sunset', text: 'Looks better shared with you.' },
    ],
    letterSalutation: 'My dearest Mahi,',
    letterParagraphs: [
      'I tucked a few small moments, quiet wishes, and our favorite memories into one page made just for you.',
    ],
    letterSignature: 'Always yours, Prince',
    finalHeading: 'Happy Birthday',
    finalMessage: 'Here is to another year of us.',
  },
  defaultMusicTrack: 'music-box',
  defaultPhotos: [
    {
      url: '/assets/images/velvet-birthday/memory_sunset_walk_1798443885599.jpg',
      caption: 'The Evening Walk',
    },
    {
      url: '/assets/images/velvet-birthday/memory_coffee_date_1798443888755.jpg',
      caption: 'Corner Table for Two',
    },
  ],
};