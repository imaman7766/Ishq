import { GiftTemplate } from '../types';

export const midnightConfession: GiftTemplate = {
  id: 'midnight-confession',
  slug: 'midnight-confession',
  title: 'Midnight Confession Letter',
  category: 'Love & Proposal',
  status: 'coming_soon',
  priceINR: 399,
  stagesCount: 6,
  deliveryLabel: 'Instant link',
  isFeatured: true,
  summary:
    'An intimate twilight design crafted for proposals and honest confessions—with a playful dodging "No" button, starlit tones, and a heartfelt envelope reveal.',
  includes: [
    'Deep twilight & champagne styling',
    'Playful dodging No button intro',
    '4 confession chapters & letter',
    'Final question & celebration burst',
  ],
  imageUrl: '/assets/images/template_proposal_letter_1798350707393.jpg',
  imageAlt:
    'Dark smartphone beside a textured ivory wax-sealed envelope and mauve silk ribbon showing a starry night sky glowing envelope illustration',
  theme: {
    canvas: '#1F2333',
    surface: '#2A3046',
    ink: '#F6F1EA',
    muted: '#BDC3D8',
    accent: '#D8A27A',
    accentText: '#1F2333',
    border: '#3C435E',
    envelope: '#323850',
    balloonColors: ['#D8A27A', '#A87C68', '#7C86B2', '#C9B29B'],
  },
  defaultConfig: {
    welcomeTitle: 'There Is Something I Saved',
    partnerName: 'Anaya',
    senderName: 'Rohan',
    balloonWords: ['Would', 'you', 'be', 'mine?'],
    reasons: [
      {
        tab: 'Notice',
        title: 'Little Details',
        text: 'You remember small stories nobody else ever keeps track of.',
      },
      {
        tab: 'Laughs',
        title: 'Inside Jokes',
        text: 'Half our conversations make zero sense to anyone else.',
      },
      {
        tab: 'Calm',
        title: 'Peaceful Energy',
        text: 'Talking to you makes even noisy weeks slow right down.',
      },
      {
        tab: 'Ask',
        title: 'One Honest Question',
        text: 'Let me take you out for coffee and proper conversation this Friday.',
      },
    ],
    letterSalutation: 'Dear Anaya,',
    letterParagraphs: [
      'I wrote this three different ways before realizing the simplest truth is best: you have become my calmest thought and favorite notification.',
      'No rush, no pressure—I just wanted you to know how genuinely glad I am that our paths crossed.',
    ],
    letterSignature: 'Honestly yours, Rohan',
    finalHeading: 'Dinner or coffee this week?',
    finalMessage: 'Screenshot this page and reply with a time if you smiled.',
  },
  defaultMusicTrack: 'starlight-chime',
  defaultPhotos: [
    {
      url: '/assets/images/template_proposal_letter_1798350707393.jpg',
      caption: 'Saved under a quiet midnight sky',
    },
  ],
};