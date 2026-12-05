import { money } from "./format";

export type QuoteRow = {
  id?: string;
  amountCents: number;
  status: string;
};

export function sumBooked(quotes: QuoteRow[], excludeId?: string) {
  return quotes.reduce((sum, quote) => {
    if (quote.status !== "booked") return sum;
    if (excludeId && quote.id === excludeId) return sum;
    return sum + quote.amountCents;
  }, 0);
}

export function budgetSnapshot(budgetCents: number, quotes: QuoteRow[]) {
  const bookedCents = sumBooked(quotes);
  const remainingCents = budgetCents - bookedCents;
  return {
    budgetCents,
    bookedCents,
    remainingCents,
    over: bookedCents > budgetCents,
  };
}

export type WatchKind = "none" | "booked" | "requested";

export type QuoteWatch = {
  warn: boolean;
  remainingBefore: number;
  projectedBooked: number;
  kind: WatchKind;
};

export function quoteWatch(input: {
  budgetCents: number;
  quotes: QuoteRow[];
  quoteId?: string;
  amountCents: number;
  status: string;
}): QuoteWatch {
  const bookedOthers = sumBooked(input.quotes, input.quoteId);
  const remainingBefore = input.budgetCents - bookedOthers;
  if (input.status === "declined") {
    return { warn: false, remainingBefore, projectedBooked: bookedOthers, kind: "none" };
  }
  if (input.status === "booked") {
    const projectedBooked = bookedOthers + input.amountCents;
    return {
      warn: projectedBooked > input.budgetCents,
      remainingBefore,
      projectedBooked,
      kind: "booked",
    };
  }
  return {
    warn: input.amountCents > remainingBefore,
    remainingBefore,
    projectedBooked: bookedOthers,
    kind: "requested",
  };
}

export function coordinatorWarning(input: {
  eventName: string;
  budgetCents: number;
  amountCents: number;
  watch: QuoteWatch;
}) {
  if (!input.watch.warn) return "";
  const left =
    input.watch.remainingBefore < 0
      ? `${money(Math.abs(input.watch.remainingBefore))} already past the budget`
      : `${money(input.watch.remainingBefore)} still left`;
  if (input.watch.kind === "booked") {
    return `Coordinator: booking ${money(input.amountCents)} on ${input.eventName} takes booked quotes to ${money(input.watch.projectedBooked)}. The budget is ${money(input.budgetCents)}, with ${left} before this booking.`;
  }
  return `Coordinator: this ${money(input.amountCents)} quote on ${input.eventName} is larger than the room left in the budget (${left} of ${money(input.budgetCents)}).`;
}

export function assertBudgetMath() {
  const over = budgetSnapshot(800_000, [
    { amountCents: 520_000, status: "booked" },
    { amountCents: 410_000, status: "booked" },
    { amountCents: 180_000, status: "requested" },
  ]);
  if (over.bookedCents !== 930_000 || over.remainingCents !== -130_000 || !over.over) {
    throw new Error("The over-budget fixture did not sum booked quotes.");
  }

  const within = budgetSnapshot(1_200_000, [
    { amountCents: 350_000, status: "booked" },
    { amountCents: 280_000, status: "booked" },
    { amountCents: 90_000, status: "declined" },
    { amountCents: 90_000, status: "requested" },
  ]);
  if (within.bookedCents !== 630_000 || within.remainingCents !== 570_000 || within.over) {
    throw new Error("The within-budget fixture counted a quote that is not booked.");
  }

  const requested = quoteWatch({
    budgetCents: 1_200_000,
    quotes: [
      { id: "lawn", amountCents: 350_000, status: "booked" },
      { id: "lunch", amountCents: 280_000, status: "booked" },
    ],
    amountCents: 700_000,
    status: "requested",
  });
  if (!requested.warn || requested.projectedBooked !== 630_000) {
    throw new Error("A requested quote larger than the remainder should warn.");
  }

  const fits = quoteWatch({
    budgetCents: 1_200_000,
    quotes: [
      { id: "lawn", amountCents: 350_000, status: "booked" },
      { id: "lunch", amountCents: 280_000, status: "booked" },
    ],
    amountCents: 90_000,
    status: "booked",
  });
  if (fits.warn || fits.projectedBooked !== 720_000) {
    throw new Error("A booking inside the remainder should stay quiet.");
  }

  const replaced = quoteWatch({
    budgetCents: 800_000,
    quotes: [
      { id: "hall", amountCents: 520_000, status: "booked" },
      { id: "food", amountCents: 410_000, status: "booked" },
    ],
    quoteId: "food",
    amountCents: 200_000,
    status: "booked",
  });
  if (replaced.warn || replaced.projectedBooked !== 720_000) {
    throw new Error("Replacing a booked quote should drop the previous amount.");
  }

  const declined = quoteWatch({
    budgetCents: 800_000,
    quotes: [
      { id: "hall", amountCents: 520_000, status: "booked" },
      { id: "food", amountCents: 410_000, status: "booked" },
    ],
    quoteId: "food",
    amountCents: 410_000,
    status: "declined",
  });
  if (declined.warn || declined.projectedBooked !== 520_000) {
    throw new Error("Declining a quote should remove it from the booked sum.");
  }
}
