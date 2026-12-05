import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  poweredByHeader: false,
  experimental: {
    serverActions: { bodySizeLimit: "11mb" },
    // Middleware buffers request bodies up to this size; keep it above the 10 MB upload limit.
    proxyClientMaxBodySize: "11mb",
    // Fewer page-data workers: 19 parallel workers crash the build on Windows (0xC0000409).
    cpus: 4,
  },
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        // ponytail: baseline CSP; add per-request nonces before restricting Next.js inline scripts.
        // frame-ancestors: only our own pages and the owner's Watchbell console (its "Live" view).
        // No X-Frame-Options: it can't allow a single origin, and DENY would block that console.
        { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self' https://ops.tzm.web.id; form-action 'self'" },
        ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
        // Isolate our window from cross-origin popups/openers and keep other sites from embedding our responses.
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
      ],
    }]
  },
}

export default nextConfig
