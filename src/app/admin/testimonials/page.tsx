import { prisma } from "@/lib/prisma";
import { deleteTestimonial, saveTestimonial } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Flash, PageIntro } from "@/components/ui";

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const items = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Praise" title="Testimonials" lede="Published lines appear on the public home page." />
      <Flash notice={query.notice} error={query.error} />
      <form action={saveTestimonial} className="paper mb-6 grid gap-3">
        <h2 className="font-serif text-3xl">Add a line</h2>
        <label className="field"><span>Quote</span><textarea name="quote" required /></label>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="field"><span>Author</span><input name="author" required /></label>
          <label className="field"><span>Role</span><input name="role" required /></label>
          <label className="field"><span>Company</span><input name="company" required /></label>
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked /> <span>Published</span></label>
        <button className="btn w-fit" type="submit">Save</button>
      </form>
      <div className="grid gap-4">
        {items.map((item) => (
          <div key={item.id} className="grid gap-2">
          <form action={saveTestimonial} className="paper grid gap-3">
            <input type="hidden" name="id" value={item.id} />
            <label className="field"><span>Quote</span><textarea name="quote" defaultValue={item.quote} required /></label>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="field"><span>Author</span><input name="author" defaultValue={item.author} required /></label>
              <label className="field"><span>Role</span><input name="role" defaultValue={item.role} required /></label>
              <label className="field"><span>Company</span><input name="company" defaultValue={item.company} required /></label>
            </div>
            <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={item.published} /> <span>Published</span></label>
            <button className="btn small w-fit" type="submit">Save</button>
          </form>
          <ConfirmSubmit action={deleteTestimonial} message="Remove this testimonial?" label="Remove" hidden={{ id: item.id }} />
          </div>
        ))}
      </div>
    </div>
  );
}
