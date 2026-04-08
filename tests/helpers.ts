import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { signToken } from "../src/lib/jwt";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function resetDB() {
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE "OrderItem", "Order", "CartItem", "Product", "Category", "User" CASCADE
  `);
}

export async function createUser(role: "CUSTOMER" | "ADMIN" = "CUSTOMER") {
  const email = `${role.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`;
  const user = await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash("password123", 10),
      name: role === "ADMIN" ? "Test Admin" : "Test Customer",
      role,
    },
  });
  const token = signToken({ userId: user.id, role: user.role });
  return { user, token };
}

export async function createCategory(name = "Test Category") {
  return prisma.category.create({ data: { name: `${name}-${Date.now()}-${Math.random().toString(36).slice(2)}` } });
}

export async function createProduct(categoryId: string, overrides: any = {}) {
  return prisma.product.create({
    data: {
      name: `Product-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      price: 19.99,
      stock: 100,
      categoryId,
      ...overrides,
    },
  });
}

export function authHeader(token: string) {
  return { Authorization: `Bearer ${token}` };
}
