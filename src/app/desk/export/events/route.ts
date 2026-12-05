import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { eventScope } from "@/lib/access";
import { budgetSnapshot } from "@/lib/budget";
import { toCsv } from "@/lib/csv";
import { dateInputValue } from "@/lib/format";

export async function GET() {
  const user = await requireUser();
  const events = await prisma.event.findMany({
    where: eventScope(user),
    include: { quotes: true, owner: true },
    orderBy: { date: "asc" },
  });
  const csv = toCsv(
    ["name", "date", "status", "city", "ownerEmail", "budgetCents", "bookedCents", "remainingCents"],
    events.map((event) => {
      const snap = budgetSnapshot(event.budgetCents, event.quotes);
      return [
        event.name,
        dateInputValue(event.date),
        event.status,
        event.city,
        event.owner.email,
        snap.budgetCents,
        snap.bookedCents,
        snap.remainingCents,
      ];
    }),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hostwork-events.csv"',
    },
  });
}
