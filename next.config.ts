import type { NextConfig } from "next";
import { movedWork } from "./src/lib/work-paths";

// A work whose page has taken its project's own name keeps its old address as a permanent redirect. The studio page is
// taken off the site and its address leads home; that one is temporary, so no browser remembers it if the page returns.
const config: NextConfig = {
  async redirects() { return [...movedWork.map(([source, destination]) => ({ source, destination, permanent: true })), { source: "/studio", destination: "/", permanent: false }]; },
  devIndicators: false,
  poweredByHeader: false,
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/(.*)", missing: [{ type: "host", value: "www.trettifem.no" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] }, { source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
    ] }];
  }
};

export default config;
