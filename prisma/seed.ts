import { PrismaClient } from "@prisma/client";
import { products } from "../src/data/products";
const prisma = new PrismaClient();
async function main() {
  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { active: true, stock: p.stock },
      create: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        category: p.category,
        pricePaise: Math.round(p.price * 100),
        comparePaise: p.compareAt ? Math.round(p.compareAt * 100) : null,
        stock: p.stock,
        active: true,
        images: {
          create: p.images.map((id: string, position: number) => ({
            url: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`,
            alt: p.name,
            position
          }))
        }
      }
    });
  }
  console.log(`Seeded ${products.length} catalogue drafts. All are live with stock.`);
}
main().finally(() => prisma.$disconnect());
