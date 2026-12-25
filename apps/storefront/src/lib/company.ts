/**
 * Bedrijfsgegevens en winkelbeleid. Footer, contactpagina, voorwaarden en
 * productpagina's lezen allemaal hieruit, zodat ze niet uit elkaar lopen.
 */
export const COMPANY = {
  name: "SmartPowerDeals",
  phone: "085-3697127",
  phoneHref: "tel:+31853697127",
  email: "info@smartpowerdeals.nl",
  kvk: "92124232",
  vatId: "NL004937962B32",
  // TODO vóór livegang: vestigingsadres is wettelijk verplicht.
  address: null as string | null,
}

export const POLICY = {
  delivery: "Voor 22:00 besteld, binnen 1 tot 2 werkdagen in huis.",
  withdrawalDays: 14,
  // TODO vóór livegang: wie betaalt het terugsturen, en hoeveel kost het
  // ongeveer? Zolang dit leeg is, belooft de site er niets over.
  returnCosts: null as string | null,
}
