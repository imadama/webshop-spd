"use client"

import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { completeMollieOrder } from "@lib/data/cart"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading, Text } from "@modules/common/components/ui"

export default function MollieReturn() {
  const router = useRouter()
  const checking = useRef(false)
  const [status, setStatus] = useState<"checking" | "unconfirmed" | "missing-session">("checking")

  const checkPayment = useCallback(async () => {
    if (checking.current) return
    checking.current = true
    setStatus("checking")
    // A same-site action receives the strict cart cookie after the external
    // redirect and can update cookies and invalidate Next.js cache tags.
    const result = await completeMollieOrder().catch(() => "unconfirmed")
    if (result !== "unconfirmed" && result !== "missing-session") {
      router.replace(result)
      return
    }
    checking.current = false
    setStatus(result)
  }, [router])

  useEffect(() => {
    void checkPayment()
  }, [checkPayment])

  return (
    <div className="content-container flex flex-col items-center justify-center py-24 gap-6 text-center">
      <Heading level="h1" className="text-2xl" aria-live="polite">
        {status === "checking" ? "Betaling controleren…" : status === "missing-session"
          ? "Betaalstatus niet beschikbaar"
          : "Betaling nog niet bevestigd"}
      </Heading>
      {status !== "checking" && (
        <>
          <Text className="text-ui-fg-subtle max-w-md">
            {status === "missing-session" && "We kunnen de betaling in deze browser niet terugvinden. "}
            Controleer je e-mail en je bankrekening. Is het bedrag afgeschreven?
            Betaal dan niet opnieuw.
          </Text>
          {status === "unconfirmed" && (
            <Button type="button" onClick={checkPayment}>
              Betaalstatus opnieuw controleren
            </Button>
          )}
          <Text className="max-w-md">
            Nog geen bevestiging? Bel{" "}
            <a className="underline" href="tel:+31853697127">085 369 71 27</a>{" "}
            of mail{" "}
            <a className="underline" href="mailto:info@smartpowerdeals.nl">
              info@smartpowerdeals.nl
            </a>.
          </Text>
          <LocalizedClientLink href="/account/orders">Mijn bestellingen bekijken</LocalizedClientLink>
          <LocalizedClientLink href="/cart">Terug naar winkelwagen</LocalizedClientLink>
        </>
      )}
    </div>
  )
}
