export type CurrencyCode = "INR" | "USD" | "PKR" | "GBP";

export type OccasionCategory =
  | "All"
  | "Birthday"
  | "Anniversary"
  | "Love & Proposal"
  | "Festivals"
  | "Friendship";

export type TemplateStatus = "live" | "coming_soon";

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromUSD: number;
  roundTo: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: "INR", label: "INR ₹", symbol: "₹", rateFromUSD: 35, roundTo: 10 },
  USD: { code: "USD", label: "USD $", symbol: "$", rateFromUSD: 1, roundTo: 1 },
  PKR: { code: "PKR", label: "PKR Rs", symbol: "Rs ", rateFromUSD: 130, roundTo: 50 },
  GBP: { code: "GBP", label: "GBP £", symbol: "£", rateFromUSD: 0.85, roundTo: 1 },
};

export function formatPrice(amountUSD: number, currency: CurrencyCode): string {
  if (amountUSD === 0) return "Free Starter";
  const cfg = CURRENCIES[currency];
  if (currency === "USD") {
    return `${cfg.symbol}${amountUSD}`;
  }
  if (currency === "GBP") {
    return `${cfg.symbol}${Math.max(1, Math.round(amountUSD * cfg.rateFromUSD))}`;
  }
  const raw = amountUSD * cfg.rateFromUSD;
  const rounded = Math.round(raw / cfg.roundTo) * cfg.roundTo;
  const adjusted =
    currency === "INR" ? Math.max(249, rounded - 1) : Math.max(999, rounded - 1);
  return `${cfg.symbol}${adjusted.toLocaleString("en-US")}`;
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

export interface GiftTemplate {
  id: string;
  slug: string;
  title: string;
  category: Exclude<OccasionCategory, "All">;
  status: TemplateStatus;
  priceUSD: number;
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

export type MusicPresetId =
  | "none"
  | "music-box"
  | "warm-piano"
  | "starlight-chime";

export interface MusicPreset {
  id: MusicPresetId;
  label: string;
  notes: number[];
  intervalMs: number;
}

export const MUSIC_PRESETS: MusicPreset[] = [
  { id: "none", label: "No Music", notes: [], intervalMs: 680 },
  {
    id: "music-box",
    label: "Romantic Music Box",
    notes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 880.0],
    intervalMs: 640,
  },
  {
    id: "warm-piano",
    label: "Warm Birthday Chime",
    notes: [392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 392.0],
    intervalMs: 720,
  },
  {
    id: "starlight-chime",
    label: "Midnight Starlight",
    notes: [440.0, 554.37, 659.25, 880.0, 739.99, 659.25, 554.37, 493.88],
    intervalMs: 780,
  },
];

export const HERO_IMAGE =
  "/assets/images/hero_digital_gift_showcase_1798350706060.jpg";

export const OCCASION_CATEGORIES: OccasionCategory[] = [
  "All",
  "Birthday",
  "Anniversary",
  "Love & Proposal",
  "Festivals",
  "Friendship",
];

export const GIFT_TEMPLATES: GiftTemplate[] = [
  {
    id: "signature-birthday-wish",
    slug: "signature-birthday-wish",
    title: "Golden Hour Birthday Wish",
    category: "Birthday",
    status: "live",
    priceUSD: 0,
    stagesCount: 6,
    deliveryLabel: "Instant link",
    isFeatured: true,
    summary:
      "Your signature 6-stage interactive birthday website: playful welcome screen, 4 balloon pops, cake candle wish, 4 reasons tabs, sealed letter, and photo gift box.",
    includes: [
      "6 interactive surprise stages",
      "4 custom balloon pop words",
      "Blow-out cake candles animation",
      "Photo slider, music chime & confetti",
    ],
    imageUrl: "/assets/images/template_birthday_editorial_1798350706552.jpg",
    imageAlt:
      "Smartphone resting on pale travertine stone displaying a warm golden birthday photo collage interface beside a lit taper candle",
    livePreviewUrl: "https://birthday-rho-seven-74.vercel.app/",
    theme: {
      canvas: "#FDF7F0",
      surface: "#F4E8D9",
      ink: "#281C14",
      muted: "#6E5849",
      accent: "#B5622B",
      accentText: "#FFFFFF",
      border: "#E7D5C1",
      envelope: "#EED8C2",
      balloonColors: ["#D47A45", "#B5622B", "#C9925C", "#9E5436"],
    },
    defaultConfig: {
      welcomeTitle: "Happy Birthday, My Love",
      partnerName: "Mahi",
      senderName: "Prince",
      balloonWords: ["You", "are", "my", "Sunshine"],
      reasons: [
        {
          tab: "Smile",
          title: "Your Smile",
          text: "It effortlessly softens even my longest, most tiring days.",
        },
        {
          tab: "Kindness",
          title: "Your Kind Heart",
          text: "The thoughtful way you care for people makes every room warmer.",
        },
        {
          tab: "Vibe",
          title: "Your Presence",
          text: "Ordinary chai runs and quiet evenings feel like home with you.",
        },
        {
          tab: "Moments",
          title: "Little Moments",
          text: "Every candid laugh and late-night conversation stays with me.",
        },
      ],
      letterSalutation: "Dearest Mahi,",
      letterParagraphs: [
        "From the moment you came into my life, every ordinary week started feeling a little brighter.",
        "Thank you for being yourself, for keeping our inside jokes alive, and for turning small moments into memories worth keeping.",
      ],
      letterSignature: "Forever yours, Prince",
      finalHeading: "Make a wish & keep smiling",
      finalMessage:
        "Wishing you calm mornings, loud laughter, and everything you quietly hope for.",
    },
    defaultMusicTrack: "warm-piano",
    defaultPhotos: [
      {
        url: "/assets/images/template_birthday_editorial_1798350706552.jpg",
        caption: "Golden candlelit birthday memories",
      },
      {
        url: "/assets/images/hero_digital_gift_showcase_1798350706060.jpg",
        caption: "A sealed note made just for you",
      },
    ],
  },
  {
    id: "rosewood-anniversary",
    slug: "rosewood-anniversary",
    title: "Rosewood Anniversary Story",
    category: "Anniversary",
    status: "live",
    priceUSD: 9,
    stagesCount: 6,
    deliveryLabel: "Instant link",
    isFeatured: true,
    summary:
      "A poetic keepsake built for milestones—featuring warm rosewood tones, custom balloon reveal words, four relationship chapters, and a wax-sealed anniversary note.",
    includes: [
      "Rosewood & cream editorial palette",
      "4 milestone reasons tabs",
      "Interactive envelope love letter",
      "Gift box reveal with photo slider",
    ],
    imageUrl: "/assets/images/template_anniversary_rose_1798350708269.jpg",
    imageAlt:
      "Overhead studio photo of a smartphone on textured cotton paper displaying a rosewood sunset couple silhouette memory frame with dried eucalyptus",
    theme: {
      canvas: "#FAF3F2",
      surface: "#F0E1DF",
      ink: "#29171B",
      muted: "#6D4F54",
      accent: "#9B2640",
      accentText: "#FFFFFF",
      border: "#E3CCCB",
      envelope: "#EED6D4",
      balloonColors: ["#9B2640", "#B84A62", "#C97B8A", "#7F1D33"],
    },
    defaultConfig: {
      welcomeTitle: "Two Years of Quiet Magic",
      partnerName: "Meera",
      senderName: "Kabir",
      balloonWords: ["Always", "grateful", "for", "us"],
      reasons: [
        {
          tab: "Year 1",
          title: "Our First Long Drive",
          text: "We missed the highway turn twice and never minded a single extra mile.",
        },
        {
          tab: "Home",
          title: "Kitchen Experiments",
          text: "Slightly burnt pasta, playlist turned all the way up, best dinners ever.",
        },
        {
          tab: "Patience",
          title: "How You Listen",
          text: "You notice small shifts before I even put them into words.",
        },
        {
          tab: "Ahead",
          title: "Still Choosing You",
          text: "Every season feels steadier and brighter with you beside me.",
        },
      ],
      letterSalutation: "My dearest Meera,",
      letterParagraphs: [
        "Thank you for turning regular weekdays into something I genuinely look forward to.",
        "Here is to every shared playlist, quiet walk, and chapter waiting ahead of us.",
      ],
      letterSignature: "With all my love, Kabir",
      finalHeading: "Happy Anniversary, my heart",
      finalMessage: "Every year with you is my favorite one so far.",
    },
    defaultMusicTrack: "music-box",
    defaultPhotos: [
      {
        url: "/assets/images/template_anniversary_rose_1798350708269.jpg",
        caption: "Sunset chapters we kept",
      },
      {
        url: "/assets/images/template_proposal_letter_1798350707393.jpg",
        caption: "Letters written along the way",
      },
    ],
  },
  {
    id: "midnight-confession",
    slug: "midnight-confession",
    title: "Midnight Confession Letter",
    category: "Love & Proposal",
    status: "live",
    priceUSD: 11,
    stagesCount: 6,
    deliveryLabel: "Instant link",
    isFeatured: true,
    summary:
      'An intimate twilight design crafted for proposals and honest confessions—with a playful dodging "No" button, starlit tones, and a heartfelt envelope reveal.',
    includes: [
      "Deep twilight & champagne styling",
      "Playful dodging No button intro",
      "4 confession chapters & letter",
      "Final question & celebration burst",
    ],
    imageUrl: "/assets/images/template_proposal_letter_1798350707393.jpg",
    imageAlt:
      "Dark smartphone beside a textured ivory wax-sealed envelope and mauve silk ribbon showing a starry night sky glowing envelope illustration",
    theme: {
      canvas: "#1F2333",
      surface: "#2A3046",
      ink: "#F6F1EA",
      muted: "#BDC3D8",
      accent: "#D8A27A",
      accentText: "#1F2333",
      border: "#3C435E",
      envelope: "#323850",
      balloonColors: ["#D8A27A", "#A87C68", "#7C86B2", "#C9B29B"],
    },
    defaultConfig: {
      welcomeTitle: "There Is Something I Saved",
      partnerName: "Anaya",
      senderName: "Rohan",
      balloonWords: ["Would", "you", "be", "mine?"],
      reasons: [
        {
          tab: "Notice",
          title: "Little Details",
          text: "You remember small stories nobody else ever keeps track of.",
        },
        {
          tab: "Laughs",
          title: "Inside Jokes",
          text: "Half our conversations make zero sense to anyone else.",
        },
        {
          tab: "Calm",
          title: "Peaceful Energy",
          text: "Talking to you makes even noisy weeks slow right down.",
        },
        {
          tab: "Ask",
          title: "One Honest Question",
          text: "Let me take you out for coffee and proper conversation this Friday.",
        },
      ],
      letterSalutation: "Dear Anaya,",
      letterParagraphs: [
        "I wrote this three different ways before realizing the simplest truth is best: you have become my calmest thought and favorite notification.",
        "No rush, no pressure—I just wanted you to know how genuinely glad I am that our paths crossed.",
      ],
      letterSignature: "Honestly yours, Rohan",
      finalHeading: "Dinner or coffee this week?",
      finalMessage: "Screenshot this page and reply with a time if you smiled.",
    },
    defaultMusicTrack: "starlight-chime",
    defaultPhotos: [
      {
        url: "/assets/images/template_proposal_letter_1798350707393.jpg",
        caption: "Saved under a quiet midnight sky",
      },
    ],
  },
  {
    id: "crescent-lantern-eid",
    slug: "crescent-lantern-eid",
    title: "Crescent & Lantern Eid",
    category: "Festivals",
    status: "live",
    priceUSD: 7,
    stagesCount: 6,
    deliveryLabel: "Instant link",
    summary:
      "A serene teal-and-brass Eid greeting website for family, partners, or close friends—pairing warm wishes, family snapshots, and a gentle celebration reveal.",
    includes: [
      "Deep teal & brass lantern palette",
      "Custom greeting & family note",
      "4 festive memory tab slots",
      "Zero-app shareable mobile link",
    ],
    imageUrl: "/assets/images/template_eid_festive_1798350707588.jpg",
    imageAlt:
      "Overhead studio photo of a smartphone on sandstone showing a crescent moon and glowing brass lantern on deep teal background with olive leaves",
    theme: {
      canvas: "#12323A",
      surface: "#1A434D",
      ink: "#FAF4E8",
      muted: "#C2D4D6",
      accent: "#DFB668",
      accentText: "#12323A",
      border: "#2B5B66",
      envelope: "#1E4C57",
      balloonColors: ["#DFB668", "#B89146", "#4A8994", "#D4A857"],
    },
    defaultConfig: {
      welcomeTitle: "Eid Mubarak With Love",
      partnerName: "Sana & Family",
      senderName: "Imran",
      balloonWords: ["Peace", "warmth", "and", "blessings"],
      reasons: [
        {
          tab: "Morning",
          title: "Early Calm",
          text: "The quiet excitement right before the whole house wakes up.",
        },
        {
          tab: "Table",
          title: "Shared Meals",
          text: "Sweet dishes passed around until everyone is happily full.",
        },
        {
          tab: "Calls",
          title: "Across Distances",
          text: "One warm message shrinks miles instantly.",
        },
        {
          tab: "Prayers",
          title: "Good Wishes",
          text: "Health, laughter, and ease in every season ahead.",
        },
      ],
      letterSalutation: "Warm Eid greetings,",
      letterParagraphs: [
        "May your home stay bright with laughter, generous tables, and peaceful evenings with the people you love most.",
        "Sending warmth across the distance until we celebrate in person again.",
      ],
      letterSignature: "With prayers, Imran",
      finalHeading: "Eid Mubarak to everyone at home",
      finalMessage: "Wishing you a calm, joyful, and blessed celebration.",
    },
    defaultMusicTrack: "starlight-chime",
    defaultPhotos: [
      {
        url: "/assets/images/template_eid_festive_1798350707588.jpg",
        caption: "Warm lantern wishes across miles",
      },
    ],
  },
  {
    id: "winter-candle-holiday",
    slug: "winter-candle-holiday",
    title: "Winter Candle Holiday",
    category: "Festivals",
    status: "live",
    priceUSD: 7,
    stagesCount: 6,
    deliveryLabel: "Instant link",
    summary:
      "A cozy pine-and-ivory seasonal website for Christmas or New Year—bringing year-in-review moments, warm gratitude notes, and candlelit celebration.",
    includes: [
      "Oatmeal linen & forest green palette",
      "Year-in-review highlights tabs",
      "Candle wish & winter letter",
      "Mobile-first instant sharing",
    ],
    imageUrl: "/assets/images/template_christmas_winter_1798350709606.jpg",
    imageAlt:
      "Modern smartphone resting on pale oatmeal linen beside pine sprig and brass star ornament showing warm candlelit winter pine forest bokeh",
    theme: {
      canvas: "#F6F3EE",
      surface: "#EAE4DA",
      ink: "#22241F",
      muted: "#5D6157",
      accent: "#3B5642",
      accentText: "#FFFFFF",
      border: "#D8D1C6",
      envelope: "#E2DACD",
      balloonColors: ["#3B5642", "#5A7560", "#9E7B4F", "#4A5F4D"],
    },
    defaultConfig: {
      welcomeTitle: "Warm Wishes for the New Year",
      partnerName: "Elena",
      senderName: "Noah",
      balloonWords: ["Cozy", "days", "ahead", "always"],
      reasons: [
        {
          tab: "Spring",
          title: "Sunday Walks",
          text: "Fresh mornings and long chats over warm pastries.",
        },
        {
          tab: "Autumn",
          title: "Comfort Films",
          text: "Rewatching favorites while the evenings turned crisp.",
        },
        {
          tab: "Kindness",
          title: "Steady Support",
          text: "You showed up quietly whenever the year got busy.",
        },
        {
          tab: "Next",
          title: "New Chapters",
          text: "Excited for every trip and quiet milestone ahead.",
        },
      ],
      letterSalutation: "Dear Elena,",
      letterParagraphs: [
        "Before the calendar turns, I wanted to slow down and thank you for making this year genuinely lighter.",
        "Wishing you restful mornings, warm tea, and bright surprises all next year.",
      ],
      letterSignature: "Warmly, Noah",
      finalHeading: "Happy Holidays & New Year",
      finalMessage: "Thank you for being one of the best parts of this year.",
    },
    defaultMusicTrack: "warm-piano",
    defaultPhotos: [
      {
        url: "/assets/images/template_christmas_winter_1798350709606.jpg",
        caption: "Cozy candlelit end-of-year note",
      },
    ],
  },
  {
    id: "best-friend-polaroid-reel",
    slug: "best-friend-polaroid-reel",
    title: "Best Friend Polaroid Reel",
    category: "Friendship",
    status: "live",
    priceUSD: 0,
    stagesCount: 6,
    deliveryLabel: "Instant link",
    summary:
      "A lighthearted scrapbook wish built for your closest friend—stacked with inside jokes, 2 AM chai stories, custom balloon words, and appreciation notes.",
    includes: [
      "Editorial scrapbook styling",
      "4 candid inside-joke tabs",
      "Appreciation envelope letter",
      "Free starter link ready in seconds",
    ],
    imageUrl: null,
    imageAlt:
      "Custom editorial scrapbook preview showing layered polaroid memory cards and note typography",
    theme: {
      canvas: "#F8F6F1",
      surface: "#EFEBE1",
      ink: "#1F1D1A",
      muted: "#615B52",
      accent: "#59634A",
      accentText: "#FFFFFF",
      border: "#DED7C9",
      envelope: "#E8E2D5",
      balloonColors: ["#59634A", "#7E876C", "#B48A62", "#47503A"],
    },
    defaultConfig: {
      welcomeTitle: "To My Day-One Friend",
      partnerName: "Tariq",
      senderName: "Sameer",
      balloonWords: ["Thanks", "for", "always", "showing up"],
      reasons: [
        {
          tab: "Chai",
          title: "The 2 AM Chai Run",
          text: "We did not need tea that late, yet somehow it fixed everything.",
        },
        {
          tab: "Loyalty",
          title: "Airport Hero",
          text: "Delayed flight and pouring rain—you still waited outside smiling.",
        },
        {
          tab: "Humor",
          title: "Zero Filter",
          text: "Our group chat still holds ten years of undefeated jokes.",
        },
        {
          tab: "Future",
          title: "Next Trip Soon",
          text: "Still owe you that long weekend drive we keep postponing.",
        },
      ],
      letterSalutation: "Hey Tariq,",
      letterParagraphs: [
        "From terrible cafe picks to showing up on five minutes’ notice, thank you for staying the exact same reliable human.",
        "Here is a small corner online celebrating ten years of friendship.",
      ],
      letterSignature: "Your partner in chaos, Sameer",
      finalHeading: "Cheers to many more years",
      finalMessage: "Let us plan our next chai run soon.",
    },
    defaultMusicTrack: "music-box",
    defaultPhotos: [
      {
        url: "/assets/images/hero_digital_gift_showcase_1798350706060.jpg",
        caption: "Saved notes for a decade of friendship",
      },
    ],
  },
  {
    id: "long-distance-map",
    slug: "long-distance-map",
    title: "Long-Distance City Story",
    category: "Anniversary",
    status: "coming_soon",
    priceUSD: 10,
    stagesCount: 6,
    deliveryLabel: "In development",
    summary:
      "Upcoming template connecting two cities with a timezone clock, postcard timeline, and countdown to your next reunion.",
    includes: [
      "Dual-city live clock screen",
      "Reunion countdown card",
      "Postcard photo story",
      "Early access waitlist",
    ],
    imageUrl: null,
    imageAlt:
      "Preview blueprint card for upcoming long distance city story template",
    theme: {
      canvas: "#F4F6F8",
      surface: "#E6ECEF",
      ink: "#1A242B",
      muted: "#536470",
      accent: "#2D5F73",
      accentText: "#FFFFFF",
      border: "#D0DBE1",
      envelope: "#DFE7EC",
      balloonColors: ["#2D5F73", "#498299", "#7FA5B4", "#1E4352"],
    },
    defaultConfig: {
      welcomeTitle: "Miles Apart, Close at Heart",
      partnerName: "Aisha",
      senderName: "Zain",
      balloonWords: ["Counting", "days", "until", "home"],
      reasons: [
        { tab: "Calls", title: "Late Calls", text: "Hearing your day before falling asleep." },
        { tab: "Time", title: "Two Clocks", text: "Always checking your time first." },
        { tab: "Plans", title: "Next Trip", text: "Every flight feels closer." },
        { tab: "Soon", title: "No Goodbyes", text: "One day in the same city." },
      ],
      letterSalutation: "Across the miles,",
      letterParagraphs: [
        "Even when our clocks disagree, you are still the best part of my day.",
      ],
      letterSignature: "Always yours, Zain",
      finalHeading: "See you soon",
      finalMessage: "Counting every sunset until we meet.",
    },
    defaultMusicTrack: "starlight-chime",
    defaultPhotos: [],
  },
  {
    id: "sorry-peace-letter",
    slug: "sorry-peace-letter",
    title: "Quiet Apology & Peace Note",
    category: "Love & Proposal",
    status: "coming_soon",
    priceUSD: 6,
    stagesCount: 5,
    deliveryLabel: "In development",
    summary:
      "Upcoming calm minimalist page designed to say a sincere sorry, acknowledge what matters, and open space for a warm conversation.",
    includes: [
      "Uncluttered letter-first pacing",
      "Honest promise cards",
      "Gentle audio option",
      "Private shareable link",
    ],
    imageUrl: null,
    imageAlt:
      "Preview blueprint card for upcoming quiet apology and peace note template",
    theme: {
      canvas: "#F9F7F4",
      surface: "#EDE8E1",
      ink: "#221E1B",
      muted: "#665E57",
      accent: "#7A5442",
      accentText: "#FFFFFF",
      border: "#DCD4C9",
      envelope: "#E6DDD1",
      balloonColors: ["#7A5442", "#9E745F", "#C19A86", "#5E3F31"],
    },
    defaultConfig: {
      welcomeTitle: "I Wanted to Say Sorry Properly",
      partnerName: "Nadia",
      senderName: "Bilal",
      balloonWords: ["I", "am", "truly", "sorry"],
      reasons: [
        { tab: "Own It", title: "My Mistake", text: "I should have paused and listened better." },
        { tab: "Value", title: "You Matter", text: "Your calm means more to me than being right." },
        { tab: "Change", title: "Doing Better", text: "I will handle moments like this with patience." },
        { tab: "Talk", title: "When Ready", text: "Whenever you feel ready, I am here to listen." },
      ],
      letterSalutation: "Dear Nadia,",
      letterParagraphs: [
        "I am genuinely sorry for how I reacted. You deserved kindness and patience.",
      ],
      letterSignature: "Sincerely, Bilal",
      finalHeading: "Ready to listen whenever you are",
      finalMessage: "Thank you for reading this.",
    },
    defaultMusicTrack: "music-box",
    defaultPhotos: [],
  },
];

export interface PricingTier {
  id: string;
  name: string;
  summary: string;
  priceUSD: number;
  priceSuffix: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter Template",
    summary:
      "Create a complete 6-stage interactive wish website yourself in minutes with a private shareable link.",
    priceUSD: 0,
    priceSuffix: "always free",
    features: [
      "Access to starter live templates",
      "Custom names, balloon words & 4 reasons",
      "Wax-sealed love letter & final message",
      "Instant mobile-friendly wish link",
    ],
    ctaLabel: "Create Free Wish",
  },
  {
    id: "edition",
    name: "Signature Template",
    summary:
      "Unlock premium themed designs with richer editorial palettes, photo galleries, and custom soundtracks.",
    priceUSD: 9,
    priceSuffix: "per template",
    features: [
      "Premium anniversary, proposal & festive themes",
      "Photo slider with custom captions",
      "Scheduled midnight unlock ready",
      "Human polish & preview review option",
    ],
    ctaLabel: "Browse Templates",
    featured: true,
  },
  {
    id: "studio",
    name: "Custom Studio Build",
    summary:
      "For elaborate surprises, wedding stories, or a completely bespoke design built around your vision.",
    priceUSD: 35,
    priceSuffix: "custom scope",
    features: [
      "One-of-a-kind art direction & layout",
      "Unlimited story sections & custom games",
      "Optional custom domain setup",
      "Direct WhatsApp revision support",
    ],
    ctaLabel: "Plan Custom Design",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does the 6-stage wish flow work for the recipient?",
    answer:
      "When someone opens your private link, they move through a playful Welcome screen, pop 4 word balloons, blow out cake candles, explore 4 reasons tabs, break open a sealed letter, and unlock a photo gift box with confetti.",
  },
  {
    question: "Can I add more templates to my Ishq platform later?",
    answer:
      "Yes. Every template is powered by a single typed data structure—adding a new occasion design is as simple as adding one entry with its theme palette, default copy, and preview image, and the Templates page filters update automatically.",
  },
  {
    question: "Does the recipient need an app or account to open my link?",
    answer:
      "No. Every generated wish opens directly in any phone or desktop browser with zero installs or sign-ins.",
  },
  {
    question: "How does background music work in the preview?",
    answer:
      "Built-in gentle chime presets play smoothly right in the browser without relying on missing MP3 files. You can also connect custom uploaded audio tracks when deploying your backend.",
  },
  {
    question: "Can I edit my wish before sharing it?",
    answer:
      "Yes. Inside the Create Wish studio, the live mobile phone preview updates in real time across all 6 stages so you can check spelling, balloon words, photos, and letter flow before generating your link.",
  },
  {
    question: "Can I also connect MongoDB and Cloudinary from my repo?",
    answer:
      "Absolutely. The Create Wish form mirrors your exact Wish Mongoose schema (welcomeTitle, partnerName, senderName, balloonWords, reasons, letter, photos, and music settings), so plugging in your existing API routes is straightforward.",
  },
];