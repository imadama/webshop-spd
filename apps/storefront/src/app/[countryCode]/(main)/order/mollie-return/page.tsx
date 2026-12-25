import { Metadata } from "next"
import MollieReturn from "./mollie-return"

export const metadata: Metadata = { title: "Betaling verwerken" }

export default function MollieReturnPage() {
  return <MollieReturn />
}
