/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Enables a fully static export (`next build` produces an `out/` folder)
  // so the site can be hosted on any static host. Remove `output: 'export'`
  // if you later add server features (e.g. a live contact-form backend).
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
