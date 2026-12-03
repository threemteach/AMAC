/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["172.19.176.1"],
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    cpus: 2,
    workerThreads: false,
    staticGenerationMaxConcurrency: 2,
    staticGenerationMinPagesPerWorker: 100,
  },
};

export default nextConfig;
