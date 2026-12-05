import { prisma } from "./prisma";
import { writeAudit } from "./audit";
import { notify } from "./notify";
import { isBudgetWatchEnabled } from "./settings";
import { budgetSnapshot } from "./budget";
import { money } from "./format";
import { AppError } from "./errors";
import { JOB_TYPE } from "./constants";

export type JobPayload = Record<string, unknown>;

export async function runBudgetCheck(actorId: string | null) {
  const enabled = await isBudgetWatchEnabled();
  if (!enabled) {
    return {
      message: "Budget watch is off. Booked quotes were not compared with event budgets.",
      scanned: 0,
      over: 0,
      within: 0,
      lines: [] as string[],
    };
  }

  const events = await prisma.event.findMany({
    include: { quotes: true },
    orderBy: { date: "asc" },
  });

  let over = 0;
  let within = 0;
  const lines: string[] = [];

  for (const event of events) {
    const snap = budgetSnapshot(event.budgetCents, event.quotes);
    const line = `${event.name}: booked ${snap.bookedCents} cents against a budget of ${snap.budgetCents} cents.`;
    lines.push(line);
    if (snap.over) {
      over += 1;
      await notify(
        event.ownerId,
        `${event.name} is over budget`,
        `Booked quotes total ${money(snap.bookedCents)} against a budget of ${money(event.budgetCents)}.`,
        `/desk/events/${event.id}`,
      );
    } else {
      within += 1;
    }
  }

  await writeAudit({
    userId: actorId,
    action: "budget.check",
    entityType: "Event",
    meta: { scanned: events.length, over, within },
  });

  return {
    message: `Scanned ${events.length} events. ${over} over budget. ${within} within budget.`,
    scanned: events.length,
    over,
    within,
    lines,
  };
}

export async function runJobHandler(type: string, payload: JobPayload) {
  if (type === JOB_TYPE) {
    const actorId = typeof payload.requestedBy === "string" ? payload.requestedBy : null;
    return runBudgetCheck(actorId);
  }
  throw new AppError("No handler is registered for this job. The queue runs BUDGET_CHECK.");
}
