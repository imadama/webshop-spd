import { COMPANY } from "@lib/company"

export default function CompanyDetails() {
  return (
    <address className="spd-company">
      <strong>{COMPANY.name}</strong>
      {COMPANY.address && <span>{COMPANY.address}</span>}
      <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
      <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
      <span>KvK-nummer: {COMPANY.kvk}</span>
      <span>Btw-id: {COMPANY.vatId}</span>
    </address>
  )
}
