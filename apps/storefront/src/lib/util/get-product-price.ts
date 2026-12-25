import { HttpTypes } from "@medusajs/types"
import { getPercentageDiff } from "./get-percentage-diff"
import { convertToLocale } from "./money"

export function hasPrice(variant?: HttpTypes.StoreProductVariant) {
  const price = variant?.calculated_price
  return (
    price != null &&
    typeof price.calculated_amount === "number" &&
    Number.isFinite(price.calculated_amount) &&
    price.calculated_amount >= 0 &&
    /^[a-z]{3}$/i.test(price.currency_code ?? "")
  )
}

export const getPricesForVariant = (
  variant?: HttpTypes.StoreProductVariant
) => {
  const price = variant?.calculated_price
  if (
    !hasPrice(variant) ||
    price?.calculated_amount == null ||
    !price.currency_code
  )
    return null
  const amount = price.calculated_amount
  const original = price.original_amount ?? amount
  const currency_code = price.currency_code
  const sale =
    price.calculated_price?.price_list_type === "sale" && original > amount
  return {
    calculated_price_number: amount,
    calculated_price: convertToLocale({ amount, currency_code }),
    original_price_number: original,
    original_price: convertToLocale({ amount: original, currency_code }),
    currency_code,
    price_type: sale ? "sale" : "default",
    percentage_diff: sale ? getPercentageDiff(original, amount) : "0",
  }
}

export function getProductPrice({
  product,
  variantId,
}: {
  product: HttpTypes.StoreProduct
  variantId?: string
}) {
  if (!product || !product.id) {
    throw new Error("No product provided")
  }

  const cheapestPrice = () => {
    if (!product || !product.variants?.length) {
      return null
    }

    const cheapestVariant = product.variants.filter(hasPrice).sort((a, b) => {
      return (
        (a.calculated_price?.calculated_amount ?? 0) -
        (b.calculated_price?.calculated_amount ?? 0)
      )
    })[0]

    return getPricesForVariant(cheapestVariant)
  }

  const variantPrice = () => {
    if (!product || !variantId) {
      return null
    }

    const variant = product.variants?.find(
      (v) => v.id === variantId || v.sku === variantId
    )

    if (!variant) {
      return null
    }

    return getPricesForVariant(variant)
  }

  return {
    product,
    cheapestPrice: cheapestPrice(),
    variantPrice: variantPrice(),
  }
}
