import { prisma } from "../../lib/prisma";
import { AppError } from "../../middleware/errorHandler";
import type { UpdateStatusInput } from "./orders.schema";

export async function createFromCart(userId: string) {
  // Use a transaction to ensure atomicity
  return prisma.$transaction(async (tx) => {
    // 1. Get cart items
    const cartItems = await tx.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      throw new AppError(400, "Cart is empty");
    }

    // 2. Verify stock for all items
    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        throw new AppError(400, `Insufficient stock for "${item.product.name}"`);
      }
    }

    // 3. Calculate total
    const total = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    // 4. Create order with items
    const order = await tx.order.create({
      data: {
        userId,
        total: Math.round(total * 100) / 100,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: {
        items: {
          include: { product: { select: { id: true, name: true } } },
        },
      },
    });

    // 5. Decrement stock
    for (const item of cartItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // 6. Clear cart
    await tx.cartItem.deleteMany({ where: { userId } });

    return order;
  });
}

export async function listByUser(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: { product: { select: { id: true, name: true, imageUrl: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getById(userId: string, orderId: string, isAdmin: boolean) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: { product: { select: { id: true, name: true, imageUrl: true } } },
      },
    },
  });

  if (!order) {
    throw new AppError(404, "Order not found");
  }

  // Non-admin users can only see their own orders
  if (!isAdmin && order.userId !== userId) {
    throw new AppError(403, "Access denied");
  }

  return order;
}

export async function updateStatus(orderId: string, input: UpdateStatusInput) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new AppError(404, "Order not found");
  }
  return prisma.order.update({
    where: { id: orderId },
    data: { status: input.status },
  });
}
