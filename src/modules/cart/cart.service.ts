import { prisma } from "../../lib/prisma";
import { AppError } from "../../middleware/errorHandler";
import type { AddToCartInput, UpdateCartItemInput } from "./cart.schema";

export async function getCart(userId: string) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: { id: true, name: true, price: true, stock: true, imageUrl: true },
      },
    },
  });

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return { items, total: Math.round(total * 100) / 100 };
}

export async function addItem(userId: string, input: AddToCartInput) {
  const product = await prisma.product.findUnique({ where: { id: input.productId } });
  if (!product) {
    throw new AppError(404, "Product not found");
  }
  if (product.stock < input.quantity) {
    throw new AppError(400, "Insufficient stock");
  }

  // Upsert: if item already in cart, add quantity
  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId: input.productId } },
  });

  if (existing) {
    const newQty = existing.quantity + input.quantity;
    if (newQty > product.stock) {
      throw new AppError(400, "Insufficient stock");
    }
    return prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
      include: { product: { select: { id: true, name: true, price: true } } },
    });
  }

  return prisma.cartItem.create({
    data: { userId, productId: input.productId, quantity: input.quantity },
    include: { product: { select: { id: true, name: true, price: true } } },
  });
}

export async function updateItem(userId: string, itemId: string, input: UpdateCartItemInput) {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, userId },
    include: { product: true },
  });
  if (!item) {
    throw new AppError(404, "Cart item not found");
  }
  if (input.quantity > item.product.stock) {
    throw new AppError(400, "Insufficient stock");
  }

  return prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: input.quantity },
    include: { product: { select: { id: true, name: true, price: true } } },
  });
}

export async function removeItem(userId: string, itemId: string) {
  const item = await prisma.cartItem.findFirst({ where: { id: itemId, userId } });
  if (!item) {
    throw new AppError(404, "Cart item not found");
  }
  return prisma.cartItem.delete({ where: { id: itemId } });
}

export async function clearCart(userId: string) {
  return prisma.cartItem.deleteMany({ where: { userId } });
}
