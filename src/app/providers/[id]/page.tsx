export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import RequestForm from "@/components/RequestForm";
import ReviewForm from "@/components/ReviewForm";

export default async function ProviderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const provider = await prisma.providerProfile.findUnique({
    where: { id },
    include: { category: true, reviews: { orderBy: { createdAt: "desc" } } },
  });
  if (!provider) return <div className="max-w-6xl mx-auto px-4 py-8">Provider not found.</div>;

  const photos = JSON.parse(provider.photos || "[]") as string[];
  const avg = provider.reviews.length ? provider.reviews.reduce((a, r) => a + r.rating, 0) / provider.reviews.length : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-6 animate-fade-in">
      <div className="md:col-span-2 space-y-6">
        <div className="bg-white border rounded-xl p-6 animate-slide-up hover-lift transition">
          <div className="flex items-center gap-2 flex-wrap">
            {provider.featured && <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Featured</span>}
            {provider.verified && <span className="text-xs text-emerald-700">✓ Verified</span>}
            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{provider.category.name}</span>
          </div>
          <h1 className="text-2xl font-bold mt-2">{provider.businessName}</h1>
          <p className="text-gray-500">{provider.area}, {provider.city}</p>
          <p className="mt-4 whitespace-pre-line">{provider.description}</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-500">Phone:</span> {provider.phone}</div>
            {provider.whatsapp && <div><span className="text-gray-500">WhatsApp:</span> {provider.whatsapp}</div>}
            <div><span className="text-gray-500">Price:</span> {provider.priceRange || "Contact for quote"}</div>
            <div><span className="text-gray-500">Rating:</span> ⭐ {avg.toFixed(1)} ({provider.reviews.length} reviews)</div>
          </div>
          {provider.whatsapp && (
            <a href={`https://wa.me/${provider.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener" className="inline-block mt-4 bg-green-600 text-white px-4 py-2 rounded text-sm font-semibold">
              Chat on WhatsApp
            </a>
          )}
          {photos.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {photos.map((u, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={u} alt="" className="rounded border h-24 w-full object-cover" />
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border rounded-xl p-6 animate-slide-up hover-lift transition">
          <h2 className="font-bold text-lg mb-3">Reviews</h2>
          {provider.reviews.length === 0 && <p className="text-gray-500 text-sm">No reviews yet.</p>}
          <div className="space-y-3">
            {provider.reviews.map((r) => (
              <div key={r.id} className="border-b last:border-0 pb-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{r.authorName}</span>
                  <span className="text-sm">{"⭐".repeat(r.rating)}</span>
                </div>
                {r.comment && <p className="text-sm text-gray-700 mt-1">{r.comment}</p>}
                <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
          <ReviewForm providerId={provider.id} />
        </div>
      </div>

      <div className="md:col-span-1">
        <div className="bg-white border rounded-xl p-6 sticky top-20 animate-scale-in">
          <RequestForm providerId={provider.id} providerName={provider.businessName} />
        </div>
      </div>
    </div>
  );
}
