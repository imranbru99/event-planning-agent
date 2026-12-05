"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireUser } from "@/lib/session";
import { THEME_COOKIE, THEMES, TIMEZONES } from "@/lib/constants";
import { go } from "@/lib/redirects";
import { writeAudit } from "@/lib/audit";
import { oneOf, optionalText, parsePassword, requireText, safeReturn, text } from "@/lib/validators";

export async function setTheme(formData: FormData) {
  const theme = text(formData.get("theme")) === "cellar" ? "cellar" : "blush";
  const returnTo = safeReturn(formData.get("returnTo"), "/");
  const jar = await cookies();
  jar.set(THEME_COOKIE, theme, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  const user = await getCurrentUser();
  if (user) {
    await prisma.user.update({ where: { id: user.id }, data: { theme } });
  }
  redirect(returnTo);
}

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const title = optionalText(text(formData.get("title")), "Title", 80);
  const timezone = oneOf(text(formData.get("timezone")), TIMEZONES, "time zone");
  const theme = oneOf(text(formData.get("theme")), THEMES, "theme");
  if (!name.ok) go("/desk/profile", "error", name.error);
  if (!title.ok) go("/desk/profile", "error", title.error);
  if (!timezone.ok) go("/desk/profile", "error", timezone.error);
  if (!theme.ok) go("/desk/profile", "error", theme.error);

  await prisma.user.update({
    where: { id: user.id },
    data: { name: name.value, title: title.value, timezone: timezone.value, theme: theme.value },
  });
  const jar = await cookies();
  jar.set(THEME_COOKIE, theme.value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  await writeAudit({ userId: user.id, action: "profile.update", entityType: "User", entityId: user.id });
  go("/desk/profile", "notice", "Profile saved.");
}

export async function changePassword(formData: FormData) {
  const user = await requireUser();
  const current = text(formData.get("current"));
  const password = parsePassword(text(formData.get("password")));
  const confirm = text(formData.get("confirm"));
  if (!current) go("/desk/profile", "error", "Enter your current password.");
  if (!password.ok) go("/desk/profile", "error", password.error);
  if (password.value !== confirm) go("/desk/profile", "error", "Passwords do not match.");

  const row = await prisma.user.findUnique({ where: { id: user.id } });
  const matches = row ? await bcrypt.compare(current, row.passwordHash) : false;
  if (!matches) go("/desk/profile", "error", "The current password does not match.");

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(password.value, 10) },
  });
  await writeAudit({ userId: user.id, action: "profile.password", entityType: "User", entityId: user.id });
  go("/desk/profile", "notice", "Password updated.");
}
