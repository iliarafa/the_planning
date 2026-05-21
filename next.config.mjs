// Pin the project root. A stray package-lock.json in the home directory makes
// Next infer the wrong workspace root, which causes Turbopack to load .env.local
// from there instead of from this project. Both settings below force this dir.
const root = import.meta.dirname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root },
  outputFileTracingRoot: root,
  // The reference report and docs live in ./contest — keep them out of the build.
  outputFileTracingExcludes: {
    "*": ["./contest/**"],
  },
};

export default nextConfig;
