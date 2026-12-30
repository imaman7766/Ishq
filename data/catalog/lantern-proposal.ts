import type { GiftTemplate } from '../types';

export const lanternProposalTemplate: GiftTemplate = {
  id: 'lantern-proposal',
  slug: 'lantern-proposal',
  title: 'Under the Lanterns',
  category: 'Love & Proposal',
  status: 'live',
  priceINR: 249,
  stagesCount: 8,
  deliveryLabel: 'Instant shareable link',
  isFeatured: true,
  summary:
    'A midnight sapphire proposal journey with floating sky lanterns, a secret lock, playful quiz, flip-card reasons, scratch reveal, lantern wish, runaway No button, and a keepsake love letter.',
  includes: [
    'Secret passcode lock with custom hint',
    '2-question playful warm-up quiz',
    '6 flip-card reasons why you love them',
    'Scratch reveal & floating lantern wish',
    'Runaway "No" button & downloadable keepsake card',
    'Typewriter love letter finale',
  ],
  imageUrl: '/assets/images/proposal/proposal_ring_candles_1798590096742.jpg',
  imageAlt: 'Warm glowing proposal ring surrounded by candles at night',
  livePreviewUrl: '/demo/lantern-proposal?embed=1',
  theme: {
    canvas: '#050a18',
    surface: '#0b1633',
    ink: '#fdf6e9',
    muted: '#b8c6e6',
    accent: '#f0b44e',
    accentText: '#16100a',
    border: '#20305a',
    envelope: '#102046',
    balloonColors: ['#ffd98e', '#f5b853', '#ff9e5e', '#b8d4ff'],
  },
  defaultMusicTrack: 'starlight-chime',
  defaultPhotos: [
    {
      url: '/assets/images/proposal/proposal_ring_candles_1798590096742.jpg',
      caption: 'The quiet question',
    },
    {
      url: '/assets/images/proposal/proposal_holding_hands_1798590097847.jpg',
      caption: 'Always holding on',
    },
  ],
  defaultConfig: {
    welcomeTitle: 'I saved a quiet sky just for you',
    partnerName: 'Mahi',
    senderName: 'Prince',
    balloonWords: ['You', 'Me', 'Always', 'Forever'],
    reasons: [
      { tab: '01', title: 'Your Voice', text: 'How calm everything feels the moment I hear you.' },
      { tab: '02', title: 'Your Kindness', text: 'The gentle way you care without making it loud.' },
      { tab: '03', title: 'Your Laugh', text: 'That half-second laugh you try to hide.' },
      { tab: '04', title: 'Everyday Magic', text: 'How boring errands turn into favorite memories.' },
    ],
    letterSalutation: 'My dearest Mahi,',
    letterParagraphs: [
      'Thank you for walking into my life the way you did.',
      'This is only the beginning of our favorite chapter.',
    ],
    letterSignature: 'Always and only yours, Prince',
    finalHeading: 'Will you be mine?',
    finalMessage: 'For every slow morning, sunset drive, and silly laugh ahead.',
  },
};