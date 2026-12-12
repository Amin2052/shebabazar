import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const payments = await prisma.listingPayment.findMany({
    include: { provider: { select: { businessName: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ payments });
}

const schema = z.object({
  providerId: z.string(),
  amount: z.number().int().positive(),
  method: z.string(),
  reference: z.string().optional(),
  status: z.enum(["PENDING", "PAID"]).default("PAID"),
  tier: z.enum(["FREE", "PAID", "FEATURED"]).optional(),
  paidUntil: z.string().optional(),
});

export async function POST(req: Request) {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { providerId, amount, method, reference, status, tier, paidUntil } = parsed.data;
  const payment = await prisma.listingPayment.create({
    data: { providerId, amount, method, reference, status },
  });
  if (tier || paidUntil) {
    await prisma.providerProfile.update({
      where: { id: providerId },
      data: {
        ...(tier ? { tier } : {}),
        ...(tier === "FEATURED" ? { featured: true } : {}),
        ...(paidUntil ? { paidUntil: new Date(paidUntil) } : {}),
      },
    });
  }
  return NextResponse.json({ payment });
}
