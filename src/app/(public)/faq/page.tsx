import type { Metadata } from "next";

export const metadata: Metadata = { title: "Questions" };

const QUESTIONS = [
  ["When does a quote count against the budget?", "Only when its status is booked. A requested quote can still warn you if it is larger than the remainder. A declined quote is ignored by the sum."],
  ["Will Hostwork stop me from booking an overage?", "The coordinator warns. The quote is still saved, because the desk is a record and not a payment gate."],
  ["What does the budget watch flag do?", "budgetWatchEnabled turns the warnings and the BUDGET_CHECK job on or off. The booked total on each event stays visible either way."],
  ["Can staff delete a user or change roles?", "No. Those actions stay with an administrator. Staff can update a person's name and title, and new accounts they create are planners."],
  ["Does the price list charge a card?", "No. Hostwork has no payment processor. The plans describe the desk. Write the studio if you want to talk about a house account."],
  ["Where are amounts stored?", "As integer cents. A quote of $5,200.00 is 520000 cents. The ledger shows both the currency and the cent count."],
];

export default function FaqPage() {
  return (
    <article className="mx-auto w-[min(760px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Questions</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">Before the first seating.</h1>
      <div className="mt-8">
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} className="faq">
            <summary>{question}</summary>
            <p className="mt-2 text-muted">{answer}</p>
          </details>
        ))}
      </div>
    </article>
  );
}
