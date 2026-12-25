import type { MetadataRoute } from "next"
import { getBaseURL } from "@lib/util/env"

export default function robots(): MetadataRoute.Robots {
  const base = new URL(getBaseURL())
  if (base.hostname.endsWith(".sslip.io")) {
    return { rules: { userAgent: "*", disallow: "/" } }
  }
  return {
    rules: {
      userAgent: "*",
      disallow: ["/api/", "/*/cart", "/*/checkout", "/*/account", "/*/order/"],
    },
    sitemap: new URL("/sitemap.xml", base).href,
  }
}
