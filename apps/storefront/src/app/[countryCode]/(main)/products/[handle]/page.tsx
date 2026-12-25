import { cache } from "react"
import { getBaseURL } from "@lib/util/env"
import { getProductImage } from "@lib/util/catalog-presentation"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import ProductTemplate from "@modules/products/templates"
import { HttpTypes } from "@medusajs/types"
import { getProductLabel } from "@lib/util/catalog-presentation"

export const dynamic = "force-dynamic"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
  searchParams: Promise<{ v_id?: string }>
}

export async function generateStaticParams() {
  try {
    const countryCodes = await listRegions().then((regions) =>
      regions?.map((r) => r.countries?.map((c) => c.iso_2)).flat()
    )

    if (!countryCodes) {
      return []
    }

    const promises = countryCodes.map(async (country) => {
      const { response } = await listProducts({
        countryCode: country,
        queryParams: { limit: 100, fields: "handle" },
      })

      return {
        country,
        products: response.products,
      }
    })

    const countryProducts = await Promise.all(promises)

    return countryProducts
      .flatMap((countryData) =>
        countryData.products.map((product) => ({
          countryCode: countryData.country,
          handle: product.handle,
        }))
      )
      .filter((param) => param.handle)
  } catch (error) {
    console.error(
      `Failed to generate static paths for product pages: ${
        error instanceof Error ? error.message : "Unknown error"
      }.`
    )
    return []
  }
}

function getImagesForVariant(
  product: HttpTypes.StoreProduct,
  selectedVariantId?: string
) {
  if (!selectedVariantId || !product.variants) {
    return product.images
  }

  const variant = product.variants!.find((v) => v.id === selectedVariantId)
  if (!variant || !variant.images?.length) {
    return product.images
  }

  const imageIdsMap = new Map(variant.images!.map((i) => [i.id, true]))
  return product.images?.filter((i) => imageIdsMap.has(i.id)) ?? null
}

const loadProduct = cache(async (countryCode: string, handle: string) => {
  const region = await getRegion(countryCode)
  if (!region) notFound()
  const { response } = await listProducts({
    countryCode,
    queryParams: { handle },
  })
  const product = response.products[0]
  if (!product) notFound()
  return { product, region }
})

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode, handle } = await props.params
  const { product } = await loadProduct(countryCode, handle)
  const title = getProductLabel(product.title)
  const description = (
    product.description?.trim() ||
    product.subtitle?.trim() ||
    `Bekijk de prijs en beschikbaarheid van ${title} bij SmartPowerDeals. Neem contact op voor advies over de juiste uitvoering.`
  )
    .replace(/\s+/g, " ")
    .slice(0, 160)
  const url = new URL(
    `/${countryCode}/products/${encodeURIComponent(handle)}`,
    getBaseURL()
  )
  const image = getProductImage(product)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images: image ? [{ url: image, alt: title }] : [],
    },
  }
}

export default async function ProductPage(props: Props) {
  const params = await props.params
  const { region, product: pricedProduct } = await loadProduct(
    params.countryCode,
    params.handle
  )
  const { v_id: selectedVariantId } = await props.searchParams

  const images = getImagesForVariant(pricedProduct, selectedVariantId)

  return (
    <ProductTemplate
      product={pricedProduct}
      region={region}
      countryCode={params.countryCode}
      images={images ?? []}
    />
  )
}
