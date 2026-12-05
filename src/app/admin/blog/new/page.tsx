import { savePost } from "@/server/content-actions";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  return (
    <div>
      <Crumbs items={[{ href: "/admin/blog", label: "Journal" }, { label: "New" }]} />
      <PageIntro kicker="Journal" title="New entry" />
      <Flash error={query.error} />
      <form action={savePost} className="paper grid gap-4">
        <label className="field"><span>Title</span><input name="title" required /></label>
        <label className="field"><span>Slug</span><input name="slug" placeholder="leave blank to build one from the title" /></label>
        <label className="field"><span>Excerpt</span><textarea name="excerpt" required /></label>
        <label className="field"><span>Body</span><textarea name="content" required className="min-h-64" /></label>
        <label className="flex items-center gap-2"><input type="checkbox" name="published" /> <span>Publish</span></label>
        <button className="btn w-fit" type="submit">Save entry</button>
      </form>
    </div>
  );
}
