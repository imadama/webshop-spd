import { BigNumber } from "@medusajs/framework/utils"
import Mollie from "../service"
import { POST } from "../../../api/hooks/mollie/route"
import { processPaymentWorkflow } from "@medusajs/medusa/core-flows"

jest.mock("@medusajs/medusa/core-flows", () => ({
  processPaymentWorkflow: jest.fn(),
}))

const payment = {
  id: "tr_Test123",
  status: "paid",
  amount: { currency: "EUR", value: "12.34" },
  metadata: { session_id: "payses_1" },
}
const create = jest.fn()
const get = jest.fn()
const refund = jest.fn()
const provider: Mollie = Object.assign(Object.create(Mollie.prototype), {
  client_: { payments: { create, get }, paymentRefunds: { create: refund } },
  options_: { webhookUrl: "https://app.example.org/hooks/mollie" },
  logger_: { error: jest.fn() },
})
const input = { amount: 12.34, currency_code: "eur", data: payment.metadata }
const data = {
  ...input.data,
  id: payment.id,
  expected_value: "12.34",
  expected_currency: "EUR",
}

beforeEach(() => {
  jest.clearAllMocks()
  get.mockResolvedValue(payment)
  create.mockResolvedValue({
    ...payment,
    status: "open",
    _links: { checkout: { href: "https://example.org" } },
  })
  refund.mockResolvedValue({ id: "re_1", status: "queued" })
})

it.each([
  [100, "100.00"],
  [12.34, "12.34"],
  [0.01, "0.01"],
] as const)("sends %s in major units", async (amount, value) => {
  const result = await provider.initiatePayment({
    ...input,
    amount: new BigNumber(amount),
  })
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({
      amount: { currency: "EUR", value },
      webhookUrl: "https://app.example.org/hooks/mollie",
      metadata: payment.metadata,
    })
  )
  expect(result.data).toMatchObject({
    expected_value: value,
    checkout_url: "https://example.org",
  })
})

it.each([0, -1, NaN, 0.001])("rejects invalid amount %s", async (amount) => {
  await expect(provider.initiatePayment({ ...input, amount })).rejects.toThrow()
  expect(create).not.toHaveBeenCalled()
})

it("refunds the exact partial amount", async () => {
  await provider.refundPayment({ data, amount: 2.45 })
  expect(refund).toHaveBeenCalledWith({
    paymentId: payment.id,
    amount: { currency: "EUR", value: "2.45" },
  })
})

it("records an already paid payment as captured", async () => {
  expect((await provider.authorizePayment({ data })).status).toBe("captured")
})
it("refuses legacy or mismatched sessions", async () => {
  for (const bad of [
    { id: payment.id },
    { ...data, expected_value: "1234.00" },
    { ...data, expected_currency: "USD" },
    { ...data, session_id: "other" },
  ]) {
    await expect(provider.authorizePayment({ data: bad })).rejects.toThrow()
  }
})
it("does not claim an open payment was captured", async () => {
  get.mockResolvedValueOnce({ ...payment, status: "open" })
  await expect(provider.capturePayment({ data })).rejects.toThrow()
})

const run = jest.fn()
async function notify(status: string, amount = 12.34, id = payment.id) {
  get.mockResolvedValue({ ...payment, status })
  const module = {
    getWebhookActionAndData: jest.fn(({ payload }) =>
      provider.getWebhookActionAndData(payload)
    ),
    retrievePaymentSession: async () => ({
      provider_id: "pp_mollie_mollie",
      data,
      amount,
      currency_code: "eur",
    }),
  }
  ;(processPaymentWorkflow as unknown as jest.Mock).mockReturnValue({ run })
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
    end: jest.fn(),
  }
  await POST(
    { body: { id }, scope: { resolve: () => module } } as any,
    res as any
  )
  return { res, module }
}

it("routes a paid webhook to the correct provider without multiplying by 100", async () => {
  const { res, module } = await notify("paid")
  expect(module.getWebhookActionAndData).toHaveBeenCalledWith(
    expect.objectContaining({ provider: "mollie_mollie" })
  )
  expect(Number(run.mock.calls[0][0].input.data.amount)).toBe(12.34)
  expect(res.status).toHaveBeenCalledWith(200)
})
it.each(["pending", "open", "failed", "expired", "canceled"])(
  "ignores %s notifications",
  async (status) => {
    await notify(status)
    expect(run).not.toHaveBeenCalled()
  }
)
it("rejects an incorrect total", async () => {
  expect((await notify("paid", 1234)).res.status).toHaveBeenCalledWith(409)
  expect(run).not.toHaveBeenCalled()
})
it("rejects an invalid id before contacting Mollie", async () => {
  expect(
    (await notify("paid", 12.34, "invalid")).res.status
  ).toHaveBeenCalledWith(400)
  expect(get).not.toHaveBeenCalled()
})

it("passes retries to Medusa with the same session and no second payment request", async () => {
  await notify("paid")
  await notify("paid")
  expect(run.mock.calls.map(([event]) => event.input.data.session_id)).toEqual([
    "payses_1",
    "payses_1",
  ])
  expect(create).not.toHaveBeenCalled()
})

it("propagates temporary Mollie errors so the webhook can be retried", async () => {
  get.mockRejectedValueOnce(new Error("timeout"))
  await expect(notify("paid")).rejects.toThrow("timeout")
  expect(run).not.toHaveBeenCalled()
})
