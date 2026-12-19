/** @type {import('next').NextConfig} */
const nextConfig = {
  // The whole site is static, so it is served as plain files by Firebase Hosting.
  output: "export",
  // agentRules and agentUpgrade stop "next dev" from generating an AGENTS.md file.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // Most visits to a portfolio are the first one, so skip the extra CSS request.
    inlineCss: true,
  },
  images: {
    // A static export has no server to optimise images on demand.
    unoptimized: true,
  },
};

export default nextConfig;
