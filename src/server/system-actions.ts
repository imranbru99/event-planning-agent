"use server";

import { prisma } from "@/lib/prisma";
import { requirePerm, requireUser } from "@/lib/session";
import { hasPerm } from "@/lib/access";
import { go, rethrow } from "@/lib/redirects";
import { writeAudit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { enqueueJob, processPendingJobs } from "@/lib/jobs";
import { JOB_TYPE } from "@/lib/constants";
import { actionError } from "@/lib/errors";
import { checked, optionalText, requireText, safeReturn, text } from "@/lib/validators";

export async function runBudgetJob() {
  const user = await requireUser();
  if (!hasPerm(user, "jobs.manage")) go("/desk", "error", "You cannot run the budget check.");
  const returnTo = "/admin/jobs";
  try {
    await enqueueJob(JOB_TYPE, { requestedBy: user.id }, user.id);
    const summary = await processPendingJobs();
    const latest = summary.jobs.find((job) => job.type === JOB_TYPE);
    if (latest?.status === "failed") go(returnTo, "error", latest.detail);
    go(returnTo, "notice", latest?.detail || "Budget check finished.");
  } catch (error) {
    rethrow(error);
    go(returnTo, "error", actionError(error, "The budget check could not run."));
  }
}

export async function processQueue() {
  const user = await requirePerm("jobs.manage");
  try {
    const summary = await processPendingJobs();
    await writeAudit({
      userId: user.id,
      action: "job.process",
      entityType: "Job",
      meta: { processed: summary.processed },
    });
    go("/admin/jobs", "notice", summary.processed ? `Processed ${summary.processed} job(s).` : "The queue was already clear.");
  } catch (error) {
    rethrow(error);
    go("/admin/jobs", "error", actionError(error, "The queue could not run."));
  }
}

export async function saveSettings(formData: FormData) {
  const user = await requirePerm("settings.manage");
  const orgName = requireText(text(formData.get("orgName")), "Studio name", 2, 80);
  const supportEmail = requireText(text(formData.get("supportEmail")), "Support email", 3, 160);
  const city = optionalText(text(formData.get("cityDefault")), "Default city", 80);
  if (!orgName.ok) go("/admin/settings", "error", orgName.error);
  if (!supportEmail.ok) go("/admin/settings", "error", supportEmail.error);
  if (!city.ok) go("/admin/settings", "error", city.error);
  const budgetWatchEnabled = checked(formData.get("budgetWatchEnabled")) ? "true" : "false";
  const pairs = [
    ["orgName", orgName.value],
    ["supportEmail", supportEmail.value],
    ["cityDefault", city.value],
    ["budgetWatchEnabled", budgetWatchEnabled],
  ] as const;
  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit({
    userId: user.id,
    action: "settings.update",
    entityType: "Setting",
    meta: { budgetWatchEnabled },
  });
  go("/admin/settings", "notice", budgetWatchEnabled === "true" ? "Settings saved. Budget watch is on." : "Settings saved. Budget watch is off.");
}

export async function sendNotification(formData: FormData) {
  const user = await requirePerm("notifications.manage");
  const userId = text(formData.get("userId"));
  const title = requireText(text(formData.get("title")), "Title", 2, 120);
  const body = requireText(text(formData.get("body")), "Message", 2, 1000);
  const href = text(formData.get("href"));
  if (!title.ok) go("/admin/notifications", "error", title.error);
  if (!body.ok) go("/admin/notifications", "error", body.error);
  if (href && (!href.startsWith("/") || href.startsWith("//"))) {
    go("/admin/notifications", "error", "The link must start with a single slash.");
  }
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) go("/admin/notifications", "error", "Choose a person.");
  await notify(target.id, title.value, body.value, href);
  await writeAudit({
    userId: user.id,
    action: "notification.send",
    entityType: "Notification",
    meta: { to: target.email },
  });
  go("/admin/notifications", "notice", `Note sent to ${target.name}.`);
}

export async function deleteNotification(formData: FormData) {
  const user = await requirePerm("notifications.manage");
  const id = text(formData.get("id"));
  await prisma.notification.delete({ where: { id } }).catch(() => undefined);
  await writeAudit({ userId: user.id, action: "notification.delete", entityType: "Notification", entityId: id });
  go("/admin/notifications", "notice", "Notification removed.");
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const returnTo = safeReturn(formData.get("returnTo"), "/desk/notifications");
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  go(returnTo, "notice", "Marked read.");
}

export async function markAllNotificationsRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  go("/desk/notifications", "notice", "All notes marked read.");
}
