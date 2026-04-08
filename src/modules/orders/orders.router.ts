import { Router, Request, Response, NextFunction } from "express";
import { validate } from "../../middleware/validate";
import { authenticate, adminOnly } from "../../middleware/auth";
import { updateStatusSchema } from "./orders.schema";
import * as ordersService from "./orders.service";

const router = Router();

router.use(authenticate);

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await ordersService.createFromCart(req.user!.userId);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await ordersService.listByUser(req.user!.userId);
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const isAdmin = req.user!.role === "ADMIN";
    const order = await ordersService.getById(req.user!.userId, req.params.id as string, isAdmin);
    res.json(order);
  } catch (err) {
    next(err);
  }
});

router.patch(
  "/:id/status",
  adminOnly,
  validate(updateStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const order = await ordersService.updateStatus(req.params.id as string, req.body);
      res.json(order);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
