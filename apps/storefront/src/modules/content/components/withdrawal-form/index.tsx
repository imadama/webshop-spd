"use client"

import { FormEvent, useState } from "react"
import { COMPANY } from "@lib/company"
import {
  submitWithdrawal,
  WithdrawalInput,
  WithdrawalResult,
} from "@lib/data/withdrawal"
import Input from "@modules/common/components/input"

const EMPTY: WithdrawalInput = {
  name: "",
  email: "",
  order_number: "",
  items: "",
}

export default function WithdrawalForm() {
  const [values, setValues] = useState(EMPTY)
  const [step, setStep] = useState<"form" | "confirm">("form")
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<WithdrawalResult | null>(null)

  const update =
    (key: keyof WithdrawalInput) => (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [key]: event.target.value }))

  const review = (event: FormEvent) => {
    event.preventDefault()
    setResult(null)
    setStep("confirm")
  }

  const confirm = async () => {
    setSubmitting(true)
    const outcome = await submitWithdrawal(values).catch(
      (): WithdrawalResult => ({ ok: false, reason: "failed" })
    )
    setResult(outcome)
    setSubmitting(false)
    if (!outcome.ok) setStep("form")
  }

  if (result?.ok) {
    return (
      <div className="spd-notice" role="status">
        <h2>Je herroeping is ontvangen</h2>
        <p>
          Bestelling {values.order_number}, gemeld op{" "}
          {new Date(result.submitted_at).toLocaleString("nl-NL", {
            dateStyle: "long",
            timeStyle: "short",
            timeZone: "Europe/Amsterdam",
          })}
          .
        </p>
        <p>
          {result.confirmation_sent
            ? `We hebben een bevestiging gestuurd naar ${values.email}. Daarna hoor je van ons waar je het product naartoe stuurt.`
            : `De bevestiging per e-mail is niet gelukt. Bewaar deze pagina of maak een schermafbeelding. Mail ons gerust via ${COMPANY.email}.`}
        </p>
      </div>
    )
  }

  if (step === "confirm") {
    return (
      <div className="spd-notice">
        <h2>Klopt dit?</h2>
        <dl>
          <dt>Naam</dt>
          <dd>{values.name}</dd>
          <dt>E-mailadres</dt>
          <dd>{values.email}</dd>
          <dt>Bestelnummer</dt>
          <dd>{values.order_number}</dd>
          <dt>Producten</dt>
          <dd>{values.items || "De hele bestelling"}</dd>
        </dl>
        <div className="spd-notice-actions">
          <button
            type="button"
            className="spd-button"
            onClick={confirm}
            disabled={submitting}
          >
            {submitting ? "Bezig met versturen..." : "Herroeping bevestigen"}
          </button>
          <button
            type="button"
            className="spd-text-link"
            onClick={() => setStep("form")}
            disabled={submitting}
          >
            Terug
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="spd-withdrawal-form" onSubmit={review}>
      {result && !result.ok && (
        <p className="spd-form-error" role="alert">
          {result.reason === "not_found"
            ? "We vinden geen bestelling met dit nummer en e-mailadres. Kijk in je bevestigingsmail of beide kloppen."
            : `Het versturen is niet gelukt. Probeer het nog eens, of mail je naam en bestelnummer naar ${COMPANY.email}.`}
        </p>
      )}
      <Input
        label="Naam"
        name="name"
        autoComplete="name"
        maxLength={200}
        required
        value={values.name}
        onChange={update("name")}
      />
      <Input
        label="E-mailadres van je bestelling"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={320}
        required
        value={values.email}
        onChange={update("email")}
      />
      <Input
        label="Bestelnummer"
        name="order_number"
        inputMode="numeric"
        pattern="#?[0-9]+"
        title="Vul alleen het nummer in, bijvoorbeeld 1024"
        required
        value={values.order_number}
        onChange={update("order_number")}
      />
      <Input
        label="Welke producten? Laat leeg voor de hele bestelling"
        name="items"
        maxLength={1000}
        value={values.items}
        onChange={update("items")}
      />
      <button type="submit" className="spd-button">
        Verder
      </button>
    </form>
  )
}
