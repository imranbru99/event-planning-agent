"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requirePerm, requireUser } from "@/lib/session";
import { canDeleteUsers, canEditRoles, hasPerm, staffForbidden } from "@/lib/access";
import { go, rethrow } from "@/lib/redirects";
import { writeAudit } from "@/lib/audit";
import { actionError, AppError } from "@/lib/errors";
import { SYSTEM_ROLE_KEYS } from "@/lib/constants";
import { optionalText, parseEmail, parsePassword, requireText, slugify, text } from "@/lib/validators";

export async function saveUser(formData: FormData) {
  const actor = await requirePerm("users.write");
  const id = text(formData.get("id"));
  const fallback = id ? `/admin/users/${id}` : "/admin/users/new";
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const title = optionalText(text(formData.get("title")), "Title", 80);
  const roleId = text(formData.get("roleId"));
  const passwordRaw = text(formData.get("password"));
  if (!name.ok) go(fallback, "error", name.error);
  if (!email.ok) go(fallback, "error", email.error);
  if (!title.ok) go(fallback, "error", title.error);

  try {
    if (id) {
      const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
      if (!existing) go(fallback, "error", "That account is gone.");
      if (roleId && roleId !== existing.roleId && !canEditRoles(actor)) {
        go(fallback, "error", "Staff cannot edit roles.");
      }
      let nextRoleId = existing.roleId;
      if (roleId && roleId !== existing.roleId) {
        const role = await prisma.role.findUnique({ where: { id: roleId } });
        if (!role) go(fallback, "error", "Choose a role.");
        if (existing.role.key === "ADMIN" && role.key !== "ADMIN") {
          const admins = await prisma.user.count({ where: { role: { key: "ADMIN" } } });
          if (admins <= 1) go(fallback, "error", "The studio keeps one administrator.");
        }
        nextRoleId = role.id;
      }
      const emailOwner = await prisma.user.findUnique({ where: { email: email.value } });
      if (emailOwner && emailOwner.id !== id) go(fallback, "error", "An account with that email already exists.");
      const data: { name: string; email: string; title: string; roleId: string; passwordHash?: string } = {
        name: name.value,
        email: email.value,
        title: title.value,
        roleId: nextRoleId,
      };
      if (passwordRaw) {
        const password = parsePassword(passwordRaw);
        if (!password.ok) go(fallback, "error", password.error);
        data.passwordHash = await bcrypt.hash(password.value, 10);
      }
      await prisma.user.update({ where: { id }, data });
      await writeAudit({ userId: actor.id, action: "user.update", entityType: "User", entityId: id, meta: { email: email.value } });
      go(`/admin/users/${id}`, "notice", "Account saved.");
    }

    const password = parsePassword(passwordRaw);
    if (!password.ok) go(fallback, "error", password.error);
    const role = canEditRoles(actor)
      ? await prisma.role.findUnique({ where: { id: roleId } })
      : await prisma.role.findUnique({ where: { key: "USER" } });
    if (!role) go(fallback, "error", "Choose a role.");
    if (!canEditRoles(actor) && roleId && roleId !== role.id) {
      go(fallback, "error", "Staff cannot assign a role other than planner.");
    }
    const created = await prisma.user.create({
      data: {
        name: name.value,
        email: email.value,
        title: title.value,
        roleId: role.id,
        passwordHash: await bcrypt.hash(password.value, 10),
      },
    });
    await writeAudit({ userId: actor.id, action: "user.create", entityType: "User", entityId: created.id, meta: { email: created.email } });
    go(`/admin/users/${created.id}`, "notice", "Account created.");
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The account could not be saved."));
  }
}

export async function deleteUser(formData: FormData) {
  const actor = await requireUser();
  if (!canDeleteUsers(actor)) go("/admin/users", "error", "Staff cannot delete users.");
  const id = text(formData.get("id"));
  if (id === actor.id) go("/admin/users", "error", "You cannot delete the account you are using.");
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true, events: { select: { id: true } } } });
  if (!existing) go("/admin/users", "error", "That account is gone.");
  if (existing.role.key === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { key: "ADMIN" } } });
    if (admins <= 1) go(`/admin/users/${id}`, "error", "The studio keeps one administrator.");
  }
  if (existing.events.length > 0) {
    go(`/admin/users/${id}`, "error", "Move this planner's events to another account before deleting it.");
  }
  try {
    await prisma.user.delete({ where: { id } });
  } catch (error) {
    rethrow(error);
    go(`/admin/users/${id}`, "error", actionError(error, "The account could not be deleted."));
  }
  await writeAudit({ userId: actor.id, action: "user.delete", entityType: "User", entityId: id, meta: { email: existing.email } });
  go("/admin/users", "notice", `${existing.name} was removed.`);
}

