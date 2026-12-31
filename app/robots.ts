import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/wish/', '/dashboard', '/settings'],
      },
    ],
    sitemap: 'https://ishq-chi-two.vercel.app/sitemap.xml',
  };
}
