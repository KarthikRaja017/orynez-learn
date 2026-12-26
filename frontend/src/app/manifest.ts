import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Orynez — Website & Orynez Learn',
    short_name: 'Orynez',
    description:
      'Custom software, SaaS products, and practical technology education through Orynez Learn.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fbfbfe',
    theme_color: '#6d28d9',
    icons: [
      {
        src: '/site/logo-icon.png',
        sizes: 'any',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
