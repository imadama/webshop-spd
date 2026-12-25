import { Metadata } from "next"
import { COMPANY } from "@lib/company"
import CompanyDetails from "@modules/content/components/company-details"
import ContentPage from "@modules/content/templates/content-page"

export const metadata: Metadata = {
  title: "Privacy",
  description: "Welke gegevens SmartPowerDeals gebruikt, en waarom.",
}

export default function PrivacyPage() {
  return (
    <ContentPage
      eyebrow="Jouw gegevens"
      title="Privacy"
      intro="Hier lees je welke gegevens we gebruiken, waarom, en wat jouw rechten zijn."
    >
      <h2>Welke gegevens we gebruiken</h2>
      <ul>
        <li>
          <strong>Bij een bestelling:</strong> je naam, adres, e-mailadres,
          telefoonnummer als je dat invult, en wat je hebt gekocht. Die hebben
          we nodig om de koop uit te voeren.
        </li>
        <li>
          <strong>Bij een account:</strong> je inloggegevens en opgeslagen
          adressen.
        </li>
        <li>
          <strong>Bij een vraag of retour:</strong> wat je ons mailt of invult.
          Die gebruiken we om je te helpen.
        </li>
      </ul>
      <h2>Met wie we gegevens delen</h2>
      <p>
        We verkopen je gegevens niet. We delen alleen wat nodig is met Mollie
        voor je betaling, met de bezorger van je pakket, en met bedrijven die
        onze website en e-mail laten werken.
      </p>
      <h2>Hoe lang we ze bewaren</h2>
      <p>
        Gegevens over bestellingen bewaren we 7 jaar, omdat de Belastingdienst
        dat vraagt. Andere gegevens bewaren we niet langer dan nodig is.
      </p>
      <h2>Cookies</h2>
      <p>
        We gebruiken alleen cookies die nodig zijn om de winkel te laten werken.
        Ze onthouden bijvoorbeeld je winkelwagen en of je bent ingelogd.
      </p>
      <h2>Jouw rechten</h2>
      <p>
        Je mag je gegevens inzien, laten verbeteren, laten verwijderen of
        meenemen. Je mag ook bezwaar maken tegen het gebruik. Mail daarvoor naar{" "}
        <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Ben je het niet
        met ons eens, dan kun je een klacht indienen bij de{" "}
        <a href="https://www.autoriteitpersoonsgegevens.nl">
          Autoriteit Persoonsgegevens
        </a>
        .
      </p>
      <h2>Wie verantwoordelijk is</h2>
      <CompanyDetails />
    </ContentPage>
  )
}
