import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://orynez.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/dashboard",
          "/my-courses",
          "/watch",
          "/quiz",
          "/certificates",
          "/notes",
          "/notifications",
          "/login",
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
