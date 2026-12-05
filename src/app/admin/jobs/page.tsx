import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { dateTime } from "@/lib/format";
import { processQueue, runBudgetJob } from "@/server/system-actions";
import { Flash, PageIntro, StatusPill } from "@/components/ui";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireUser();
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40 });
  return (
    <div>
      <PageIntro
        kicker="Queue"
        title="Jobs"
        lede="BUDGET_CHECK sums booked quotes and warns planners when an event is past its budget."
        actions={
          <>
            <form action={runBudgetJob}><button className="btn" type="submit">Run budget check</button></form>
            <form action={processQueue}><button className="btn ghost" type="submit">Process queue</button></form>
          </>
        }
      />
      <Flash notice={query.notice} error={query.error} />
      <div className="mt-4 grid gap-3">
        {jobs.map((job) => (
          <article key={job.id} className="paper">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-3xl">{job.type}</h2>
              <StatusPill value={job.status} />
            </div>
            <p className="text-sm text-muted">{dateTime(job.createdAt, actor.timezone)} · attempt {job.attempts}</p>
            {job.result ? <pre className="mt-3 overflow-auto whitespace-pre-wrap text-sm">{job.result}</pre> : null}
            {job.lastError ? <p className="mt-2 text-wine">{job.lastError}</p> : null}
          </article>
        ))}
      </div>
    </div>
  );
}
