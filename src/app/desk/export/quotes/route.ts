import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { eventScope } from "@/lib/access";
import { toCsv } from "@/lib/csv";

export async function GET() {
  const user = await requireUser();
  const quotes = await prisma.vendorQuote.findMany({
    where: { event: eventScope(user) },
    include: { event: true, vendor: true },
    orderBy: { createdAt: "asc" },
  });
  const csv = toCsv(
    ["event", "vendor", "category", "service", "status", "amountCents"],
    quotes.map((quote) => [
      quote.event.name,
      quote.vendor.name,
      quote.vendor.category,
      quote.service,
      quote.status,
      quote.amountCents,
    ]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hostwork-quotes.csv"',
    },
  });
}
