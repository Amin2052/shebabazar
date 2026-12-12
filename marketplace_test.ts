import "dotenv/config";
import { PrismaClient } from "./src/generated/prisma/client";
const p = new PrismaClient();
p.category.findMany().then(c=>{console.log("cats",c.length);p.$disconnect();}).catch(e=>{console.error(e.message);p.$disconnect();});
