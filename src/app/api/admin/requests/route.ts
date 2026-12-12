import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const requests = await prisma.serviceRequest.findMany({
    include: { provider: { select: { businessName: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ requests });
}
