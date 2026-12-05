import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { longDate } from "@/lib/format";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  return (
    <article className="mx-auto w-[min(800px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Journal</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">Notes from the desk.</h1>
      <div className="mt-8 grid gap-4">
        {posts.map((post) => (
          <article key={post.id} className="paper">
            <p className="text-sm text-muted">{post.publishedAt ? longDate(post.publishedAt) : "Draft"} · {post.author?.name || "Hostwork"}</p>
            <h2 className="font-serif text-4xl">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2 text-muted">{post.excerpt}</p>
          </article>
        ))}
        {posts.length === 0 ? <p>The journal is quiet today.</p> : null}
      </div>
    </article>
  );
}
