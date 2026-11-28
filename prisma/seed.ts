import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Artisana Home database seed...");

  // 1. Categories
  const categoriesData = [
    {
      name: "Wall Art Work",
      slug: "wall-art-work",
      image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80",
      description: "Artisanal hand-painted plates, woven hangings, and brass accents.",
    },
    {
      name: "Dining Table Decor",
      slug: "dining-table-decor",
      image: "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=800&q=80",
      description: "Centerpieces, runner accents, artisan napkin rings, and trivets.",
    },
    {
      name: "Shelves Decor",
      slug: "shelves-decor",
      image: "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800&q=80",
      description: "Handcrafted vases, clay figurines, decorative boxes, and accents.",
    },
    {
      name: "Candle / Candle Holder",
      slug: "candle-holders",
      image: "https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=800&q=80",
      description: "Geometric concrete, layered ceramic, and hand-blown glass holders.",
    },
    {
      name: "Desk Accessories",
      slug: "desk-accessories",
      image: "https://images.unsplash.com/photo-1586281380117-5a60ae2050cc?w=800&q=80",
      description: "Textured organizers, brass pen stands, sculptural bookends, and mats.",
    },
    {
      name: "Plant Holders",
      slug: "plant-holders",
      image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&q=80",
      description: "Terrazzo planters, hanging macrame, and terracotta ceramic pots.",
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }
  console.log(`✓ Seeded ${categoriesData.length} categories`);

  // 2. Collections
  const collectionsData = [
    {
      name: "Geometry",
      slug: "geometry",
      image: "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=800&q=80",
      description: "Clean lines and bold shapes inspired by sacred geometry and modern architecture.",
    },
    {
      name: "Paper Mache",
      slug: "paper-mache",
      image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80",
      description: "Traditional Kashmiri paper mache art reimagined for the contemporary home.",
    },
    {
      name: "Textured Layers",
      slug: "textured-layers",
      image: "https://images.unsplash.com/photo-1584589167171-541ce45f1eea?w=800&q=80",
      description: "Organic textures and layered surfaces that bring depth and warmth to any space.",
    },
  ];

  const collectionMap = new Map<string, string>();
  for (const col of collectionsData) {
    const record = await prisma.collection.upsert({
      where: { slug: col.slug },
      update: col,
      create: col,
    });
    collectionMap.set(col.slug, record.id);
  }
  console.log(`✓ Seeded ${collectionsData.length} collections`);

  // 3. Products from products.json
  const productsJsonPath = path.join(process.cwd(), "src/data/products.json");
  if (fs.existsSync(productsJsonPath)) {
    const rawData = fs.readFileSync(productsJsonPath, "utf-8");
    const products = JSON.parse(rawData);

    for (const p of products) {
      const categoryId = categoryMap.get(p.category);
      const collectionId = collectionMap.get(p.collection);

      if (!categoryId || !collectionId) {
        console.warn(`Skipping product ${p.name}: invalid category or collection`);
        continue;
      }

      const productRecord = await prisma.product.upsert({
        where: { slug: p.slug },
        update: {
          name: p.name,
          description: p.description,
          price: p.price,
          salePrice: p.salePrice ?? null,
          isNew: Boolean(p.isNew),
          isBestseller: Boolean(p.isBestseller),
          sizes: JSON.stringify(p.sizes || ["Standard"]),
          colors: JSON.stringify(p.colors || ["Natural"]),
          stock: 35,
          categoryId,
          collectionId,
        },
        create: {
          id: p.id,
          name: p.name,
          slug: p.slug,
          description: p.description,
          price: p.price,
          salePrice: p.salePrice ?? null,
          isNew: Boolean(p.isNew),
          isBestseller: Boolean(p.isBestseller),
          sizes: JSON.stringify(p.sizes || ["Standard"]),
          colors: JSON.stringify(p.colors || ["Natural"]),
          stock: 35,
          categoryId,
          collectionId,
        },
      });

      // Insert product images
      await prisma.productImage.deleteMany({ where: { productId: productRecord.id } });
      if (Array.isArray(p.images)) {
        for (let i = 0; i < p.images.length; i++) {
          await prisma.productImage.create({
            data: {
              productId: productRecord.id,
              url: p.images[i],
              isPrimary: i === 0,
              order: i,
            },
          });
        }
      }
    }
    console.log(`✓ Seeded ${products.length} products with images`);
  }

  // 4. Default Admin User
  const adminEmail = process.env.ADMIN_EMAIL || "admin@artisanahome.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "AdminPassword@123";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Store Administrator",
      passwordHash,
      role: "ADMIN",
    },
    create: {
      name: "Store Administrator",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log(`✓ Seeded Admin User: ${admin.email}`);

  // 5. Initial Coupons
  const coupons = [
    {
      code: "WELCOME10",
      discountType: "PERCENT",
      value: 10,
      minOrderAmount: 1500,
      maxDiscount: 1000,
      isActive: true,
    },
    {
      code: "FESTIVE500",
      discountType: "FLAT",
      value: 500,
      minOrderAmount: 2999,
      maxDiscount: 500,
      isActive: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }
  console.log(`✓ Seeded ${coupons.length} coupons`);

  // 6. Initial Reviews
  const reviews = [
    { name: "Priya Sharma", text: "Absolutely love the terracotta wall plate! The craftsmanship is stunning and it looks even better in person.", rating: 5, verified: true },
    { name: "Rahul Mehta", text: "The geometric candle holders are perfect for our dining table. Great quality and the packaging was beautiful too.", rating: 5, verified: true },
    { name: "Ananya Singh", text: "Ordered the paper mache vase as a gift and my friend was thrilled! The floral details are so intricate.", rating: 4, verified: true },
  ];

  const firstProduct = await prisma.product.findFirst();
  if (firstProduct) {
    for (const r of reviews) {
      await prisma.review.create({
        data: {
          productId: firstProduct.id,
          name: r.name,
          rating: r.rating,
          text: r.text,
          verified: r.verified,
        },
      });
    }
  }

  console.log("✨ Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