export async function saveRole(formData: FormData) {
  const actor = await requireUser();
  if (!canEditRoles(actor)) go("/admin/roles", "error", "Staff cannot edit roles.");
  const id = text(formData.get("id"));
  const fallback = id ? `/admin/roles/${id}` : "/admin/roles";
  const name = requireText(text(formData.get("name")), "Role name", 2, 60);
  const description = requireText(text(formData.get("description")), "Description", 8, 240);
  if (!name.ok) go(fallback, "error", name.error);
  if (!description.ok) go(fallback, "error", description.error);

  const selected = formData.getAll("permission").map((value) => String(value));
  const permissions = await prisma.permission.findMany({ where: { key: { in: selected } } });
  if (permissions.length !== selected.length) go(fallback, "error", "One of those permissions is unknown.");

  try {
    if (!id) {
      const key = slugify(name.value).replace(/-/g, "_").toUpperCase().slice(0, 32);
      if (SYSTEM_ROLE_KEYS.includes(key)) go(fallback, "error", "That name is reserved for a system role.");
      const created = await prisma.role.create({
        data: {
          key,
          name: name.value,
          description: description.value,
          ...(permissions.length
            ? { permissions: { create: permissions.map((permission) => ({ permissionId: permission.id })) } }
            : {}),
        },
      });
      await writeAudit({ userId: actor.id, action: "role.create", entityType: "Role", entityId: created.id, meta: { key } });
      go(`/admin/roles/${created.id}`, "notice", "Role created.");
    }

    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) go(fallback, "error", "That role is gone.");
    if (role.key === "STAFF") {
      const blocked = staffForbidden(selected);
      if (blocked.length) go(fallback, "error", "Staff cannot hold user deletion or role editing.");
    }
    if (role.key === "ADMIN") {
      for (const key of ["roles.manage", "users.delete", "admin.access"]) {
        if (!selected.includes(key)) {
          go(fallback, "error", "The administrator role keeps access, role editing, and user deletion.");
        }
      }
    }
    await prisma.role.update({
      where: { id },
      data: {
        name: role.key === "ADMIN" || role.key === "STAFF" || role.key === "USER" ? role.name : name.value,
        description: description.value,
      },
    });
    await prisma.rolePermission.deleteMany({ where: { roleId: id } });
    if (permissions.length) {
      await prisma.rolePermission.createMany({
        data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
      });
    }
    await writeAudit({
      userId: actor.id,
      action: "role.update",
      entityType: "Role",
      entityId: id,
      meta: { keys: selected },
    });
    go(`/admin/roles/${id}`, "notice", "Role saved.");
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The role could not be saved."));
  }
}

export async function deleteRole(formData: FormData) {
  const actor = await requireUser();
  if (!canEditRoles(actor)) go("/admin/roles", "error", "Staff cannot edit roles.");
  const id = text(formData.get("id"));
  const role = await prisma.role.findUnique({ where: { id }, include: { users: { select: { id: true } } } });
  if (!role) go("/admin/roles", "error", "That role is gone.");
  if (SYSTEM_ROLE_KEYS.includes(role.key)) go(`/admin/roles/${id}`, "error", "System roles stay in place.");
  if (role.users.length > 0) go(`/admin/roles/${id}`, "error", "Move people off this role before deleting it.");
  await prisma.role.delete({ where: { id } });
  await writeAudit({ userId: actor.id, action: "role.delete", entityType: "Role", entityId: id, meta: { key: role.key } });
  go("/admin/roles", "notice", `${role.name} was removed.`);
}

export async function assertPeopleRead() {
  const user = await requireUser();
  if (!hasPerm(user, "users.read") && !hasPerm(user, "admin.access")) {
    throw new AppError("You cannot view accounts.");
  }
  return user;
}
