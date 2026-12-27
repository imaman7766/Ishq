import { MusicPresetId, WishConfig, WishPhoto } from "../data/templates";

export type AppPage = 'home' | 'templates' | 'create' | 'login';

export interface SavedWish {
  slug: string;
  templateId: string;
  templateTitle: string;
  occasion: string;
  createdAt: string;
  musicTrack: MusicPresetId;
  config: WishConfig;
  photos: WishPhoto[];
}