import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { buildWithdrawalEmails, parseWithdrawal } from "../../../lib/withdrawal"

const SHOP_EMAIL = process.env.WITHDRAWAL_EMAIL || "info@smartpowerdeals.nl"

// Herroepingsfunctie: de klant meldt online dat hij van de koop afziet en
// krijgt per e-mail een bevestiging met inhoud, datum en tijd.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const request = parseWithdrawal(req.body)
  if (!request) {
    res.status(400).json({ message: "Ongeldige gegevens" })
    return
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: orders } = await query.graph({
    entity: "order",
    fields: ["id", "email"],
    filters: { display_id: request.display_id },
  })

  // Alleen mailen naar het adres van de bestelling zelf. Anders kan iedereen
  // via dit formulier e-mail naar willekeurige adressen sturen.
  const order = orders.find(
    ({ email }) => email?.toLowerCase() === request.email
  )
  if (!order) {
    res.status(404).json({ message: "Bestelling niet gevonden" })
    return
  }

  const submittedAt = new Date()
  const emails = buildWithdrawalEmails(request, submittedAt)
  const notifications = req.scope.resolve(Modules.NOTIFICATION)
  const send = (to: string, data: Record<string, unknown>) =>
    notifications.createNotifications({
      to,
      channel: "email",
      template: "withdrawal",
      resource_id: order.id,
      resource_type: "order",
      data,
    })

  // Eerst de winkel: mislukt dat, dan is de melding niet aangekomen en moet
  // de klant dat weten.
  await send(SHOP_EMAIL, emails.shop)

  let confirmationSent = true
  try {
    await send(order.email!, emails.customer)
  } catch (error) {
    confirmationSent = false
    req.scope
      .resolve(ContainerRegistrationKeys.LOGGER)
      .error(
        `Herroepingsbevestiging niet verstuurd voor order ${order.id}: ${
          (error as Error).message
        }`
      )
  }

  res.json({
    submitted_at: submittedAt.toISOString(),
    confirmation_sent: confirmationSent,
  })
}
