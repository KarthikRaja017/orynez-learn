import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://orynez.com";

const ROUTES = [
  "",
  "/products",
  "/products/nahiq",
  "/products/orynez-learn",
  "/products/trivon",
  "/products/rivaa",
  "/products/orynez-daily",
  "/products/unifloq",
  "/services",
  "/services/website-development",
  "/services/web-applications",
  "/services/digital-marketing",
  "/industries",
  "/learn",
  "/learn/workshops/astra-ai-swift",
  "/about",
  "/careers",
  "/contact",
  "/privacy",
  "/terms",
  "/security",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${BASE}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/learn" || route === "/products" ? 0.9 : 0.7,
  }));
}
