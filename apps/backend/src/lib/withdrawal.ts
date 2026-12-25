export type WithdrawalRequest = {
  name: string
  email: string
  display_id: number
  items: string
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : ""

export function parseWithdrawal(body: unknown): WithdrawalRequest | null {
  const data = (body ?? {}) as Record<string, unknown>
  const name = text(data.name, 200)
  const email = text(data.email, 320).toLowerCase()
  const number = /^#?(\d{1,9})$/.exec(text(data.order_number, 20))

  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !number) {
    return null
  }

  return {
    name,
    email,
    display_id: Number(number[1]),
    items: text(data.items, 1000),
  }
}

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!
  )

export function buildWithdrawalEmails(
  request: WithdrawalRequest,
  submittedAt: Date
) {
  const when = submittedAt.toLocaleString("nl-NL", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Amsterdam",
  })
  const statement = [
    `Naam: ${request.name}`,
    `E-mailadres: ${request.email}`,
    `Bestelnummer: ${request.display_id}`,
    `Producten: ${request.items || "de hele bestelling"}`,
    `Gemeld op: ${when}`,
  ].join("\n")

  const mail = (subject: string, body: string) => ({
    subject,
    text: body,
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px;color:#111;white-space:pre-line">${escapeHtml(
      body
    )}</div>`,
  })

  return {
    shop: mail(
      `Herroeping van bestelling #${request.display_id}`,
      `Een klant herroept een bestelling.\n\n${statement}\n\nStuur de klant het retouradres. Betaal binnen 14 dagen na deze melding terug.`
    ),
    customer: mail(
      `We hebben je herroeping ontvangen (bestelling #${request.display_id})`,
      `Hoi ${request.name},\n\nJe hebt je aankoop bij SmartPowerDeals herroepen. Dit hebben we ontvangen:\n\n${statement}\n\nJe hoort van ons waar je het product naartoe stuurt. Bewaar deze e-mail als bewijs.\n\nSmartPowerDeals\ninfo@smartpowerdeals.nl`
    ),
  }
}
