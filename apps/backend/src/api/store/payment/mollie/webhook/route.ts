import type { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { Modules } from "@medusajs/framework/utils"
import { processPaymentWorkflow } from "@medusajs/medusa/core-flows"

// Mollie posts `id={paymentId}` as application/x-www-form-urlencoded.
// Re-fetch the payment from Mollie before handing confirmed sessions to Medusa.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const paymentModule = req.scope.resolve(Modules.PAYMENT)

  const id =
    (req.body as Record<string, string> | undefined)?.id ??
    (req.query?.id as string | undefined)

  if (typeof id !== "string" || !/^tr_[a-zA-Z0-9]+$/.test(id)) {
    res.status(400).json({ message: "Invalid payment id" })
    return
  }

  const event = await paymentModule.getWebhookActionAndData({
    provider: "mollie_mollie",
    payload: {
      data: { id },
      rawData: Buffer.from(new URLSearchParams({ id }).toString()),
      headers: req.headers as Record<string, string>,
    },
  })

  if (event.action === "authorized" && event.data?.session_id) {
    const session = await paymentModule.retrievePaymentSession(
      event.data.session_id
    )
    if (
      session.provider_id !== "pp_mollie_mollie" ||
      session.data?.id !== id ||
      Number(session.amount) !== Number(event.data.amount) ||
      session.currency_code.toUpperCase() !== session.data.expected_currency
    ) {
      res.status(409).json({ message: "Mollie payment does not match session" })
      return
    }
    await processPaymentWorkflow(req.scope).run({ input: event })
  }

  res.status(200).end()
}
