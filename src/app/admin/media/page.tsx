import { prisma } from "@/lib/prisma";
import { deleteMedia, uploadMedia } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Flash, PageIntro } from "@/components/ui";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, include: { uploadedBy: true } });
  return (
    <div>
      <PageIntro kicker="Library" title="Files" lede="PNG, JPEG, WEBP, GIF, or PDF, up to 2 MB. Files stay on this studio machine." />
      <Flash notice={query.notice} error={query.error} />
      <form action={uploadMedia} className="paper mb-6 grid gap-3">
        <label className="field"><span>File</span><input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" required /></label>
        <label className="field"><span>Alt text</span><input name="alt" required placeholder="Place card for the Ashford dinner" /></label>
        <button className="btn w-fit" type="submit">Upload</button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2">
        {assets.map((asset) => (
          <article key={asset.id} className="paper">
            {asset.mimeType.startsWith("image/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/media/${asset.id}`} alt={asset.alt} className="mb-3 max-h-48 w-full object-cover" />
            ) : (
              <p className="mb-3 text-sm">PDF</p>
            )}
            <h2 className="font-serif text-2xl">{asset.filename}</h2>
            <p className="text-sm text-muted">{asset.alt}</p>
            <p className="text-sm text-muted">{asset.uploadedBy?.name || "Studio"} · {asset.sizeBytes.toLocaleString("en-US")} bytes</p>
            <div className="mt-3">
              <ConfirmSubmit action={deleteMedia} message="Remove this file?" label="Remove" hidden={{ id: asset.id }} />
            </div>
          </article>
        ))}
        {assets.length === 0 ? <p>The library is empty.</p> : null}
      </div>
    </div>
  );
}
