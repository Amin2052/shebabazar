export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const [categories, featured] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.providerProfile.findMany({
      where: { approved: true, featured: true },
      include: { category: true, reviews: true },
      take: 6,
    }),
  ]);

  return (
    <div>
      <section className="bg-gradient-to-br from-emerald-600 to-emerald-800 text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 animate-fade-in">
          <h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-3xl animate-slide-up">
            Find trusted local service providers near you
          </h1>
          <p className="mt-4 text-emerald-100 max-w-2xl">
            Plumbers, tutors, cleaners, repair techs and more — verified, COD-friendly, pay after service.
            Built for Bangladesh.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/providers" className="bg-white text-emerald-700 font-semibold px-5 py-3 rounded-lg">Find a service</Link>
            <Link href="/register" className="border border-white/60 px-5 py-3 rounded-lg hover:bg-white/10">List your service</Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold mb-6">Browse by category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 stagger">
          {categories.map((c) => (
            <Link key={c.id} href={`/providers?category=${c.slug}`} className="bg-white border rounded-xl p-4 hover-lift hover:shadow-md transition block">
              <div className="text-3xl">{c.icon}</div>
              <div className="mt-2 font-semibold">{c.name}</div>
              <div className="text-xs text-gray-500 mt-1">{c.description}</div>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold mb-6">Featured providers</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 stagger">
            {featured.map((p) => {
              const avg = p.reviews.length ? p.reviews.reduce((a, r) => a + r.rating, 0) / p.reviews.length : 0;
              return (
                <Link key={p.id} href={`/providers/${p.id}`} className="bg-white border rounded-xl p-5 hover-lift hover:shadow-md transition block">
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Featured</span>
                    {p.verified && <span className="text-xs text-emerald-700">✓ Verified</span>}
                  </div>
                  <h3 className="mt-2 font-bold text-lg">{p.businessName}</h3>
                  <p className="text-sm text-gray-500">{p.category.name} · {p.area}, {p.city}</p>
                  <p className="text-sm mt-2 line-clamp-2">{p.description}</p>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span>⭐ {avg.toFixed(1)} ({p.reviews.length})</span>
                    <span className="text-emerald-700 font-medium">{p.priceRange || "Contact"}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="bg-white border-y">
        <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-6 stagger">
          {[
            { t: "1. Search", d: "Browse by category and area. Compare providers, ratings and prices." },
            { t: "2. Request", d: "Send a service request. Providers reply on phone or WhatsApp." },
            { t: "3. Pay after service", d: "COD-friendly. Pay only when the job is done." },
          ].map((s) => (
            <div key={s.t} className="p-4 hover-lift rounded-xl transition">
              <h3 className="font-bold text-lg">{s.t}</h3>
              <p className="text-gray-600 mt-1">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold">Are you a service provider?</h2>
        <p className="text-gray-600 mt-2">List your service for free. Get verified. Reach more customers.</p>
        <Link href="/register" className="inline-block mt-4 bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold animate-pulse-soft">Start listing</Link>
      </section>
    </div>
  );
}
