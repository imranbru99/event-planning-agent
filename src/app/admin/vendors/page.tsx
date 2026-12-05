import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { titleCase } from "@/lib/format";
import { PageIntro, SearchForm } from "@/components/ui";

export default async function AdminVendorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const q = ((await searchParams).q || "").trim();
  const vendors = await prisma.vendor.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { category: { contains: q } }, { city: { contains: q } }] } : {},
    include: { _count: { select: { quotes: true } }, createdBy: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <PageIntro kicker="Directory" title="All vendors" lede="The shared catering, venue, and music list." />
      <SearchForm action="/admin/vendors" q={q} placeholder="Search vendors" />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Added by</th>
              <th>Quotes</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((vendor) => (
              <tr key={vendor.id}>
                <td><Link href={`/admin/vendors/${vendor.id}`}>{vendor.name}</Link></td>
                <td>{titleCase(vendor.category)}</td>
                <td>{vendor.createdBy?.name || "Studio"}</td>
                <td>{vendor._count.quotes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
