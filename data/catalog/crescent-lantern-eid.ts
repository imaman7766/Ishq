import { GiftTemplate } from '../types';

export const crescentLanternEid: GiftTemplate = {
  id: 'crescent-lantern-eid',
  slug: 'crescent-lantern-eid',
  title: 'Crescent & Lantern Eid',
  category: 'Festivals',
  status: 'coming_soon',
  priceINR: 399,
  stagesCount: 6,
  deliveryLabel: 'Instant link',
  summary:
    'A serene teal-and-brass Eid greeting website for family, partners, or close friends—pairing warm wishes, family snapshots, and a gentle celebration reveal.',
  includes: [
    'Deep teal & brass lantern palette',
    'Custom greeting & family note',
    '4 festive memory tab slots',
    'Zero-app shareable mobile link',
  ],
  imageUrl: '/assets/images/template_eid_festive_1798350707588.jpg',
  imageAlt:
    'Overhead studio photo of a smartphone on sandstone showing a crescent moon and glowing brass lantern on deep teal background with olive leaves',
  theme: {
    canvas: '#12323A',
    surface: '#1A434D',
    ink: '#FAF4E8',
    muted: '#C2D4D6',
    accent: '#DFB668',
    accentText: '#12323A',
    border: '#2B5B66',
    envelope: '#1E4C57',
    balloonColors: ['#DFB668', '#B89146', '#4A8994', '#D4A857'],
  },
  defaultConfig: {
    welcomeTitle: 'Eid Mubarak With Love',
    partnerName: 'Sana & Family',
    senderName: 'Imran',
    balloonWords: ['Peace', 'warmth', 'and', 'blessings'],
    reasons: [
      {
        tab: 'Morning',
        title: 'Early Calm',
        text: 'The quiet excitement right before the whole house wakes up.',
      },
      {
        tab: 'Table',
        title: 'Shared Meals',
        text: 'Sweet dishes passed around until everyone is happily full.',
      },
      {
        tab: 'Calls',
        title: 'Across Distances',
        text: 'One warm message shrinks miles instantly.',
      },
      {
        tab: 'Prayers',
        title: 'Good Wishes',
        text: 'Health, laughter, and ease in every season ahead.',
      },
    ],
    letterSalutation: 'Warm Eid greetings,',
    letterParagraphs: [
      'May your home stay bright with laughter, generous tables, and peaceful evenings with the people you love most.',
      'Sending warmth across the distance until we celebrate in person again.',
    ],
    letterSignature: 'With prayers, Imran',
    finalHeading: 'Eid Mubarak to everyone at home',
    finalMessage: 'Wishing you a calm, joyful, and blessed celebration.',
  },
  defaultMusicTrack: 'starlight-chime',
  defaultPhotos: [
    {
      url: '/assets/images/template_eid_festive_1798350707588.jpg',
      caption: 'Warm lantern wishes across miles',
    },
  ],
};