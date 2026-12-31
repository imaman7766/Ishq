import { notFound } from 'next/navigation';
import { Playfair_Display, DM_Sans, Cormorant_Garamond } from 'next/font/google';
import { DemoTemplateRenderer } from '../../../components/wish-templates/registry';

// Dynamic demo route validates slug via notFound() before rendering the template.
export const instant = false;

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
});

const ALLOWED_DEMO_SLUGS = new Set([
  'signature-birthday-wish',
  'velvet-midnight-birthday',
  'lantern-proposal',
  'midnight-new-year',
]);

export default async function DemoPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ embed?: string }>;
}) {
  const { slug } = await params;
  const { embed } = await searchParams;

  if (!ALLOWED_DEMO_SLUGS.has(slug)) {
    notFound();
  }

  return (
    <div
      className={`${playfair.variable} ${dmSans.variable} ${cormorant.variable}`}
    >
      <DemoTemplateRenderer slug={slug} embed={embed === '1'} />
    </div>
  );
}