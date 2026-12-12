import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const [providers, pending, approved, requests, payments] = await Promise.all([
    prisma.providerProfile.count(),
    prisma.providerProfile.count({ where: { approved: false } }),
    prisma.providerProfile.count({ where: { approved: true } }),
    prisma.serviceRequest.count(),
    prisma.listingPayment.findMany(),
  ]);
  const revenue = payments.filter((p) => p.status === "PAID").reduce((a, p) => a + p.amount, 0);
  return NextResponse.json({ providers, pending, approved, requests, revenue });
}
