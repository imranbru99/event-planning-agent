"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canDeleteEvent, canDeleteVendor, canWriteEvent, canWriteVendor } from "@/lib/access";
import { go, rethrow } from "@/lib/redirects";
import { writeAudit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { isBudgetWatchEnabled } from "@/lib/settings";
import { coordinatorWarning, quoteWatch } from "@/lib/budget";
import { actionError } from "@/lib/errors";
import {
  EVENT_STATUSES,
  QUOTE_STATUSES,
  TASK_STATUSES,
  VENDOR_CATEGORIES,
} from "@/lib/constants";
import {
  oneOf,
  optionalEmail,
  optionalText,
  parseCents,
  parseDateOnly,
  parseGuestCount,
  requireText,
  safeReturn,
  text,
} from "@/lib/validators";

async function actor() {
  return requireUser();
}

export async function saveEvent(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const fallback = id ? `/desk/events/${id}/edit` : "/desk/events/new";
  const returnTo = safeReturn(formData.get("returnTo"), id ? `/desk/events/${id}` : "/desk/events");
  const name = requireText(text(formData.get("name")), "Event name", 2, 120);
  const date = parseDateOnly(text(formData.get("date")));
  const budget = parseCents(text(formData.get("budget")), "Budget", true);
  const status = oneOf(text(formData.get("status")), EVENT_STATUSES, "status");
  const city = optionalText(text(formData.get("city")), "City", 80);
  const guests = parseGuestCount(text(formData.get("guestCount")));
  const brief = optionalText(text(formData.get("brief")), "Brief", 4000);
  if (!name.ok) go(fallback, "error", name.error);
  if (!date.ok) go(fallback, "error", date.error);
  if (!budget.ok) go(fallback, "error", budget.error);
  if (!status.ok) go(fallback, "error", status.error);
  if (!city.ok) go(fallback, "error", city.error);
  if (!guests.ok) go(fallback, "error", guests.error);
  if (!brief.ok) go(fallback, "error", brief.error);

  const data = {
    name: name.value,
    date: date.value,
    budgetCents: budget.value,
    status: status.value,
    city: city.value,
    guestCount: guests.value,
    brief: brief.value,
  };

  try {
    if (id) {
      const existing = await prisma.event.findUnique({ where: { id } });
      if (!existing || !canWriteEvent(user, existing)) go(fallback, "error", "You cannot edit this event.");
      await prisma.event.update({ where: { id }, data });
      await writeAudit({
        userId: user.id,
        action: "event.update",
        entityType: "Event",
        entityId: id,
        meta: { name: data.name, budgetCents: data.budgetCents },
      });
      go(returnTo, "notice", "Event saved.");
    }
    const created = await prisma.event.create({ data: { ...data, ownerId: user.id } });
    await writeAudit({
      userId: user.id,
      action: "event.create",
      entityType: "Event",
      entityId: created.id,
      meta: { name: created.name, budgetCents: created.budgetCents },
    });
    go(`/desk/events/${created.id}`, "notice", "Event opened on your desk.");
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The event could not be saved."));
  }
}

export async function deleteEvent(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || !canDeleteEvent(user, existing)) go("/desk/events", "error", "You cannot delete this event.");
  await prisma.event.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "event.delete", entityType: "Event", entityId: id, meta: { name: existing.name } });
  go("/desk/events", "notice", `${existing.name} was removed.`);
}

export async function saveVendor(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const fallback = id ? `/desk/vendors/${id}/edit` : "/desk/vendors/new";
  const returnTo = safeReturn(formData.get("returnTo"), id ? `/desk/vendors/${id}` : "/desk/vendors");
  const name = requireText(text(formData.get("name")), "Vendor name", 2, 120);
  const category = oneOf(text(formData.get("category")), VENDOR_CATEGORIES, "category");
  const contactName = optionalText(text(formData.get("contactName")), "Contact name", 80);
  const email = optionalEmail(text(formData.get("email")));
  const phone = optionalText(text(formData.get("phone")), "Phone", 40);
  const city = optionalText(text(formData.get("city")), "City", 80);
  const notes = optionalText(text(formData.get("notes")), "Notes", 4000);
  if (!name.ok) go(fallback, "error", name.error);
  if (!category.ok) go(fallback, "error", category.error);
  if (!contactName.ok) go(fallback, "error", contactName.error);
  if (!email.ok) go(fallback, "error", email.error);
  if (!phone.ok) go(fallback, "error", phone.error);
  if (!city.ok) go(fallback, "error", city.error);
  if (!notes.ok) go(fallback, "error", notes.error);

  const data = {
    name: name.value,
    category: category.value,
    contactName: contactName.value,
    email: email.value,
    phone: phone.value,
    city: city.value,
    notes: notes.value,
  };

  try {
    if (id) {
      const existing = await prisma.vendor.findUnique({ where: { id } });
      if (!existing || !canWriteVendor(user, existing)) go(fallback, "error", "You cannot edit this vendor.");
      await prisma.vendor.update({ where: { id }, data });
      await writeAudit({ userId: user.id, action: "vendor.update", entityType: "Vendor", entityId: id, meta: { name: data.name } });
      go(returnTo, "notice", "Vendor saved.");
    }
    const created = await prisma.vendor.create({ data: { ...data, createdById: user.id } });
    await writeAudit({ userId: user.id, action: "vendor.create", entityType: "Vendor", entityId: created.id, meta: { name: created.name } });
    go(`/desk/vendors/${created.id}`, "notice", "Vendor added to the directory.");
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The vendor could not be saved."));
  }
}

