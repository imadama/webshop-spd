"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { completeMollieOrder } from "@lib/data/cart"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading, Text } from "@modules/common/components/ui"

export default function MollieReturn() {
  const router = useRouter()
  const started = useRef(false)
  const [unconfirmed, setUnconfirmed] = useState(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    // A same-site action receives the strict cart cookie after the external
    // redirect and can update cookies and invalidate Next.js cache tags.
    completeMollieOrder().then(
      (result) => {
        if (result === "unconfirmed") setUnconfirmed(true)
        else router.replace(result)
      },
      () => setUnconfirmed(true),
    )
  }, [router])

  return (
    <div className="content-container flex flex-col items-center justify-center py-24 gap-6 text-center">
      <Heading level="h1" className="text-2xl">
        {unconfirmed ? "Betaling nog niet bevestigd" : "Betaling controleren…"}
      </Heading>
      {unconfirmed && (
        <>
          <Text className="text-ui-fg-subtle max-w-md">
            Controleer je e-mail en je bestellingen voordat je opnieuw betaalt.
            Is het bedrag afgeschreven en heb je geen bevestiging ontvangen?
            Neem dan contact met ons op.
          </Text>
          <LocalizedClientLink href="/account/orders">Mijn bestellingen bekijken</LocalizedClientLink>
          <LocalizedClientLink href="/cart">Terug naar winkelwagen</LocalizedClientLink>
        </>
      )}
    </div>
  )
}
