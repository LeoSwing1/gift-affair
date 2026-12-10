import { PrismaClient } from "@prisma/client";
import { products } from "../src/data/products";
import { COUPONS, DEFAULT_NOTICES } from "../src/lib/site";
const prisma = new PrismaClient();
/* Drafts by default: seeding a production database must never put
   placeholder products on sale. Pass --publish (or SEED_PUBLISH=1) to make
   them live straight away, which is what you want for a demo or a local
   run. */
const publish = process.argv.includes("--publish") || process.env.SEED_PUBLISH === "1";

async function main() {
  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        category: p.category,
        pricePaise: Math.round(p.price * 100),
        comparePaise: p.compareAt ? Math.round(p.compareAt * 100) : null,
        stock: p.stock,
        active: publish,
        metadata: {details:p.details,occasions:p.occasions,recipients:p.recipients,tags:p.tags,vibes:p.vibes,customizable:p.customizable,personalisation:p.personalisation,weight:p.weight,dispatchDays:p.dispatchDays},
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
  console.log(`Seeded ${products.length} products as ${publish ? "LIVE — visible on the storefront now" : "hidden drafts — publish them in Admin → Products, or re-run with --publish"}. Existing stock is preserved.`);

  /* Coupons and notices fall back to the bundled lists only in development —
     in production an unseeded database means no codes and a silent notice
     bar, so they have to actually live in the database. Existing rows are
     left alone, so an edit made in the admin is never undone by a re-seed. */
  for (const [i, c] of COUPONS.entries()) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: { code: c.code, label: c.label, type: c.type, value: c.value, minCart: c.minCart, active: true, position: i }
    });
  }
  console.log(`Seeded ${COUPONS.length} coupon codes.`);

  if (await prisma.notice.count() === 0) {
    await prisma.notice.createMany({
      data: DEFAULT_NOTICES.map((n, i) => ({ text: n.text, href: n.href ?? null, active: true, position: i }))
    });
    console.log(`Seeded ${DEFAULT_NOTICES.length} storefront notices.`);
  } else {
    console.log("Notices already present — left untouched.");
  }
}
main().finally(() => prisma.$disconnect());