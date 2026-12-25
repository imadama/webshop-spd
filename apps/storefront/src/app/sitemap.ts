import type { MetadataRoute } from "next"
import { listProducts } from "@lib/data/products"
import { getBaseURL } from "@lib/util/env"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = new URL(getBaseURL())
  const paths = new Set(["/nl", "/nl/store"])
  let page: number | null = 1
  while (page) {
    const { response, nextPage } = await listProducts({
      countryCode: "nl",
      pageParam: page,
      queryParams: { fields: "handle", limit: 100 },
    })
    for (const product of response.products) {
      if (product.handle)
        paths.add("/nl/products/" + encodeURIComponent(product.handle))
    }
    page = nextPage
  }
  return Array.from(paths, (path) => ({ url: new URL(path, base).href }))
}
