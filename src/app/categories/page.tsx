export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function CategoriesPage() {
  const cats = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 stagger">
        {cats.map((c) => (
          <Link key={c.id} href={`/providers?category=${c.slug}`} className="bg-white border rounded-xl p-5 hover-lift hover:shadow-md transition block">
            <div className="text-3xl">{c.icon}</div>
            <div className="mt-2 font-semibold">{c.name}</div>
            <div className="text-xs text-gray-500 mt-1">{c.description}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
