import type { NextConfig } from "next";

/**
 * Finboard builds as a fully static site (`next build` → `out/`), so the same
 * output deploys to GitHub Pages, Vercel, Netlify or any static host.
 *
 * PAGES_BASE_PATH (e.g. "/finboard") sets both the router basePath and the
 * public asset prefix for project-page hosting. Leave unset for root hosting.
 */
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