export async function deleteVendor(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const returnTo = safeReturn(formData.get("returnTo"), "/desk/vendors");
  const existing = await prisma.vendor.findUnique({ where: { id } });
  if (!existing || !canDeleteVendor(user, existing)) go(returnTo, "error", "You cannot delete this vendor.");
  try {
    await prisma.vendor.delete({ where: { id } });
  } catch (error) {
    rethrow(error);
    go(returnTo, "error", actionError(error, "Remove the vendor's quotes before deleting the record."));
  }
  await writeAudit({ userId: user.id, action: "vendor.delete", entityType: "Vendor", entityId: id, meta: { name: existing.name } });
  go("/desk/vendors", "notice", `${existing.name} was removed.`);
}

async function applyQuoteWatch(input: {
  userId: string;
  event: { id: string; name: string; budgetCents: number; ownerId: string; quotes: { id: string; amountCents: number; status: string }[] };
  quoteId?: string;
  amountCents: number;
  status: string;
  returnTo: string;
  notice: string;
}) {
  const watch = quoteWatch({
    budgetCents: input.event.budgetCents,
    quotes: input.event.quotes,
    quoteId: input.quoteId,
    amountCents: input.amountCents,
    status: input.status,
  });
  const enabled = await isBudgetWatchEnabled();
  if (enabled && watch.warn) {
    const message = coordinatorWarning({
      eventName: input.event.name,
      budgetCents: input.event.budgetCents,
      amountCents: input.amountCents,
      watch,
    });
    await notify(input.event.ownerId, `${input.event.name} needs a budget look`, message, `/desk/events/${input.event.id}`);
    if (input.userId !== input.event.ownerId) {
      await notify(input.userId, `${input.event.name} needs a budget look`, message, `/desk/events/${input.event.id}`);
    }
    await writeAudit({
      userId: input.userId,
      action: "budget.warn",
      entityType: "Event",
      entityId: input.event.id,
      meta: { amountCents: input.amountCents, status: input.status, remainingBefore: watch.remainingBefore },
    });
    go(input.returnTo, "warning", message);
  }
  go(input.returnTo, "notice", input.notice);
}

export async function saveQuote(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const eventId = text(formData.get("eventId"));
  const fallback = `/desk/events/${eventId}/quotes`;
  const returnTo = safeReturn(formData.get("returnTo"), `/desk/events/${eventId}`);
  const vendorId = text(formData.get("vendorId"));
  const amount = parseCents(text(formData.get("amount")), "Quote", false);
  const status = oneOf(text(formData.get("status")), QUOTE_STATUSES, "status");
  const service = requireText(text(formData.get("service")), "Service", 2, 160);
  const notes = optionalText(text(formData.get("notes")), "Notes", 2000);
  if (!amount.ok) go(fallback, "error", amount.error);
  if (!status.ok) go(fallback, "error", status.error);
  if (!service.ok) go(fallback, "error", service.error);
  if (!notes.ok) go(fallback, "error", notes.error);

  const event = await prisma.event.findUnique({ where: { id: eventId }, include: { quotes: true } });
  if (!event || !canWriteEvent(user, event)) go(fallback, "error", "You cannot change quotes on this event.");
  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) go(fallback, "error", "Choose a vendor.");

  const data = {
    vendorId,
    amountCents: amount.value,
    status: status.value,
    service: service.value,
    notes: notes.value,
  };

  try {
    if (id) {
      const existing = event.quotes.find((quote) => quote.id === id);
      if (!existing) go(fallback, "error", "That quote is not on this event.");
      await prisma.vendorQuote.update({ where: { id }, data });
      await writeAudit({
        userId: user.id,
        action: "quote.update",
        entityType: "VendorQuote",
        entityId: id,
        meta: { eventId, amountCents: data.amountCents, status: data.status },
      });
      await applyQuoteWatch({
        userId: user.id,
        event,
        quoteId: id,
        amountCents: data.amountCents,
        status: data.status,
        returnTo,
        notice: "Quote updated.",
      });
    }
    const created = await prisma.vendorQuote.create({ data: { ...data, eventId } });
    await writeAudit({
      userId: user.id,
      action: "quote.create",
      entityType: "VendorQuote",
      entityId: created.id,
      meta: { eventId, amountCents: data.amountCents, status: data.status },
    });
    await applyQuoteWatch({
      userId: user.id,
      event,
      amountCents: data.amountCents,
      status: data.status,
      returnTo,
      notice: "Quote added.",
    });
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The quote could not be saved."));
  }
}

