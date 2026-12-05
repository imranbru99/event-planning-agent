import { redirect, unstable_rethrow } from "next/navigation";

export function go(path: string, kind: "notice" | "error" | "warning", message: string): never {
  const [base, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  params.set(kind, message);
  redirect(`${base}?${params.toString()}`);
}

export function rethrow(error: unknown) {
  unstable_rethrow(error);
}
