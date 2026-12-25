import Smtp from "../service"
import orderPlaced from "../../../subscribers/order-placed"
import { Modules } from "@medusajs/framework/utils"

const sendMail = jest.fn().mockResolvedValue({ messageId: "test" })
const smtp: Smtp = Object.assign(Object.create(Smtp.prototype), {
  options_: { from: "shop@example.invalid" },
  transporter_: { sendMail },
})
beforeEach(() => { sendMail.mockClear() })

it("requests Medusa totals and renders the full EUR amount in both parts", async () => {
  const retrieveOrder = jest.fn().mockResolvedValue({
    id: "order_test", display_id: 7, currency_code: "eur", total: "22.99",
    email: "customer@example.invalid",
  })
  await orderPlaced({
    event: { data: { id: "order_test" } },
    container: { resolve: (key: string) => key === Modules.ORDER
      ? { retrieveOrder } : { createNotifications: smtp.send.bind(smtp) } },
  } as any)
  expect(retrieveOrder.mock.calls[0][1].select).toContain("total")
  expect(sendMail).toHaveBeenCalledTimes(1)
  const message = sendMail.mock.calls[0][0]
  expect(message.subject).toContain("#7")
  for (const body of [message.text, message.html]) expect(body).toContain("€ 22,99")
})

it.each([null, undefined, NaN, -10])("does not mail an invalid total %s", async total => {
  await expect(smtp.send({ to: "customer@example.invalid", template: "order-placed",
    data: { total }, channel: "email" })).rejects.toThrow("order total")
  expect(sendMail).not.toHaveBeenCalled()
})
