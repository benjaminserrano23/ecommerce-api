import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import { resetDB, createUser, createCategory, createProduct, authHeader } from "./helpers";
import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

describe("Orders", () => {
  beforeEach(async () => {
    await resetDB();
  });

  it("should create order from cart", async () => {
    const { token } = await createUser("CUSTOMER");
    const category = await createCategory();
    const product = await createProduct(category.id, { price: 25.0, stock: 10 });

    // Add to cart
    await request(app)
      .post("/cart/items")
      .set(authHeader(token))
      .send({ productId: product.id, quantity: 2 });

    // Create order
    const res = await request(app)
      .post("/orders")
      .set(authHeader(token));

    expect(res.status).toBe(201);
    expect(res.body.total).toBe(50);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.status).toBe("PENDING");

    // Verify stock decremented
    const updated = await prisma.product.findUnique({ where: { id: product.id } });
    expect(updated!.stock).toBe(8);

    // Verify cart is empty
    const cartRes = await request(app).get("/cart").set(authHeader(token));
    expect(cartRes.body.items).toHaveLength(0);
  });

  it("should return 400 for empty cart", async () => {
    const { token } = await createUser("CUSTOMER");

    const res = await request(app)
      .post("/orders")
      .set(authHeader(token));

    expect(res.status).toBe(400);
  });

  it("should list only own orders", async () => {
    const user1 = await createUser("CUSTOMER");
    const user2 = await createUser("CUSTOMER");
    const category = await createCategory();
    const product = await createProduct(category.id, { stock: 100 });

    // User1 places an order
    await request(app)
      .post("/cart/items")
      .set(authHeader(user1.token))
      .send({ productId: product.id, quantity: 1 });
    await request(app).post("/orders").set(authHeader(user1.token));

    // User2 should see no orders
    const res = await request(app)
      .get("/orders")
      .set(authHeader(user2.token));

    expect(res.body).toHaveLength(0);
  });

  it("should allow admin to update order status", async () => {
    const customer = await createUser("CUSTOMER");
    const admin = await createUser("ADMIN");
    const category = await createCategory();
    const product = await createProduct(category.id, { stock: 50 });

    await request(app)
      .post("/cart/items")
      .set(authHeader(customer.token))
      .send({ productId: product.id, quantity: 1 });

    const orderRes = await request(app)
      .post("/orders")
      .set(authHeader(customer.token));

    const res = await request(app)
      .patch(`/orders/${orderRes.body.id}/status`)
      .set(authHeader(admin.token))
      .send({ status: "CONFIRMED" });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("CONFIRMED");
  });
});
