import { GiftTemplate } from '../types';

export const bestFriendPolaroidReel: GiftTemplate = {
  id: 'best-friend-polaroid-reel',
  slug: 'best-friend-polaroid-reel',
  title: 'Best Friend Polaroid Reel',
  category: 'Friendship',
  status: 'coming_soon',
 priceINR: 299,
  stagesCount: 6,
  deliveryLabel: 'Instant link',
  summary:
    'A lighthearted scrapbook wish built for your closest friend—stacked with inside jokes, 2 AM chai stories, custom balloon words, and appreciation notes.',
  includes: [
    'Editorial scrapbook styling',
    '4 candid inside-joke tabs',
    'Appreciation envelope letter',
    'Instant link ready in seconds',
  ],
  imageUrl: null,
  imageAlt: 'Custom editorial scrapbook preview showing layered polaroid memory cards and note typography',
  theme: {
    canvas: '#F8F6F1',
    surface: '#EFEBE1',
    ink: '#1F1D1A',
    muted: '#615B52',
    accent: '#59634A',
    accentText: '#FFFFFF',
    border: '#DED7C9',
    envelope: '#E8E2D5',
    balloonColors: ['#59634A', '#7E876C', '#B48A62', '#47503A'],
  },
  defaultConfig: {
    welcomeTitle: 'To My Day-One Friend',
    partnerName: 'Tariq',
    senderName: 'Sameer',
    balloonWords: ['Thanks', 'for', 'always', 'showing up'],
    reasons: [
      {
        tab: 'Chai',
        title: 'The 2 AM Chai Run',
        text: 'We did not need tea that late, yet somehow it fixed everything.',
      },
      {
        tab: 'Loyalty',
        title: 'Airport Hero',
        text: 'Delayed flight and pouring rain—you still waited outside smiling.',
      },
      {
        tab: 'Humor',
        title: 'Zero Filter',
        text: 'Our group chat still holds ten years of undefeated jokes.',
      },
      {
        tab: 'Future',
        title: 'Next Trip Soon',
        text: 'Still owe you that long weekend drive we keep postponing.',
      },
    ],
    letterSalutation: 'Hey Tariq,',
    letterParagraphs: [
      'From terrible cafe picks to showing up on five minutes’ notice, thank you for staying the exact same reliable human.',
      'Here is a small corner online celebrating ten years of friendship.',
    ],
    letterSignature: 'Your partner in chaos, Sameer',
    finalHeading: 'Cheers to many more years',
    finalMessage: 'Let us plan our next chai run soon.',
  },
  defaultMusicTrack: 'music-box',
  defaultPhotos: [
    {
      url: '/assets/images/hero_digital_gift_showcase_1798350706060.jpg',
      caption: 'Saved notes for a decade of friendship',
    },
  ],
};