export async function setQuoteStatus(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const status = oneOf(text(formData.get("status")), QUOTE_STATUSES, "status");
  const returnTo = safeReturn(formData.get("returnTo"), "/desk/quotes");
  if (!status.ok) go(returnTo, "error", status.error);
  const quote = await prisma.vendorQuote.findUnique({
    where: { id },
    include: { event: { include: { quotes: true } } },
  });
  if (!quote || !canWriteEvent(user, quote.event)) go(returnTo, "error", "You cannot change this quote.");
  await prisma.vendorQuote.update({ where: { id }, data: { status: status.value } });
  await writeAudit({
    userId: user.id,
    action: "quote.status",
    entityType: "VendorQuote",
    entityId: id,
    meta: { status: status.value, amountCents: quote.amountCents },
  });
  await applyQuoteWatch({
    userId: user.id,
    event: quote.event,
    quoteId: quote.id,
    amountCents: quote.amountCents,
    status: status.value,
    returnTo,
    notice: `Quote marked ${status.value}.`,
  });
}

export async function deleteQuote(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const returnTo = safeReturn(formData.get("returnTo"), "/desk/quotes");
  const quote = await prisma.vendorQuote.findUnique({ include: { event: true }, where: { id } });
  if (!quote || !canWriteEvent(user, quote.event)) go(returnTo, "error", "You cannot remove this quote.");
  await prisma.vendorQuote.delete({ where: { id } });
  await writeAudit({
    userId: user.id,
    action: "quote.delete",
    entityType: "VendorQuote",
    entityId: id,
    meta: { eventId: quote.eventId, amountCents: quote.amountCents },
  });
  go(returnTo, "notice", "Quote removed.");
}

export async function saveTask(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const eventId = text(formData.get("eventId"));
  const fallback = `/desk/events/${eventId}/tasks`;
  const returnTo = safeReturn(formData.get("returnTo"), fallback);
  const title = requireText(text(formData.get("title")), "Task", 2, 160);
  const due = parseDateOnly(text(formData.get("dueOn")));
  const status = oneOf(text(formData.get("status")), TASK_STATUSES, "status");
  const notes = optionalText(text(formData.get("notes")), "Notes", 2000);
  if (!title.ok) go(fallback, "error", title.error);
  if (!due.ok) go(fallback, "error", due.error);
  if (!status.ok) go(fallback, "error", status.error);
  if (!notes.ok) go(fallback, "error", notes.error);

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event || !canWriteEvent(user, event)) go(fallback, "error", "You cannot change tasks on this event.");

  const data = { title: title.value, dueOn: due.value, status: status.value, notes: notes.value, assigneeId: user.id };

  try {
    if (id) {
      const existing = await prisma.task.findFirst({ where: { id, eventId } });
      if (!existing) go(fallback, "error", "That task is not on this event.");
      await prisma.task.update({ where: { id }, data });
      await writeAudit({ userId: user.id, action: "task.update", entityType: "Task", entityId: id, meta: { eventId } });
      go(returnTo, "notice", "Task saved.");
    }
    const created = await prisma.task.create({ data: { ...data, eventId } });
    await writeAudit({ userId: user.id, action: "task.create", entityType: "Task", entityId: created.id, meta: { eventId } });
    go(returnTo, "notice", "Task added.");
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The task could not be saved."));
  }
}

export async function setTaskStatus(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const status = oneOf(text(formData.get("status")), TASK_STATUSES, "status");
  const returnTo = safeReturn(formData.get("returnTo"), "/desk/tasks");
  if (!status.ok) go(returnTo, "error", status.error);
  const task = await prisma.task.findUnique({ where: { id }, include: { event: true } });
  if (!task || !canWriteEvent(user, task.event)) go(returnTo, "error", "You cannot change this task.");
  await prisma.task.update({ where: { id }, data: { status: status.value } });
  await writeAudit({ userId: user.id, action: "task.status", entityType: "Task", entityId: id, meta: { status: status.value } });
  go(returnTo, "notice", `Task marked ${status.value}.`);
}

export async function deleteTask(formData: FormData) {
  const user = await actor();
  const id = text(formData.get("id"));
  const returnTo = safeReturn(formData.get("returnTo"), "/desk/tasks");
  const task = await prisma.task.findUnique({ where: { id }, include: { event: true } });
  if (!task || !canWriteEvent(user, task.event)) go(returnTo, "error", "You cannot remove this task.");
  await prisma.task.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "task.delete", entityType: "Task", entityId: id });
  go(returnTo, "notice", "Task removed.");
}
