import { Metadata } from "next"
import CompanyDetails from "@modules/content/components/company-details"
import ContentPage from "@modules/content/templates/content-page"

export const metadata: Metadata = {
  title: "Contact",
  description: "Bel of mail SmartPowerDeals met je vraag.",
}

export default function ContactPage() {
  return (
    <ContentPage
      eyebrow="We helpen je verder"
      title="Contact"
      intro="Heb je een vraag over een product of je bestelling? Bel of mail ons."
    >
      <h2>Onze gegevens</h2>
      <CompanyDetails />
      <h2>Weet je niet welke kabel je nodig hebt?</h2>
      <p>
        Mail ons het merk, model en bouwjaar van je auto. Zet er ook bij welke
        laadpaal je gebruikt. Dan zeggen wij welke kabel past.
      </p>
      <h2>Vraag over een bestelling?</h2>
      <p>Zet je bestelnummer in je mail. Dan kunnen we je sneller helpen.</p>
    </ContentPage>
  )
}
