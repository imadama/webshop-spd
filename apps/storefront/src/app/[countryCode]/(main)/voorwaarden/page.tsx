import { Metadata } from "next"
import { COMPANY, POLICY } from "@lib/company"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CompanyDetails from "@modules/content/components/company-details"
import ContentPage from "@modules/content/templates/content-page"

export const metadata: Metadata = {
  title: "Algemene voorwaarden",
  description: "De afspraken als je iets koopt bij SmartPowerDeals.",
}

export default function TermsPage() {
  return (
    <ContentPage
      eyebrow="Onze afspraken"
      title="Algemene voorwaarden"
      intro="Deze afspraken gelden als je als consument iets koopt bij SmartPowerDeals."
    >
      <h2>1. Wie wij zijn</h2>
      <CompanyDetails />
      <h2>2. Je bestelling</h2>
      <p>
        De koop is rond als je bestelling is geplaatst en betaald. Je krijgt
        daarna een bevestiging per e-mail. Zie je een duidelijke fout in een
        prijs of tekst, of zien wij die zelf? Dan nemen we contact met je op.
      </p>
      <h2>3. Prijzen en betalen</h2>
      <p>
        Alle prijzen in de winkel zijn in euro en inclusief btw. Verzendkosten
        zie je voordat je bestelt. Je betaalt via Mollie, met een van de
        betaalmethoden die je bij het afrekenen ziet.
      </p>
      <h2>4. Levering</h2>
      <p>
        {POLICY.delivery} Lukt dat niet, dan laten we het je weten. Raakt je
        pakket onderweg kwijt of beschadigd, dan lossen wij dat op.
      </p>
      <h2>5. Bedenktijd</h2>
      <p>
        Je kunt je aankoop zonder reden terugdraaien tot {POLICY.withdrawalDays}{" "}
        dagen na ontvangst. {POLICY.returnCosts} Hoe dat werkt, lees je bij{" "}
        <LocalizedClientLink href="/verzenden-en-retourneren">
          Verzenden en retourneren
        </LocalizedClientLink>
        .
      </p>
      <h2>6. Garantie</h2>
      <p>
        Een product moet doen wat je ervan mag verwachten. Is dat niet zo, dan
        heb je recht op reparatie, een nieuw product of je geld terug, zoals de
        wet dat regelt.
      </p>
      <p>
        {POLICY.warranty} Staat er bij een product een langere garantie, dan
        geldt die. Garantie komt bovenop je wettelijke rechten en neemt ze nooit
        weg, ook niet na dat jaar.
      </p>
      <h2>7. Veilig gebruik</h2>
      <p>
        Lees de handleiding voordat je het product gebruikt. Laat vaste
        laadpalen, omvormers en andere vaste aansluitingen installeren door een
        vakman.
      </p>
      <h2>8. Klachten</h2>
      <p>
        Mail je klacht naar{" "}
        <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Komen we er
        samen niet uit, dan kun je naar de rechter. Nederlands recht geldt. Woon
        je in een ander land, dan houd je ook de bescherming van de regels daar.
      </p>
    </ContentPage>
  )
}
