import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const adminPwd = await bcrypt.hash("admin123", 10);
  const customerPwd = await bcrypt.hash("customer123", 10);

  const admin = await prisma.user.create({
    data: { email: "admin@store.com", password: adminPwd, name: "Admin", role: "ADMIN" },
  });

  const customer = await prisma.user.create({
    data: { email: "customer@example.com", password: customerPwd, name: "John Doe", role: "CUSTOMER" },
  });

  // Create categories
  const categories = await Promise.all(
    ["Electronics", "Books", "Clothing", "Home & Kitchen", "Sports"].map((name) =>
      prisma.category.create({ data: { name } })
    )
  );

  // Create products
  const products = [
    { name: "Wireless Headphones", description: "Bluetooth over-ear headphones with noise cancellation", price: 79.99, stock: 50, categoryId: categories[0].id },
    { name: "USB-C Hub", description: "7-in-1 USB-C adapter with HDMI, USB 3.0, SD card reader", price: 34.99, stock: 100, categoryId: categories[0].id },
    { name: "Mechanical Keyboard", description: "RGB mechanical keyboard with Cherry MX switches", price: 129.99, stock: 30, categoryId: categories[0].id },
    { name: "Webcam 1080p", description: "Full HD webcam with auto-focus and built-in microphone", price: 49.99, stock: 75, categoryId: categories[0].id },
    { name: "Clean Code", description: "A Handbook of Agile Software Craftsmanship by Robert C. Martin", price: 32.99, stock: 200, categoryId: categories[1].id },
    { name: "Design Patterns", description: "Elements of Reusable Object-Oriented Software", price: 44.99, stock: 150, categoryId: categories[1].id },
    { name: "The Pragmatic Programmer", description: "Your Journey to Mastery, 20th Anniversary Edition", price: 39.99, stock: 180, categoryId: categories[1].id },
    { name: "System Design Interview", description: "An insider's guide by Alex Xu", price: 35.99, stock: 120, categoryId: categories[1].id },
    { name: "Cotton T-Shirt", description: "Premium soft cotton crew neck t-shirt", price: 19.99, stock: 500, categoryId: categories[2].id },
    { name: "Denim Jeans", description: "Slim fit stretch denim jeans", price: 49.99, stock: 200, categoryId: categories[2].id },
    { name: "Running Hoodie", description: "Lightweight moisture-wicking hoodie", price: 59.99, stock: 150, categoryId: categories[2].id },
    { name: "Coffee Maker", description: "12-cup programmable coffee maker with thermal carafe", price: 69.99, stock: 40, categoryId: categories[3].id },
    { name: "Desk Lamp", description: "LED desk lamp with adjustable brightness and color temperature", price: 29.99, stock: 90, categoryId: categories[3].id },
    { name: "Water Bottle", description: "Insulated stainless steel water bottle, 32oz", price: 24.99, stock: 300, categoryId: categories[3].id },
    { name: "Yoga Mat", description: "Non-slip exercise yoga mat, 6mm thick", price: 29.99, stock: 200, categoryId: categories[4].id },
    { name: "Resistance Bands Set", description: "Set of 5 resistance bands with different tensions", price: 19.99, stock: 250, categoryId: categories[4].id },
    { name: "Jump Rope", description: "Adjustable speed jump rope with ball bearings", price: 14.99, stock: 300, categoryId: categories[4].id },
    { name: "Dumbbell Set", description: "Adjustable dumbbell set 5-25 lbs", price: 149.99, stock: 25, categoryId: categories[4].id },
    { name: "Monitor 27\"", description: "4K IPS monitor with USB-C connectivity", price: 349.99, stock: 20, categoryId: categories[0].id },
    { name: "Mouse Pad XL", description: "Extended desk mouse pad, non-slip base", price: 14.99, stock: 400, categoryId: categories[0].id },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log(`Seeded: ${2} users, ${categories.length} categories, ${products.length} products`);
  console.log(`Admin: admin@store.com / admin123`);
  console.log(`Customer: customer@example.com / customer123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
