import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Prisma } from "@/generated/prisma/client";

const schema = z.object({
  providerId: z.string(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(6),
  serviceDesc: z.string().min(5),
  preferredDate: z.string().optional(),
  area: z.string().min(2),
  paymentMethod: z.enum(["COD", "PREPAID", "BKASH"]).default("COD"),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const user = await getSession();
  const provider = await prisma.providerProfile.findUnique({ where: { id: parsed.data.providerId } });
  if (!provider || !provider.approved) return NextResponse.json({ error: "Provider not available" }, { status: 404 });

  const r = await prisma.serviceRequest.create({
    data: {
      customerId: user?.id ?? null,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      providerId: parsed.data.providerId,
      serviceDesc: parsed.data.serviceDesc,
      preferredDate: parsed.data.preferredDate,
      area: parsed.data.area,
      paymentMethod: parsed.data.paymentMethod,
    },
  });
  return NextResponse.json({ request: r });
}

export async function GET(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const where: Prisma.ServiceRequestWhereInput = {};
  if (user.role === "PROVIDER") {
    const profile = await prisma.providerProfile.findUnique({ where: { userId: user.id } });
    if (!profile) return NextResponse.json({ requests: [] });
    where.providerId = profile.id;
  } else if (user.role !== "ADMIN") {
    where.customerId = user.id;
  }
  if (status) where.status = status as "PENDING" | "ACCEPTED" | "COMPLETED" | "CANCELLED";

  const requests = await prisma.serviceRequest.findMany({
    where,
    include: { provider: { select: { businessName: true, phone: true, whatsapp: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ requests });
}
