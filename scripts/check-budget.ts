import { loadEnvFile } from "../src/lib/load-env";

loadEnvFile();

async function main() {
  const { assertBudgetMath } = await import("../src/lib/budget");
  assertBudgetMath();
  console.log("Budget math matches the booked-quote rules.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
