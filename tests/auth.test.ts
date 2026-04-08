import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import { resetDB, createUser, authHeader } from "./helpers";

describe("Auth", () => {
  beforeEach(async () => {
    await resetDB();
  });

  describe("POST /auth/register", () => {
    it("should register a new user", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ email: "new@test.com", password: "pass123", name: "New User" });

      expect(res.status).toBe(201);
      expect(res.body.user.email).toBe("new@test.com");
      expect(res.body.token).toBeDefined();
      expect(res.body.user.password).toBeUndefined();
    });

    it("should return 409 for duplicate email", async () => {
      await createUser("CUSTOMER");
      const { user } = await createUser("CUSTOMER");

      const res = await request(app)
        .post("/auth/register")
        .send({ email: user.email, password: "pass123", name: "Dup" });

      expect(res.status).toBe(409);
    });

    it("should validate input", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ email: "not-an-email" });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Validation error");
    });
  });

  describe("POST /auth/login", () => {
    it("should login with valid credentials", async () => {
      const { user } = await createUser("CUSTOMER");

      const res = await request(app)
        .post("/auth/login")
        .send({ email: user.email, password: "password123" });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it("should return 401 for wrong password", async () => {
      const { user } = await createUser("CUSTOMER");

      const res = await request(app)
        .post("/auth/login")
        .send({ email: user.email, password: "wrong" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /auth/me", () => {
    it("should return user profile with valid token", async () => {
      const { token } = await createUser("CUSTOMER");

      const res = await request(app)
        .get("/auth/me")
        .set(authHeader(token));

      expect(res.status).toBe(200);
      expect(res.body.email).toBeDefined();
    });

    it("should return 401 without token", async () => {
      const res = await request(app).get("/auth/me");
      expect(res.status).toBe(401);
    });
  });
});
