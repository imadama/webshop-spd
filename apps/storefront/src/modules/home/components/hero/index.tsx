import Image from "next/image"
import { ArrowRight } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import {
  getProductImage,
  getProductLabel,
} from "@lib/util/catalog-presentation"
import { POLICY } from "@lib/company"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function Hero({
  products,
}: {
  products: HttpTypes.StoreProduct[]
}) {
  const featured =
    products.find(
      (p) => p.handle === "evb2-2-5m-16a3f" && getProductImage(p)
    ) ?? products.find((p) => p.handle && getProductImage(p))
  const image = featured && getProductImage(featured)
  const price = featured && getProductPrice({ product: featured }).cheapestPrice

  return (
    <section className="spd-hero" aria-labelledby="home-title">
      <div className="spd-container spd-hero-grid">
        <div className="spd-hero-copy">
          <p className="spd-eyebrow">Laden & energie</p>
          <h1 id="home-title">
            Een laadkabel die past bij je auto
            <br />
            <span>én je laadpaal.</span>
          </h1>
          <p className="spd-hero-description">
            Weet je niet welke je nodig hebt? Mail ons je auto en je laadpaal.
            Dan zeggen wij welke kabel past.
          </p>
          <div className="spd-hero-actions">
            <LocalizedClientLink
              href="/categories/laadkabels"
              className="spd-button"
            >
              Bekijk laadkabels <ArrowRight aria-hidden="true" />
            </LocalizedClientLink>
            <a href="#keuzehulp" className="spd-text-link">
              Help mij kiezen <ArrowRight aria-hidden="true" />
            </a>
          </div>
          <div className="spd-hero-note">
            <span aria-hidden="true" />
            {POLICY.delivery}
          </div>
        </div>
        {featured && image ? (
          <LocalizedClientLink
            href={`/products/${featured.handle}`}
            className="spd-hero-product"
          >
            <span className="spd-product-tag">Uit ons assortiment</span>
            <div className="spd-hero-product-image">
              <Image
                src={image}
                alt={getProductLabel(featured.title)}
                fill
                priority
                sizes="(max-width: 767px) 85vw, 520px"
                className="object-contain"
              />
            </div>
            <div className="spd-hero-product-caption">
              <div>
                <span>Ontdek dit product</span>
                <h2>{getProductLabel(featured.title)}</h2>
              </div>
              <div className="spd-hero-product-price">
                {price &&
                  convertToLocale({
                    amount: price.calculated_price_number,
                    currency_code: price.currency_code,
                    locale: "nl-NL",
                  })}
                <ArrowRight aria-hidden="true" />
              </div>
            </div>
          </LocalizedClientLink>
        ) : (
          <div className="spd-hero-directory">
            <p className="spd-eyebrow">Waar wil je laden?</p>
            <h2>
              Thuis.
              <br />
              Onderweg.
              <br />
              Op jouw manier.
            </h2>
            <LocalizedClientLink href="/store" className="spd-text-link">
              Bekijk alle producten <ArrowRight aria-hidden="true" />
            </LocalizedClientLink>
          </div>
        )}
      </div>
    </section>
  )
}
