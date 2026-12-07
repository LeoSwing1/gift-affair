require('dotenv').config({ path: '.env.local' });
const { PrismaClient } = require('@prisma/client');
const { products } = require('./src/data/products');

const prisma = new PrismaClient();

async function main() {
  for (const p of products) {
    await prisma.product.update({
      where: { slug: p.slug },
      data: { active: true, stock: p.stock }
    });
    console.log('Fixed:', p.slug, 'stock:', p.stock, 'active:', true);
  }
  const count = await prisma.product.count({ where: { active: true } });
  console.log('Total active products:', count);
}

main()
  .then(() => prisma.$disconnect())
  .catch(e => { console.error(e); process.exit(1); });