import { Prisma } from "@prisma/client";

export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AppError";
  }
}

export function actionError(error: unknown, fallback: string) {
  if (error instanceof AppError) return error.message;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return "That value is already in use.";
    if (error.code === "P2003") return "That record is still linked to another record.";
  }
  return fallback;
}
