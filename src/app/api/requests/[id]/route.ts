import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const status = body.status;
  if (!["PENDING", "ACCEPTED", "COMPLETED", "CANCELLED"].includes(status)) {
    return NextResponse.json({ error: "Bad status" }, { status: 400 });
  }

  const r = await prisma.serviceRequest.findUnique({ where: { id }, include: { provider: true } });
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role !== "ADMIN" && r.provider.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const updated = await prisma.serviceRequest.update({ where: { id }, data: { status, notes: body.notes } });
  return NextResponse.json({ request: updated });
}
