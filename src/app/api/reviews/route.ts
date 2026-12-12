import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  providerId: z.string(),
  authorName: z.string().min(2),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const review = await prisma.review.create({ data: parsed.data });
  return NextResponse.json({ review });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const providerId = url.searchParams.get("providerId");
  if (!providerId) return NextResponse.json({ reviews: [] });
  const reviews = await prisma.review.findMany({ where: { providerId }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ reviews });
}
