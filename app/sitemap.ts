import type { MetadataRoute } from "next"

import { products } from "@/lib/products"
import { siteConfig } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/proof", "/kit", "/products", "/studio"]

  return [
    ...staticRoutes.map((path) => ({
      url: `${siteConfig.url}${path}`,
      lastModified: new Date("2026-12-08"),
    })),
    ...products.map((product) => ({
      url: `${siteConfig.url}/products/${product.slug}`,
      lastModified: new Date("2026-12-08"),
    })),
  ]
}
