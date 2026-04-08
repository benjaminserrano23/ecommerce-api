import { Router, Request, Response, NextFunction } from "express";
import { validate } from "../../middleware/validate";
import { authenticate, adminOnly } from "../../middleware/auth";
import { categorySchema } from "./categories.schema";
import * as categoriesService from "./categories.service";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await categoriesService.list();
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/",
  authenticate,
  adminOnly,
  validate(categorySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await categoriesService.create(req.body);
      res.status(201).json(category);
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  "/:id",
  authenticate,
  adminOnly,
  validate(categorySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await categoriesService.update(req.params.id as string, req.body);
      res.json(category);
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  "/:id",
  authenticate,
  adminOnly,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await categoriesService.remove(req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
