/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/architecture", destination: "/about", permanent: true },
      { source: "/examples", destination: "/showcase", permanent: true },
    ];
  },
};

export default nextConfig;
