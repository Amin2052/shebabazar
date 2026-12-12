export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export default async function ProvidersPage({ searchParams }: { searchParams: Promise<{ category?: string; area?: string; q?: string }> }) {
  const { category, area, q } = await searchParams;
  const where: Prisma.ProviderProfileWhereInput = { approved: true };

  if (category) where.category = { slug: category };
  if (area) where.area = { contains: area };
  if (q) where.OR = [
    { businessName: { contains: q } },
    { description: { contains: q } },
    { area: { contains: q } },
  ];

  const [providers, categories] = await Promise.all([
    prisma.providerProfile.findMany({
      where,
      include: { category: true, reviews: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Service providers</h1>
      <form className="flex flex-wrap gap-2 mb-6" action="/providers" method="get">
        <select name="category" defaultValue={category || ""} className="border rounded px-3 py-2 text-sm">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <input name="area" defaultValue={area || ""} placeholder="Area (e.g. Dhanmondi)" className="border rounded px-3 py-2 text-sm flex-1 min-w-[160px]" />
        <input name="q" defaultValue={q || ""} placeholder="Search" className="border rounded px-3 py-2 text-sm flex-1 min-w-[160px]" />
        <button className="bg-emerald-600 text-white px-4 py-2 rounded text-sm">Filter</button>
      </form>

      {providers.length === 0 && <p className="text-gray-500">No providers found. Try different filters.</p>}

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 stagger">
        {providers.map((p) => {
          const avg = p.reviews.length ? p.reviews.reduce((a, r) => a + r.rating, 0) / p.reviews.length : 0;
          return (
            <Link key={p.id} href={`/providers/${p.id}`} className="bg-white border rounded-xl p-5 hover-lift hover:shadow-md transition block">
              <div className="flex items-center justify-between">
                {p.featured && <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Featured</span>}
                {p.verified && <span className="text-xs text-emerald-700">✓ Verified</span>}
              </div>
              <h3 className="mt-2 font-bold text-lg">{p.businessName}</h3>
              <p className="text-sm text-gray-500">{p.category.name} · {p.area}, {p.city}</p>
              <p className="text-sm mt-2 line-clamp-2 text-gray-700">{p.description}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span>⭐ {avg.toFixed(1)} ({p.reviews.length})</span>
                <span className="text-emerald-700 font-medium">{p.priceRange || "Contact"}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
