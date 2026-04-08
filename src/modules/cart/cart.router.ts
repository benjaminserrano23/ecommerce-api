import { Router, Request, Response, NextFunction } from "express";
import { validate } from "../../middleware/validate";
import { authenticate } from "../../middleware/auth";
import { addToCartSchema, updateCartItemSchema } from "./cart.schema";
import * as cartService from "./cart.service";

const router = Router();

router.use(authenticate);

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cart = await cartService.getCart(req.user!.userId);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/items",
  validate(addToCartSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await cartService.addItem(req.user!.userId, req.body);
      res.status(201).json(item);
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  "/items/:id",
  validate(updateCartItemSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await cartService.updateItem(req.user!.userId, req.params.id as string, req.body);
      res.json(item);
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  "/items/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await cartService.removeItem(req.user!.userId, req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await cartService.clearCart(req.user!.userId);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
