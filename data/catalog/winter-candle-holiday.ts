import { GiftTemplate } from '../types';

export const winterCandleHoliday: GiftTemplate = {
  id: 'winter-candle-holiday',
  slug: 'winter-candle-holiday',
  title: 'Winter Candle Holiday',
  category: 'Festivals',
  status: 'coming_soon',
  priceINR: 249,
  stagesCount: 6,
  deliveryLabel: 'Instant link',
  summary:
    'A cozy pine-and-ivory seasonal website for Christmas or New Year—bringing year-in-review moments, warm gratitude notes, and candlelit celebration.',
  includes: [
    'Oatmeal linen & forest green palette',
    'Year-in-review highlights tabs',
    'Candle wish & winter letter',
    'Mobile-first instant sharing',
  ],
  imageUrl: '/assets/images/template_christmas_winter_1798350709606.jpg',
  imageAlt:
    'Modern smartphone resting on pale oatmeal linen beside pine sprig and brass star ornament showing warm candlelit winter pine forest bokeh',
  theme: {
    canvas: '#F6F3EE',
    surface: '#EAE4DA',
    ink: '#22241F',
    muted: '#5D6157',
    accent: '#3B5642',
    accentText: '#FFFFFF',
    border: '#D8D1C6',
    envelope: '#E2DACD',
    balloonColors: ['#3B5642', '#5A7560', '#9E7B4F', '#4A5F4D'],
  },
  defaultConfig: {
    welcomeTitle: 'Warm Wishes for the New Year',
    partnerName: 'Elena',
    senderName: 'Noah',
    balloonWords: ['Cozy', 'days', 'ahead', 'always'],
    reasons: [
      {
        tab: 'Spring',
        title: 'Sunday Walks',
        text: 'Fresh mornings and long chats over warm pastries.',
      },
      {
        tab: 'Autumn',
        title: 'Comfort Films',
        text: 'Rewatching favorites while the evenings turned crisp.',
      },
      {
        tab: 'Kindness',
        title: 'Steady Support',
        text: 'You showed up quietly whenever the year got busy.',
      },
      {
        tab: 'Next',
        title: 'New Chapters',
        text: 'Excited for every trip and quiet milestone ahead.',
      },
    ],
    letterSalutation: 'Dear Elena,',
    letterParagraphs: [
      'Before the calendar turns, I wanted to slow down and thank you for making this year genuinely lighter.',
      'Wishing you restful mornings, warm tea, and bright surprises all next year.',
    ],
    letterSignature: 'Warmly, Noah',
    finalHeading: 'Happy Holidays & New Year',
    finalMessage: 'Thank you for being one of the best parts of this year.',
  },
  defaultMusicTrack: 'warm-piano',
  defaultPhotos: [
    {
      url: '/assets/images/template_christmas_winter_1798350709606.jpg',
      caption: 'Cozy candlelit end-of-year note',
    },
  ],
};