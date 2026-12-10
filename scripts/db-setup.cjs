// Loads Next.js environment files for Prisma CLI on Windows/macOS/Linux.
const { loadEnvConfig } = require('@next/env');
const { spawnSync } = require('node:child_process');
loadEnvConfig(process.cwd(), true);
const url = process.env.DATABASE_URL || '';
if (!url || /\[YOUR-DATABASE-PASSWORD\]|REPLACE_PASSWORD/.test(url)) { console.error('Set DATABASE_URL with your private database password in .env.local.'); process.exit(1); }
const cli = require.resolve('prisma/build/index.js');
function run(args) { const r = spawnSync(process.execPath,[cli,...args],{stdio:'inherit',env:process.env}); if(r.status!==0) process.exit(r.status || 1); }
run(['generate']);
if(process.argv.includes('--apply')) {
  // No --accept-data-loss or --force-reset: Prisma must refuse destructive changes.
  run(['db','push','--skip-generate']);
}
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
(async()=>{try { await db.$queryRaw`SELECT 1`; await db.order.findFirst({select:{reservationExpiresAt:true,paymentInitiatedAt:true}}); await db.product.findFirst({select:{metadata:true,seoTitle:true,seoDescription:true}}); await db.storeTheme.findUnique({where:{id:'storefront'}}); await db.themeSchedule.count(); await db.storeCampaign.count(); await db.corporateLead.count(); await db.automationRun.count(); await db.contentDraft.count(); await db.homepageBlock.count(); await db.giftReminder.count(); await db.mediaAsset.count(); await db.loyaltyAdjustment.count(); await db.fulfilment.count(); console.log('Database, theme and lifecycle schema verified.'); } catch(e) { console.error('Database/schema check failed. Prisma code:',e.code || 'unknown'); process.exitCode=1; } finally {await db.$disconnect();}})();
