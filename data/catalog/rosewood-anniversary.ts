import { GiftTemplate } from '../types';

export const rosewoodAnniversary: GiftTemplate = {
  id: 'rosewood-anniversary',
  slug: 'rosewood-anniversary',
  title: 'Rosewood Anniversary Story',
  category: 'Anniversary',
  status: 'coming_soon',
  priceINR: 299,
  stagesCount: 6,
  deliveryLabel: 'Instant link',
  isFeatured: true,
  summary:
    'A poetic keepsake built for milestones—featuring warm rosewood tones, custom balloon reveal words, four relationship chapters, and a wax-sealed anniversary note.',
  includes: [
    'Rosewood & cream editorial palette',
    '4 milestone reasons tabs',
    'Interactive envelope love letter',
    'Gift box reveal with photo slider',
  ],
  imageUrl: '/assets/images/template_anniversary_rose_1798350708269.jpg',
  imageAlt:
    'Overhead studio photo of a smartphone on textured cotton paper displaying a rosewood sunset couple silhouette memory frame with dried eucalyptus',
  theme: {
    canvas: '#FAF3F2',
    surface: '#F0E1DF',
    ink: '#29171B',
    muted: '#6D4F54',
    accent: '#9B2640',
    accentText: '#FFFFFF',
    border: '#E3CCCB',
    envelope: '#EED6D4',
    balloonColors: ['#9B2640', '#B84A62', '#C97B8A', '#7F1D33'],
  },
  defaultConfig: {
    welcomeTitle: 'Two Years of Quiet Magic',
    partnerName: 'Meera',
    senderName: 'Kabir',
    balloonWords: ['Always', 'grateful', 'for', 'us'],
    reasons: [
      {
        tab: 'Year 1',
        title: 'Our First Long Drive',
        text: 'We missed the highway turn twice and never minded a single extra mile.',
      },
      {
        tab: 'Home',
        title: 'Kitchen Experiments',
        text: 'Slightly burnt pasta, playlist turned all the way up, best dinners ever.',
      },
      {
        tab: 'Patience',
        title: 'How You Listen',
        text: 'You notice small shifts before I even put them into words.',
      },
      {
        tab: 'Ahead',
        title: 'Still Choosing You',
        text: 'Every season feels steadier and brighter with you beside me.',
      },
    ],
    letterSalutation: 'My dearest Meera,',
    letterParagraphs: [
      'Thank you for turning regular weekdays into something I genuinely look forward to.',
      'Here is to every shared playlist, quiet walk, and chapter waiting ahead of us.',
    ],
    letterSignature: 'With all my love, Kabir',
    finalHeading: 'Happy Anniversary, my heart',
    finalMessage: 'Every year with you is my favorite one so far.',
  },
  defaultMusicTrack: 'music-box',
  defaultPhotos: [
    {
      url: '/assets/images/template_anniversary_rose_1798350708269.jpg',
      caption: 'Sunset chapters we kept',
    },
    {
      url: '/assets/images/template_proposal_letter_1798350707393.jpg',
      caption: 'Letters written along the way',
    },
  ],
};