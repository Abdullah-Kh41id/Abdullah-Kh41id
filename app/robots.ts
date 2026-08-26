import type { MetadataRoute } from "next";

import { getAppOrigin } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const origin = getAppOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/manifesto", "/terms", "/privacy", "/login", "/signup"],
        disallow: [
          "/dashboard",
          "/onboarding",
          "/expeditions",
          "/brotherhoods",
          "/mentor",
          "/council",
          "/figures",
          "/profile",
          "/auth/",
        ],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
