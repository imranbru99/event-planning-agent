import Link from "next/link";
import { budgetSnapshot, quoteWatch } from "@/lib/budget";
import { longDate, money, titleCase } from "@/lib/format";
import { BudgetLedger, StatusPill } from "@/components/ui";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { deleteQuote, deleteTask, setQuoteStatus, setTaskStatus } from "@/server/workspace-actions";

type Quote = {
  id: string;
  amountCents: number;
  status: string;
  service: string;
  notes: string;
  vendor: { id: string; name: string; category: string };
};

type Task = {
  id: string;
  title: string;
  dueOn: Date;
  status: string;
  notes: string;
};

export function EventBoard({
  event,
  watchOn,
  canWrite,
}: {
  watchOn: boolean;
  canWrite: boolean;
  event: {
    id: string;
    name: string;
    date: Date;
    budgetCents: number;
    status: string;
    city: string;
    guestCount: number;
    brief: string;
    owner: { name: string; email: string };
    quotes: Quote[];
    tasks: Task[];
  };
}) {
  const snap = budgetSnapshot(event.budgetCents, event.quotes);
  const risky = watchOn
    ? event.quotes.filter((quote) => {
        if (quote.status === "booked" || quote.status === "declined") return false;
        return quoteWatch({
          budgetCents: event.budgetCents,
          quotes: event.quotes,
          quoteId: quote.id,
          amountCents: quote.amountCents,
          status: quote.status,
        }).warn;
      })
    : [];

  return (
    <div className="grid gap-6">
      <BudgetLedger name={event.name} budgetCents={snap.budgetCents} bookedCents={snap.bookedCents} watchOn={watchOn} />
      {watchOn && snap.over ? (
        <p className="flash warning">
          Coordinator: booked quotes on {event.name} are {money(snap.bookedCents - snap.budgetCents)} past the {money(snap.budgetCents)} budget.
        </p>
      ) : null}
      {risky.length ? (
        <div className="paper">
          <h2 className="font-serif text-3xl">Quotes that do not fit</h2>
          <ul className="mt-3 grid gap-2">
            {risky.map((quote) => (
              <li key={quote.id}>
                {quote.vendor.name} asked {money(quote.amountCents)} for {quote.service}. The remainder cannot hold it.
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <section className="paper">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{longDate(event.date)} · {event.city || "City to confirm"}</p>
            <h2 className="font-serif text-4xl">{event.name}</h2>
          </div>
          <StatusPill value={event.status} />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-muted">Guests</dt>
            <dd>{event.guestCount}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-muted">Planner</dt>
            <dd>{event.owner.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-muted">Mail</dt>
            <dd>{event.owner.email}</dd>
          </div>
        </dl>
        {event.brief ? <p className="mt-4 max-w-3xl">{event.brief}</p> : null}
        {canWrite ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="btn small" href={`/desk/events/${event.id}/edit`}>Edit event</Link>
            <Link className="btn small ghost" href={`/desk/events/${event.id}/quotes`}>Quotes</Link>
            <Link className="btn small ghost" href={`/desk/events/${event.id}/tasks`}>Tasks</Link>
          </div>
        ) : null}
      </section>
      <section>
        <h2 className="font-serif text-3xl">Vendor quotes</h2>
        {event.quotes.length === 0 ? (
          <p className="text-muted">No quotes yet. Catering, venue, and music each get their own line.</p>
        ) : (
          <div className="table-wrap paper mt-3">
            <table>
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Status</th>
                  {canWrite ? <th>Move</th> : null}
                </tr>
              </thead>
              <tbody>
                {event.quotes.map((quote) => (
                  <tr key={quote.id}>
                    <td>
                      <Link href={`/desk/vendors/${quote.vendor.id}`}>{quote.vendor.name}</Link>
                      <div className="text-sm text-muted">{titleCase(quote.vendor.category)}</div>
                    </td>
                    <td>
                      {quote.service}
                      {quote.notes ? <div className="text-sm text-muted">{quote.notes}</div> : null}
                    </td>
                    <td>{money(quote.amountCents)}</td>
                    <td><StatusPill value={quote.status} /></td>
                    {canWrite ? (
                      <td>
                        <div className="flex flex-wrap gap-2">
                          {quote.status !== "booked" ? (
                            <form action={setQuoteStatus}>
                              <input type="hidden" name="id" value={quote.id} />
                              <input type="hidden" name="status" value="booked" />
                              <input type="hidden" name="returnTo" value={`/desk/events/${event.id}`} />
                              <button className="btn small" type="submit">Book</button>
                            </form>
                          ) : null}
                          {quote.status !== "declined" ? (
                            <form action={setQuoteStatus}>
                              <input type="hidden" name="id" value={quote.id} />
                              <input type="hidden" name="status" value="declined" />
                              <input type="hidden" name="returnTo" value={`/desk/events/${event.id}`} />
                              <button className="btn small ghost" type="submit">Decline</button>
                            </form>
                          ) : null}
                          <ConfirmSubmit
                            action={deleteQuote}
                            message="Remove this quote from the event?"
                            label="Remove"
                            hidden={{ id: quote.id, returnTo: `/desk/events/${event.id}` }}
                          />
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section>
        <h2 className="font-serif text-3xl">Tasks</h2>
        {event.tasks.length === 0 ? (
          <p className="text-muted">The run of show has no tasks yet.</p>
        ) : (
          <div className="table-wrap paper mt-3">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Due</th>
                  <th>Status</th>
                  {canWrite ? <th>Move</th> : null}
                </tr>
              </thead>
              <tbody>
                {event.tasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      {task.title}
                      {task.notes ? <div className="text-sm text-muted">{task.notes}</div> : null}
                    </td>
                    <td>{longDate(task.dueOn)}</td>
                    <td><StatusPill value={task.status} /></td>
                    {canWrite ? (
                      <td>
                        <div className="flex flex-wrap gap-2">
                          {task.status !== "done" ? (
                            <form action={setTaskStatus}>
                              <input type="hidden" name="id" value={task.id} />
                              <input type="hidden" name="status" value="done" />
                              <input type="hidden" name="returnTo" value={`/desk/events/${event.id}`} />
                              <button className="btn small" type="submit">Done</button>
                            </form>
                          ) : null}
                          <ConfirmSubmit
                            action={deleteTask}
                            message="Remove this task?"
                            label="Remove"
                            hidden={{ id: task.id, returnTo: `/desk/events/${event.id}` }}
                          />
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
