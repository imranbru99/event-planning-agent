import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deletePost, savePost } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div>
      <Crumbs items={[{ href: "/admin/blog", label: "Journal" }, { label: post.title }]} />
      <PageIntro kicker="Journal" title={post.title} />
      <Flash notice={query.notice} error={query.error} />
      <form action={savePost} className="paper grid gap-4">
        <input type="hidden" name="id" value={post.id} />
        <label className="field"><span>Title</span><input name="title" defaultValue={post.title} required /></label>
        <label className="field"><span>Slug</span><input name="slug" defaultValue={post.slug} required /></label>
        <label className="field"><span>Excerpt</span><textarea name="excerpt" defaultValue={post.excerpt} required /></label>
        <label className="field"><span>Body</span><textarea name="content" defaultValue={post.content} required className="min-h-64" /></label>
        <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={post.published} /> <span>Publish</span></label>
        <button className="btn w-fit" type="submit">Save entry</button>
      </form>
      <div className="mt-4">
        <ConfirmSubmit action={deletePost} message="Delete this journal entry?" label="Delete entry" hidden={{ id: post.id }} />
      </div>
    </div>
  );
}
