"use server"

import { sdk } from "@lib/config"

export type WithdrawalInput = {
  name: string
  email: string
  order_number: string
  items: string
}

export type WithdrawalResult =
  | { ok: true; submitted_at: string; confirmation_sent: boolean }
  | { ok: false; reason: "not_found" | "failed" }

export async function submitWithdrawal(
  input: WithdrawalInput
): Promise<WithdrawalResult> {
  try {
    const result = await sdk.client.fetch<{
      submitted_at: string
      confirmation_sent: boolean
    }>("/store/withdrawal", { method: "POST", body: input, cache: "no-store" })
    return { ok: true, ...result }
  } catch (error) {
    const status = (error as { status?: number }).status
    return {
      ok: false,
      reason: status === 404 || status === 400 ? "not_found" : "failed",
    }
  }
}
