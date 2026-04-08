import { prisma } from "../../lib/prisma";
import { AppError } from "../../middleware/errorHandler";
import type { CategoryInput } from "./categories.schema";

export async function list() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function create(input: CategoryInput) {
  const existing = await prisma.category.findUnique({ where: { name: input.name } });
  if (existing) {
    throw new AppError(409, "Category already exists");
  }
  return prisma.category.create({ data: input });
}

export async function update(id: string, input: CategoryInput) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new AppError(404, "Category not found");
  }
  return prisma.category.update({ where: { id }, data: input });
}

export async function remove(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new AppError(404, "Category not found");
  }
  return prisma.category.delete({ where: { id } });
}
