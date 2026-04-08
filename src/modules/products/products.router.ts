import { Router, Request, Response, NextFunction } from "express";
import { validate } from "../../middleware/validate";
import { authenticate, adminOnly } from "../../middleware/auth";
import { createProductSchema, updateProductSchema } from "./products.schema";
import * as productsService from "./products.service";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const categoryId = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;
    const result = await productsService.list({ page, limit, categoryId, search });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productsService.getById(req.params.id as string);
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/",
  authenticate,
  adminOnly,
  validate(createProductSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await productsService.create(req.body);
      res.status(201).json(product);
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  "/:id",
  authenticate,
  adminOnly,
  validate(updateProductSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await productsService.update(req.params.id as string, req.body);
      res.json(product);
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
      await productsService.remove(req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
