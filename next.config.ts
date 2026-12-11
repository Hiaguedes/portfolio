import path from "path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Pin the workspace root to this project. Without it Next infers /mnt/c/Users/hiago (a stray
// lockfile lives there), and the build walks the whole home directory on the WSL drive: it hangs.
const projectRoot = path.join(__dirname);

const nextConfig: NextConfig = {
  // TD-01: fully static export (GitHub Pages). No server runtime in v1.
  output: "export",
  // next/image's default loader needs a server; static export requires unoptimized images.
  images: { unoptimized: true },
  trailingSlash: true,
  outputFileTracingRoot: projectRoot,
  turbopack: {
    root: projectRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
