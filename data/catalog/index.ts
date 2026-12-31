import { GiftTemplate } from '../types';
import { bestFriendPolaroidReel } from './best-friend-polaroid-reel';
import { crescentLanternEid } from './crescent-lantern-eid';
import { lanternProposalTemplate } from './lantern-proposal';
import { longDistanceMap } from './long-distance-map';
import { midnightConfession } from './midnight-confession';
import { midnightNewYearTemplate } from './midnight-new-year';
import { rosewoodAnniversary } from './rosewood-anniversary';
import { signatureBirthdayWish } from './signature-birthday-wish';
import { sorryPeaceLetter } from './sorry-peace-letter';
import { velvetMidnightBirthday } from './velvet-midnight-birthday';
import { winterCandleHoliday } from './winter-candle-holiday';

export const GIFT_TEMPLATES: GiftTemplate[] = [
  midnightNewYearTemplate,
  lanternProposalTemplate,
  velvetMidnightBirthday,
  signatureBirthdayWish,
  rosewoodAnniversary,
  midnightConfession,
  crescentLanternEid,
  winterCandleHoliday,
  bestFriendPolaroidReel,
  longDistanceMap,
  sorryPeaceLetter,
];
