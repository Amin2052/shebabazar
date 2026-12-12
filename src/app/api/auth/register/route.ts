import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  role: z.enum(["CUSTOMER", "PROVIDER"]).default("CUSTOMER"),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { name, email, password, phone, role } = parsed.data;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

  const user = await prisma.user.create({
    data: { name, email, phone, role, passwordHash: await hashPassword(password) },
  });

  await setSession({ id: user.id, email: user.email, name: user.name, role: user.role as "CUSTOMER" | "PROVIDER" | "ADMIN" });
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
