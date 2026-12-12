import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Prisma } from "@/generated/prisma/client";

const profileSchema = z.object({
  businessName: z.string().min(2),
  description: z.string().min(10),
  categoryId: z.string(),
  area: z.string().min(2),
  city: z.string().min(2),
  phone: z.string().min(6),
  whatsapp: z.string().optional(),
  priceRange: z.string().optional(),
  photos: z.array(z.string()).optional(),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category");
  const area = url.searchParams.get("area");
  const q = url.searchParams.get("q");
  const featured = url.searchParams.get("featured");

  const where: Prisma.ProviderProfileWhereInput = { approved: true };
  if (category) where.category = { slug: category };
  if (area) where.area = { contains: area };
  if (featured === "1") where.featured = true;
  if (q) where.OR = [
    { businessName: { contains: q } },
    { description: { contains: q } },
    { area: { contains: q } },
  ];

  const providers = await prisma.providerProfile.findMany({
    where,
    include: { category: true, reviews: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  const withRating = providers.map((p) => ({
    ...p,
    avgRating: p.reviews.length ? p.reviews.reduce((a, r) => a + r.rating, 0) / p.reviews.length : 0,
    reviewCount: p.reviews.length,
  }));

  return NextResponse.json({ providers: withRating });
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user || user.role !== "PROVIDER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = {
    businessName: parsed.data.businessName,
    description: parsed.data.description,
    categoryId: parsed.data.categoryId,
    area: parsed.data.area,
    city: parsed.data.city,
    phone: parsed.data.phone,
    whatsapp: parsed.data.whatsapp,
    priceRange: parsed.data.priceRange,
    photos: JSON.stringify(parsed.data.photos ?? []),
  };

  const profile = await prisma.providerProfile.upsert({
    where: { userId: user.id },
    update: data,
    create: { ...data, userId: user.id },
  });

  return NextResponse.json({ profile });
}
