import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import { resetDB, createUser, createCategory, createProduct, authHeader } from "./helpers";

describe("Cart", () => {
  beforeEach(async () => {
    await resetDB();
  });

  it("should add item to cart", async () => {
    const { token } = await createUser("CUSTOMER");
    const category = await createCategory();
    const product = await createProduct(category.id);

    const res = await request(app)
      .post("/cart/items")
      .set(authHeader(token))
      .send({ productId: product.id, quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.quantity).toBe(2);
  });

  it("should get cart with total", async () => {
    const { token } = await createUser("CUSTOMER");
    const category = await createCategory();
    const product = await createProduct(category.id, { price: 10.0 });

    await request(app)
      .post("/cart/items")
      .set(authHeader(token))
      .send({ productId: product.id, quantity: 3 });

    const res = await request(app)
      .get("/cart")
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.total).toBe(30);
  });

  it("should reject if insufficient stock", async () => {
    const { token } = await createUser("CUSTOMER");
    const category = await createCategory();
    const product = await createProduct(category.id, { stock: 5 });

    const res = await request(app)
      .post("/cart/items")
      .set(authHeader(token))
      .send({ productId: product.id, quantity: 10 });

    expect(res.status).toBe(400);
  });

  it("should remove item from cart", async () => {
    const { token } = await createUser("CUSTOMER");
    const category = await createCategory();
    const product = await createProduct(category.id);

    const addRes = await request(app)
      .post("/cart/items")
      .set(authHeader(token))
      .send({ productId: product.id, quantity: 1 });

    const res = await request(app)
      .delete(`/cart/items/${addRes.body.id}`)
      .set(authHeader(token));

    expect(res.status).toBe(204);
  });
});
