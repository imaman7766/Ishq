import { connection } from 'next/server';
import { HomePageClient } from '../components/HomePageClient';
import { getLiveCatalogOverrides } from '../lib/catalog-settings-server';

export const instant = false;

export default async function HomePage() {
  await connection();
  const initialOverrides = await getLiveCatalogOverrides();
  return <HomePageClient initialOverrides={initialOverrides} />;
}
