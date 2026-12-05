import { EVENT_STATUSES, QUOTE_STATUSES, TASK_STATUSES, VENDOR_CATEGORIES } from "@/lib/constants";
import { centsToInput, dateInputValue, titleCase } from "@/lib/format";

export function EventForm({
  action,
  submit,
  event,
  returnTo,
}: {
  action: (formData: FormData) => Promise<void>;
  submit: string;
  returnTo?: string;
  event?: {
    id: string;
    name: string;
    date: Date;
    budgetCents: number;
    status: string;
    city: string;
    guestCount: number;
    brief: string;
  };
}) {
  return (
    <form action={action} className="paper grid gap-4">
      {event ? <input type="hidden" name="id" value={event.id} /> : null}
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <label className="field">
        <span>Event name</span>
        <input name="name" required defaultValue={event?.name || ""} maxLength={120} />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field">
          <span>Date</span>
          <input name="date" type="date" required defaultValue={event ? dateInputValue(event.date) : ""} />
        </label>
        <label className="field">
          <span>Budget in dollars</span>
          <input name="budget" inputMode="decimal" required defaultValue={event ? centsToInput(event.budgetCents) : ""} placeholder="8000.00" />
        </label>
        <label className="field">
          <span>Status</span>
          <select name="status" defaultValue={event?.status || "planning"}>
            {EVENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {titleCase(status)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Guest count</span>
          <input name="guestCount" inputMode="numeric" defaultValue={event?.guestCount ?? ""} />
        </label>
        <label className="field md:col-span-2">
          <span>City</span>
          <input name="city" defaultValue={event?.city || ""} maxLength={80} />
        </label>
      </div>
      <label className="field">
        <span>Brief</span>
        <textarea name="brief" defaultValue={event?.brief || ""} maxLength={4000} />
      </label>
      <button className="btn w-fit" type="submit">
        {submit}
      </button>
    </form>
  );
}

export function VendorForm({
  action,
  submit,
  vendor,
  returnTo,
}: {
  action: (formData: FormData) => Promise<void>;
  submit: string;
  returnTo?: string;
  vendor?: {
    id: string;
    name: string;
    category: string;
    contactName: string;
    email: string;
    phone: string;
    city: string;
    notes: string;
  };
}) {
  return (
    <form action={action} className="paper grid gap-4">
      {vendor ? <input type="hidden" name="id" value={vendor.id} /> : null}
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field">
          <span>Vendor name</span>
          <input name="name" required defaultValue={vendor?.name || ""} />
        </label>
        <label className="field">
          <span>Category</span>
          <select name="category" defaultValue={vendor?.category || "catering"}>
            {VENDOR_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {titleCase(category)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Contact</span>
          <input name="contactName" defaultValue={vendor?.contactName || ""} />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" defaultValue={vendor?.email || ""} />
        </label>
        <label className="field">
          <span>Phone</span>
          <input name="phone" defaultValue={vendor?.phone || ""} />
        </label>
        <label className="field">
          <span>City</span>
          <input name="city" defaultValue={vendor?.city || ""} />
        </label>
      </div>
      <label className="field">
        <span>Notes</span>
        <textarea name="notes" defaultValue={vendor?.notes || ""} />
      </label>
      <button className="btn w-fit" type="submit">
        {submit}
      </button>
    </form>
  );
}

export function QuoteForm({
  action,
  eventId,
  vendors,
  quote,
  returnTo,
}: {
  action: (formData: FormData) => Promise<void>;
  eventId: string;
  returnTo: string;
  vendors: { id: string; name: string; category: string }[];
  quote?: { id: string; vendorId: string; amountCents: number; status: string; service: string; notes: string };
}) {
  return (
    <form action={action} className="paper grid gap-4">
      {quote ? <input type="hidden" name="id" value={quote.id} /> : null}
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <label className="field">
        <span>Vendor</span>
        <select name="vendorId" defaultValue={quote?.vendorId || vendors[0]?.id || ""} required>
          {vendors.map((vendor) => (
            <option key={vendor.id} value={vendor.id}>
              {vendor.name} · {titleCase(vendor.category)}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field">
          <span>Amount in dollars</span>
          <input name="amount" inputMode="decimal" required defaultValue={quote ? centsToInput(quote.amountCents) : ""} placeholder="5200.00" />
        </label>
        <label className="field">
          <span>Status</span>
          <select name="status" defaultValue={quote?.status || "requested"}>
            {QUOTE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {titleCase(status)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        <span>Service</span>
        <input name="service" required defaultValue={quote?.service || ""} placeholder="Seated dinner for 64" />
      </label>
      <label className="field">
        <span>Notes</span>
        <textarea name="notes" defaultValue={quote?.notes || ""} />
      </label>
      <button className="btn w-fit" type="submit">
        {quote ? "Update quote" : "Add quote"}
      </button>
    </form>
  );
}

export function TaskForm({
  action,
  eventId,
  task,
  returnTo,
}: {
  action: (formData: FormData) => Promise<void>;
  eventId: string;
  returnTo: string;
  task?: { id: string; title: string; dueOn: Date; status: string; notes: string };
}) {
  return (
    <form action={action} className="paper grid gap-4">
      {task ? <input type="hidden" name="id" value={task.id} /> : null}
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <label className="field">
        <span>Task</span>
        <input name="title" required defaultValue={task?.title || ""} />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field">
          <span>Due</span>
          <input name="dueOn" type="date" required defaultValue={task ? dateInputValue(task.dueOn) : ""} />
        </label>
        <label className="field">
          <span>Status</span>
          <select name="status" defaultValue={task?.status || "open"}>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {titleCase(status)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        <span>Notes</span>
        <textarea name="notes" defaultValue={task?.notes || ""} />
      </label>
      <button className="btn w-fit" type="submit">
        {task ? "Update task" : "Add task"}
      </button>
    </form>
  );
}
