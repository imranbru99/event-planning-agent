import { prisma } from "./prisma";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function isBudgetWatchEnabled() {
  return (await getSetting("budgetWatchEnabled", "true")) === "true";
}

export async function studioName() {
  return getSetting("orgName", "Hostwork");
}
