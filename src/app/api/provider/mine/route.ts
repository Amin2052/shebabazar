import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "PROVIDER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const profile = await prisma.providerProfile.findUnique({
    where: { userId: user.id },
    include: { category: true, reviews: true, payments: true },
  });
  return NextResponse.json({ profile });
}
