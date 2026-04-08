import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import { resetDB, createUser, createCategory, createProduct, authHeader } from "./helpers";

describe("Products", () => {
  beforeEach(async () => {
    await resetDB();
  });

  describe("GET /products", () => {
    it("should return paginated products", async () => {
      const category = await createCategory();
      await createProduct(category.id);
      await createProduct(category.id);

      const res = await request(app).get("/products");

      expect(res.status).toBe(200);
      expect(res.body.products).toHaveLength(2);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.total).toBe(2);
    });

    it("should filter by category", async () => {
      const cat1 = await createCategory("Cat1");
      const cat2 = await createCategory("Cat2");
      await createProduct(cat1.id);
      await createProduct(cat2.id);

      const res = await request(app).get(`/products?category=${cat1.id}`);

      expect(res.body.products).toHaveLength(1);
    });

    it("should search by name", async () => {
      const category = await createCategory();
      await createProduct(category.id, { name: "Wireless Mouse" });
      await createProduct(category.id, { name: "Keyboard" });

      const res = await request(app).get("/products?search=Wireless");

      expect(res.body.products).toHaveLength(1);
      expect(res.body.products[0].name).toBe("Wireless Mouse");
    });
  });

  describe("POST /products", () => {
    it("should create product as admin", async () => {
      const { token } = await createUser("ADMIN");
      const category = await createCategory();

      const res = await request(app)
        .post("/products")
        .set(authHeader(token))
        .send({ name: "New Product", price: 29.99, stock: 10, categoryId: category.id });

      expect(res.status).toBe(201);
      expect(res.body.name).toBe("New Product");
    });

    it("should return 403 for non-admin", async () => {
      const { token } = await createUser("CUSTOMER");
      const category = await createCategory();

      const res = await request(app)
        .post("/products")
        .set(authHeader(token))
        .send({ name: "New Product", price: 29.99, stock: 10, categoryId: category.id });

      expect(res.status).toBe(403);
    });
  });
});
