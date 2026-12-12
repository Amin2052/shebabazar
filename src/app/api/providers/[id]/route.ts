import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Prisma } from "@/generated/prisma/client";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const provider = await prisma.providerProfile.findUnique({
    where: { id },
    include: { category: true, reviews: { orderBy: { createdAt: "desc" } } },
  });
  if (!provider) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const avgRating = provider.reviews.length
    ? provider.reviews.reduce((a, r) => a + r.rating, 0) / provider.reviews.length
    : 0;
  return NextResponse.json({ provider: { ...provider, avgRating } });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const allowed: Prisma.ProviderProfileUpdateInput = {};
  if (typeof body.approved === "boolean") allowed.approved = body.approved;
  if (typeof body.verified === "boolean") allowed.verified = body.verified;
  if (typeof body.featured === "boolean") allowed.featured = body.featured;
  if (body.tier) allowed.tier = body.tier as "FREE" | "PAID" | "FEATURED";
  if (body.paidUntil) allowed.paidUntil = new Date(body.paidUntil);
  const updated = await prisma.providerProfile.update({ where: { id }, data: allowed });
  return NextResponse.json({ provider: updated });
}
