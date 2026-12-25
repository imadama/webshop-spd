import Breadcrumbs from "@modules/common/components/breadcrumbs"

export default function ContentPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string
  title: string
  intro: string
  children: React.ReactNode
}) {
  return (
    <div className="spd-page spd-container">
      <Breadcrumbs items={[{ label: title }]} />
      <header className="spd-page-intro">
        <p className="spd-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      <div className="spd-content">{children}</div>
    </div>
  )
}
