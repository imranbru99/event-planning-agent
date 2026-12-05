import { saveVendor } from "@/server/workspace-actions";
import { VendorForm } from "@/components/forms";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function NewVendorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  return (
    <div>
      <Crumbs items={[{ href: "/desk/vendors", label: "Vendors" }, { label: "New" }]} />
      <PageIntro kicker="Directory" title="Add a vendor" lede="Choose catering, venue, or music." />
      <Flash error={query.error} />
      <VendorForm action={saveVendor} submit="Save vendor" />
    </div>
  );
}
