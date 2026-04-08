import { prisma } from "../../lib/prisma";
import { AppError } from "../../middleware/errorHandler";
import type { CreateProductInput, UpdateProductInput } from "./products.schema";

interface ListOptions {
  page?: number;
  limit?: number;
  categoryId?: string;
  search?: string;
}

export async function list(options: ListOptions = {}) {
  const { page = 1, limit = 20, categoryId, search } = options;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (categoryId) where.categoryId = categoryId;
  if (search) where.name = { contains: search };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function getById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
  if (!product) {
    throw new AppError(404, "Product not found");
  }
  return product;
}

export async function create(input: CreateProductInput) {
  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
  });
  if (!category) {
    throw new AppError(400, "Category not found");
  }
  return prisma.product.create({
    data: input,
    include: { category: { select: { id: true, name: true } } },
  });
}

export async function update(id: string, input: UpdateProductInput) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError(404, "Product not found");
  }
  return prisma.product.update({
    where: { id },
    data: input,
    include: { category: { select: { id: true, name: true } } },
  });
}

export async function remove(id: string) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError(404, "Product not found");
  }
  return prisma.product.delete({ where: { id } });
}
