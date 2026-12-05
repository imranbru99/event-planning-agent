import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { titleCase } from "@/lib/format";
import { Flash, PageIntro, SearchForm } from "@/components/ui";

export default async function VendorsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; q?: string }>;
}) {
  const query = await searchParams;
  const q = (query.q || "").trim();
  const vendors = await prisma.vendor.findMany({
    where: q
      ? { OR: [{ name: { contains: q } }, { city: { contains: q } }, { category: { contains: q } }] }
      : {},
    include: { _count: { select: { quotes: true } } },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
  return (
    <div>
      <PageIntro
        kicker="Directory"
        title="Vendors"
        lede="Catering, venue, and music. Anyone on the desk can read the directory."
        actions={<Link className="btn" href="/desk/vendors/new">New vendor</Link>}
      />
      <Flash notice={query.notice} error={query.error} />
      <SearchForm action="/desk/vendors" q={q} placeholder="Search name, city, or category" />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>City</th>
              <th>Quotes</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((vendor) => (
              <tr key={vendor.id}>
                <td><Link href={`/desk/vendors/${vendor.id}`}>{vendor.name}</Link></td>
                <td>{titleCase(vendor.category)}</td>
                <td>{vendor.city || "—"}</td>
                <td>{vendor._count.quotes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
