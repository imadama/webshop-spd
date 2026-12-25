import { Metadata } from "next"
import { COMPANY, POLICY } from "@lib/company"
import WithdrawalForm from "@modules/content/components/withdrawal-form"
import ContentPage from "@modules/content/templates/content-page"

export const metadata: Metadata = {
  title: "Overeenkomst herroepen",
  description: "Draai je aankoop bij SmartPowerDeals terug.",
}

export default function WithdrawalPage() {
  return (
    <ContentPage
      eyebrow="Aankoop terugdraaien"
      title="Overeenkomst herroepen"
      intro={`Wil je toch van je aankoop af? Meld het hier tot ${POLICY.withdrawalDays} dagen na ontvangst. Je hoeft geen reden te geven.`}
    >
      <WithdrawalForm />
      <p>
        Lukt het niet? Mail dan je naam en bestelnummer naar{" "}
        <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. Dat telt ook.
      </p>
    </ContentPage>
  )
}
