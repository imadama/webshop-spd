"use client"

import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  estimateShipping?: boolean
  totals: {
    total?: number | null
    tax_total?: number | null
    currency_code: string
    original_item_total?: number | null
    original_shipping_total?: number | null
    discount_total?: number | null
  }
}

const CartTotals: React.FC<CartTotalsProps> = ({
  totals,
  estimateShipping = false,
}) => {
  const {
    currency_code,
    total,
    tax_total,
    original_item_total,
    original_shipping_total,
    discount_total,
  } = totals

  return (
    <div>
      <div className="flex flex-col gap-y-2 txt-medium text-ui-fg-subtle ">
        <div className="flex items-center justify-between">
          <span>Subtotaal</span>
          <span
            data-testid="cart-subtotal"
            data-value={original_item_total || 0}
          >
            {convertToLocale({
              amount: original_item_total ?? 0,
              currency_code,
            })}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Verzending</span>
          <span
            data-testid="cart-shipping"
            data-value={original_shipping_total || 0}
          >
            {estimateShipping
              ? "Bij afrekenen"
              : convertToLocale({
                  amount: original_shipping_total ?? 0,
                  currency_code,
                })}
          </span>
        </div>
        {!!discount_total && (
          <div className="flex items-center justify-between">
            <span>Korting</span>
            <span
              className="text-ui-fg-interactive"
              data-testid="cart-discount"
              data-value={discount_total || 0}
            >
              -{" "}
              {convertToLocale({
                amount: discount_total ?? 0,
                currency_code,
              })}
            </span>
          </div>
        )}
      </div>
      <div className="h-px w-full border-b border-gray-200 my-4" />
      <div className="flex items-center justify-between text-ui-fg-base mb-2 txt-medium ">
        <span>Totaal (incl. btw)</span>
        <span
          className="txt-xlarge-plus"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {convertToLocale({ amount: total ?? 0, currency_code })}
        </span>
      </div>
      {!!tax_total && (
        <div className="flex items-center justify-between txt-medium text-ui-fg-subtle">
          <span>Waarvan btw</span>
          <span data-testid="cart-taxes" data-value={tax_total}>
            {convertToLocale({ amount: tax_total, currency_code })}
          </span>
        </div>
      )}
      <div className="h-px w-full border-b border-gray-200 mt-4" />
    </div>
  )
}

export default CartTotals
