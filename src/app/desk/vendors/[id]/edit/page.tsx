import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canWriteVendor } from "@/lib/access";
import { saveVendor } from "@/server/workspace-actions";
import { VendorForm } from "@/components/forms";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function EditVendorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const vendor = await prisma.vendor.findUnique({ where: { id } });
  if (!vendor || !canWriteVendor(user, vendor)) notFound();
  return (
    <div>
      <Crumbs items={[{ href: "/desk/vendors", label: "Vendors" }, { href: `/desk/vendors/${id}`, label: vendor.name }, { label: "Edit" }]} />
      <PageIntro kicker="Directory" title={`Edit ${vendor.name}`} />
      <Flash error={query.error} />
      <VendorForm action={saveVendor} submit="Save vendor" vendor={vendor} returnTo={`/desk/vendors/${id}`} />
    </div>
  );
}
