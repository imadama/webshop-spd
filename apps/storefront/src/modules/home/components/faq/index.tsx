import { Plus } from "@medusajs/icons"
import { POLICY } from "@lib/company"

const questions = [
  {
    question: "Heb ik een kabel van 11 of 22 kW nodig?",
    answer:
      "Kijk hoeveel kW je auto aankan bij een gewone laadpaal. Tot 11 kW is een 11 kW-kabel genoeg. Met een zwaardere kabel laadt je auto dan niet sneller.",
  },
  {
    question: "Hoe lang moet de kabel zijn?",
    answer:
      "Meet van de laadpaal tot de laadklep, ook als je andersom parkeert. Neem wat extra, zodat de kabel niet strak staat.",
  },
  {
    question: "Wat is het verschil tussen een laadkabel en een mobiele lader?",
    answer:
      "Een losse laadkabel verbindt je auto met een geschikt laadpunt. Een mobiele lader heeft een eigen regelunit en een aansluiting voor een stroompunt. Controleer bij het product welke aansluiting nodig is.",
  },
  {
    question: "Hoe weet ik of een product bij mijn auto past?",
    answer:
      "De meeste nieuwe elektrische auto's in Europa hebben een Type 2-aansluiting. Sommige oudere auto's, zoals de eerste Nissan Leaf, hebben Type 1. Twijfel je? Mail je auto, het bouwjaar en je laadpaal naar info@smartpowerdeals.nl.",
  },
  {
    question: "Wanneer heb ik mijn bestelling in huis?",
    answer: POLICY.delivery,
  },
  {
    question: "Kan ik mijn bestelling terugsturen?",
    answer: `Ja, meld het tot ${POLICY.withdrawalDays} dagen na ontvangst via "Overeenkomst herroepen" onderaan de site. Je hoeft geen reden te geven en wij betalen het terugsturen.`,
  },
  {
    question: "Waar kan ik terecht met een vraag over mijn bestelling?",
    answer:
      "Mail naar info@smartpowerdeals.nl en vermeld je bestelnummer. Ook voor vragen over levering, een retour of een product kun je ons op dit adres bereiken.",
  },
]

export default function Faq() {
  return (
    <section className="spd-faq-section" aria-labelledby="faq-title">
      <div className="spd-container spd-section spd-faq-grid">
        <div>
          <p className="spd-eyebrow">Goed om te weten</p>
          <h2 id="faq-title">Nog een vraag?</h2>
          <p>We helpen je graag verder.</p>
          <a href="mailto:info@smartpowerdeals.nl" className="spd-text-link">
            info@smartpowerdeals.nl
          </a>
        </div>
        <div>
          {questions.map(({ question, answer }) => (
            <details key={question} className="spd-faq-item">
              <summary>
                {question}
                <Plus aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
