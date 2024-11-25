/** @type {import('next').NextConfig} */

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pinimg.com', // Replace with the domain
      },
      {
        protocol: 'https',
        hostname: 'static.dezeen.com', // Replace with the domain
      },
      {
        protocol: 'https',
        hostname: 'images.rawpixel.com', // Replace with the domain
      },
    ],
  },
  reactStrictMode: true,
  env: {
    LINKEDIN_CLIENT_ID: process.env.LINKEDIN_CLIENT_ID,
    LINKEDIN_CLIENT_SECRET: process.env.LINKEDIN_CLIENT_SECRET,
    LINKEDIN_REDIRECT_URI: process.env.LINKEDIN_REDIRECT_URI,
    LINKEDIN_STATE: process.env.LINKEDIN_STATE,
    LINKEDIN_SCOPE: process.env.LINKEDIN_SCOPE,
  },
};

export default nextConfig;
