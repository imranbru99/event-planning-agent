import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { longDate } from "@/lib/format";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title || "Journal" };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });
  if (!post || !post.published) notFound();
  const paragraphs = post.content.split(/\n\n+/).map((part) => part.trim()).filter(Boolean);
  return (
    <article className="prose mx-auto w-[min(760px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Journal</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">{post.title}</h1>
      <p className="mt-3 text-muted">
        {post.publishedAt ? longDate(post.publishedAt) : ""} · {post.author?.name || "Hostwork"}
      </p>
      <p className="mt-4 text-lg">{post.excerpt}</p>
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
      ))}
    </article>
  );
}
