import { ArrowRight } from "@medusajs/icons"
import { listCategories } from "@lib/data/categories"
import { getCategoryPresentation } from "@lib/util/catalog-presentation"
import { COMPANY } from "@lib/company"
import CompanyDetails from "@modules/content/components/company-details"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default async function Footer() {
  const categories = (await listCategories()).filter(
    (c) => !c.parent_category && c.handle
  )
  return (
    <footer className="spd-footer">
      <div className="spd-container">
        <div className="spd-footer-grid">
          <div>
            <LocalizedClientLink href="/" className="spd-wordmark">
              SmartPower<span>Deals</span>
              <small>Laden & energie</small>
            </LocalizedClientLink>
            <p>
              Voor thuis en onderweg.
              <br />
              Vind de laadoplossing die bij je past.
            </p>
          </div>
          <div>
            <h2>Het assortiment</h2>
            <ul>
              {categories.map((category) => (
                <li key={category.id}>
                  <LocalizedClientLink href={`/categories/${category.handle}`}>
                    {getCategoryPresentation(category).label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>We helpen je verder</h2>
            <ul>
              <li>
                <LocalizedClientLink href="/#keuzehulp">
                  Hulp bij kiezen
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/account">
                  Mijn account
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/contact">
                  Contact
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/verzenden-en-retourneren">
                  Verzenden en retourneren
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/herroepen">
                  Overeenkomst herroepen
                </LocalizedClientLink>
              </li>
            </ul>
          </div>
          <div>
            <h2>Onze gegevens</h2>
            <CompanyDetails />
          </div>
        </div>
        <div className="spd-footer-bottom">
          <span>
            © {new Date().getFullYear()} {COMPANY.name}
          </span>
          <LocalizedClientLink href="/voorwaarden">
            Algemene voorwaarden
          </LocalizedClientLink>
          <LocalizedClientLink href="/privacy">Privacy</LocalizedClientLink>
          <LocalizedClientLink href="/store">
            Bekijk alle producten <ArrowRight aria-hidden="true" />
          </LocalizedClientLink>
        </div>
      </div>
    </footer>
  )
}
