import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { hasPerm } from "@/lib/access";
import { toCsv } from "@/lib/csv";

export async function GET() {
  const user = await requireUser();
  if (!hasPerm(user, "export.csv")) return new NextResponse("Forbidden", { status: 403 });
  const quotes = await prisma.vendorQuote.findMany({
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
      "Content-Disposition": 'attachment; filename="hostwork-studio-quotes.csv"',
    },
  });
}
