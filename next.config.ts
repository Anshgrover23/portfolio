import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Expose only the country code on navigation entries. This keeps pages static
  // and avoids a separate geolocation request for cookieless analytics.
  async headers() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'header',
            key: 'x-vercel-ip-country',
            value: '(?<country>[A-Z]{2})',
          },
        ],
        headers: [{ key: 'Server-Timing', value: 'country;desc=:country' }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/og-image.png',
        destination: '/opengraph-image',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'anshgrover.me' }],
        destination: 'https://anshgrover.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.anshgrover.me' }],
        destination: 'https://anshgrover.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.anshgrover.com' }],
        destination: 'https://anshgrover.com/:path*',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
        pathname: '/gh/devicons/devicon@latest/icons/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.simpleicons.org',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.google.com',
        pathname: '/s2/favicons/**',
      },
      {
        protocol: 'https',
        hostname: 'unavatar.io',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
