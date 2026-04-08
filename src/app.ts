import express from "express";
import cors from "cors";
import { rateLimiter } from "./middleware/rateLimiter";
import { errorHandler } from "./middleware/errorHandler";
import authRouter from "./modules/auth/auth.router";
import categoriesRouter from "./modules/categories/categories.router";
import productsRouter from "./modules/products/products.router";
import cartRouter from "./modules/cart/cart.router";
import ordersRouter from "./modules/orders/orders.router";

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());
app.use(rateLimiter);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Routes
app.use("/auth", authRouter);
app.use("/categories", categoriesRouter);
app.use("/products", productsRouter);
app.use("/cart", cartRouter);
app.use("/orders", ordersRouter);

// Error handler (must be last)
app.use(errorHandler);

export default app;
