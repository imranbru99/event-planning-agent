import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { longDate } from "@/lib/format";
import { Flash, PageIntro, StatusPill } from "@/components/ui";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, include: { author: true } });
  return (
    <div>
      <PageIntro kicker="Journal" title="Entries" actions={<Link className="btn" href="/admin/blog/new">New entry</Link>} />
      <Flash notice={query.notice} />
      <div className="grid gap-3">
        {posts.map((post) => (
          <Link key={post.id} href={`/admin/blog/${post.id}`} className="paper no-underline">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-3xl">{post.title}</h2>
              <StatusPill value={post.published ? "booked" : "planning"} />
            </div>
            <p className="text-sm text-muted">{post.published ? "Published" : "Draft"} · {post.author?.name || "Hostwork"} · {longDate(post.updatedAt)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
