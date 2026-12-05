import type { Prisma } from "@prisma/client";
import { STAFF_DENIED } from "./constants";

export const userInclude = {
  role: {
    include: {
      permissions: { include: { permission: true } },
    },
  },
} satisfies Prisma.UserInclude;

export type SessionUser = Prisma.UserGetPayload<{ include: typeof userInclude }>;

export function hasPerm(user: SessionUser, key: string) {
  return user.role.permissions.some((row) => row.permission.key === key);
}

export function canSeeAllEvents(user: SessionUser) {
  return hasPerm(user, "events.read") || hasPerm(user, "admin.access");
}

export function canWriteEvent(user: SessionUser, event: { ownerId: string }) {
  if (hasPerm(user, "events.write")) return true;
  return event.ownerId === user.id;
}

export function canDeleteEvent(user: SessionUser, event: { ownerId: string }) {
  if (hasPerm(user, "events.delete")) return true;
  return event.ownerId === user.id;
}

export function canReadEvent(user: SessionUser, event: { ownerId: string }) {
  if (canSeeAllEvents(user)) return true;
  return event.ownerId === user.id;
}

export function canWriteVendor(user: SessionUser, vendor: { createdById: string | null }) {
  if (hasPerm(user, "vendors.write")) return true;
  return vendor.createdById === user.id;
}

export function canDeleteVendor(user: SessionUser, vendor: { createdById: string | null }) {
  if (hasPerm(user, "vendors.delete")) return true;
  return vendor.createdById === user.id;
}

export function canDeleteUsers(user: SessionUser) {
  return user.role.key === "ADMIN" && hasPerm(user, "users.delete");
}

export function canEditRoles(user: SessionUser) {
  return user.role.key === "ADMIN" && hasPerm(user, "roles.manage");
}

export function staffForbidden(keys: string[]) {
  return keys.filter((key) => STAFF_DENIED.includes(key));
}

export function eventScope(user: SessionUser): Prisma.EventWhereInput {
  if (canSeeAllEvents(user)) return {};
  return { ownerId: user.id };
}
