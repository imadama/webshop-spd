import { Metadata } from "next"
import { COMPANY, POLICY } from "@lib/company"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ContentPage from "@modules/content/templates/content-page"

export const metadata: Metadata = {
  title: "Verzenden en retourneren",
  description:
    "Lees wanneer je bestelling komt en hoe je een product terugstuurt.",
}

export default function ShippingReturnsPage() {
  return (
    <ContentPage
      eyebrow="Goed om te weten"
      title="Verzenden en retourneren"
      intro="Hier lees je wanneer je bestelling komt en hoe je iets terugstuurt."
    >
      <h2>Levertijd</h2>
      <p>{POLICY.delivery}</p>
      <h2>Verzendkosten</h2>
      <p>
        We bezorgen in Nederland en België. De verzendkosten zie je bij het
        afrekenen, voordat je betaalt.
      </p>
      <h2>{POLICY.withdrawalDays} dagen bedenktijd</h2>
      <p>
        Je mag je aankoop zonder reden terugdraaien. Dat kan tot{" "}
        {POLICY.withdrawalDays} dagen na de dag waarop je het product hebt
        gekregen.
      </p>
      <ol>
        <li>
          Meld je retour via{" "}
          <LocalizedClientLink href="/herroepen">
            Overeenkomst herroepen
          </LocalizedClientLink>
          , of mail naar <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          .
        </li>
        <li>
          Je krijgt van ons het retouradres. Stuur het product binnen{" "}
          {POLICY.withdrawalDays} dagen na je melding terug.
        </li>
        <li>
          Je krijgt je geld binnen 14 dagen na je melding terug, met de gewone
          verzendkosten van je bestelling. We mogen wachten tot we het product
          hebben, of tot je laat zien dat je het hebt verstuurd.
        </li>
      </ol>
      <h2>Kosten van terugsturen</h2>
      <p>{POLICY.returnCosts}</p>
      <p>
        Je mag het product bekijken en proberen zoals in een winkel. Heb je het
        meer gebruikt dan nodig was? Dan mogen we een deel van de waarde
        inhouden.
      </p>
      <h2>Garantie</h2>
      <p>
        {POLICY.warranty} Je wettelijke rechten blijven daarnaast altijd gelden.
      </p>
      <h2>Is je product kapot of klopt het niet?</h2>
      <p>
        Gebruik het dan niet meer en mail ons met je bestelnummer en een foto.
        Je hebt recht op een goed product. We zoeken samen een oplossing.
      </p>
    </ContentPage>
  )
}
