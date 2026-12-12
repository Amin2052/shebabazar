import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: "Home Cleaning", slug: "home-cleaning", icon: "🧹", description: "House cleaning, deep cleaning, post-construction cleaning" },
    { name: "Tutoring", slug: "tutoring", icon: "📚", description: "Private tutors for school, college, university subjects" },
    { name: "Mobile & Electronics Repair", slug: "mobile-repair", icon: "📱", description: "Phone, laptop, TV and appliance repair" },
    { name: "Beauty & Salon at Home", slug: "beauty-salon", icon: "💄", description: "Hair, makeup, mehndi and beauty services at home" },
    { name: "Tailoring & Alteration", slug: "tailoring", icon: "🧵", description: "Custom stitching, alterations, embroidery" },
    { name: "Plumbing & Electric", slug: "plumbing-electric", icon: "🔧", description: "Plumbing, electrical and AC servicing" },
    { name: "Event & Catering", slug: "event-catering", icon: "🍽️", description: "Event planning, catering, decoration" },
    { name: "Photography", slug: "photography", icon: "📷", description: "Wedding, portrait and product photography" },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  const adminEmail = "admin@marketplace.bd";
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Admin",
        role: "ADMIN",
        passwordHash: await bcrypt.hash("admin123", 10),
      },
    });
    console.log("Admin created: admin@marketplace.bd / admin123");
  } else {
    console.log("Admin already exists");
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
