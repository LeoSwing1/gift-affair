import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Gift, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductPurchase from "@/components/ProductPurchase";
import ProductGallery from "@/components/ProductGallery";
import ProductCard from "@/components/ProductCard";
import Accordion from "@/components/Accordion";
import Reveal, { RevealGroup } from "@/components/Reveal";
import ReviewsSection from "@/components/ReviewsSection";
import StatsBand from "@/components/StatsBand";
import { reviewsForProduct } from "@/data/reviews";
import { RibbonDivider } from "@/components/Decor";
import { formatPrice, imageUrl, products, relatedTo, type Product } from "@/data/products";
import { BRAND, FREE_SHIPPING_ABOVE } from "@/lib/site";
import { getPrisma } from "@/lib/prisma";

/* Cached for a minute so navigation is instant; the database (when wired)
   is still picked up within 60s, and revalidation happens in the background. */
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return products.map(p => ({ slug: p.slug }));
}

async function resolve(slug: string): Promise<Product | undefined> {
  const prisma = getPrisma();
  if (!prisma) return process.env.NODE_ENV === "production" ? undefined : products.find(p => p.slug === slug);
  try {
    const record = await prisma.product.findFirst({
      where: { slug, active: true },
      include: { images: { orderBy: { position: "asc" } } }
    });
    if (record) {
      const demo = record.metadata ?? {};
      return {
        slug: record.slug,
        name: record.name,
        category: record.category,
        price: record.pricePaise / 100,
        compareAt: record.comparePaise ? record.comparePaise / 100 : undefined,
        description: record.description,
        images: (record.images as { url: string }[]).map(i => i.url),
        stock: record.stock,
        /* fields the database doesn't model yet fall back to the curated copy */
        details: demo?.details ?? [],
        occasions: demo?.occasions ?? [],
        recipients: demo?.recipients ?? [],
        tags: demo?.tags ?? [],
        vibes: demo?.vibes ?? [],
        badge: demo?.badge,
        customizable: demo?.customizable ?? false,
        personalisation: demo?.personalisation ?? ["message"],
        weight: demo?.weight ?? "Gift-ready",
        rating: 0,
        reviewCount: 0,
        dispatchDays: demo?.dispatchDays ?? 2
      };
    }
    return undefined;
  } catch {
    return process.env.NODE_ENV === "production" ? undefined : products.find(p => p.slug === slug);
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await resolve(slug);
  if (!product) return { title: "Gift not found" };
  let seo: {seoTitle?: string; seoDescription?: string} = {};
  try { seo = await getPrisma()?.product.findUnique({where:{slug},select:{seoTitle:true,seoDescription:true}}) ?? {}; } catch {}
  const title = seo.seoTitle || product.name;
  const description = seo.seoDescription || product.description.slice(0,160);
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${title} | ${BRAND.name}`,
      description,
      type: "website",
      images: [{ url: imageUrl(product.images?.[0] ?? "", 1200) }]
    }
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await resolve(slug);
  if (!product) notFound();

  const related = relatedTo(product, products, 4);
  const productReviews = process.env.NODE_ENV === "production" ? [] : reviewsForProduct(product.slug);
  const inStock = product.stock !== 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: (product.images ?? []).map(i => imageUrl(i, 1200)),
    category: product.category,
    brand: { "@type": "Brand", name: BRAND.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${BRAND.domain}/product/${product.slug}`
    },
    ...(product.rating
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount || 1 } }
      : {})
  };

  return (
    <main>
      <StoreHeader />

      <div className="breadcrumbs">
        <Link href="/shop"><ArrowLeft size={14} /> BACK TO GIFTS</Link>
        <span>/</span>
        <Link href={`/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <span>/</span>
        <b>{product.name}</b>
      </div>

      <section className="product-detail">
        <ProductGallery images={product.images ?? []} name={product.name} badge={product.badge} />

        <div className="detail-info">
          <span className="eyebrow">{product.category.toUpperCase()}</span>
          <h1>{product.name}</h1>

          <div className="detail-price">
            {formatPrice(product.price)}
            {product.compareAt && <del>{formatPrice(product.compareAt)}</del>}
            {product.compareAt && (
              <span className="pill">SAVE {formatPrice(product.compareAt - product.price)}</span>
            )}
          </div>

          <p className="detail-description">{product.description}</p>

          {(product.tags?.length ?? 0) > 0 && (
            <div className="tag-row">
              {product.tags.map(t => <span className="pill pill--muted" key={t}>{t.toUpperCase()}</span>)}
            </div>
          )}

          <ProductPurchase product={product} />

          <div className="detail-perks">
            <p><Gift size={16} /> Price-free packing slip — the recipient never sees the cost</p>
            <p><Truck size={16} /> Free delivery over {formatPrice(FREE_SHIPPING_ABOVE)}, tracked pan-India</p>
            <p><RotateCcw size={16} /> Damaged on arrival? Replaced in full within 48 hours</p>
            <p><ShieldCheck size={16} /> Hand-finished and checked before it leaves us</p>
          </div>

          <Accordion
            items={[
              {
                title: "WHAT'S INSIDE",
                body: (product.details?.length
                  ? <ul>{product.details.map(d => <li key={d}>{d}</li>)}</ul>
                  : <p>Full contents are listed on the packaging. Message us if you&apos;d like the exact list.</p>)
              },
              {
                title: "THE DETAILS",
                body: (
                  <>
                    <p>Approximate packed weight: {product.weight}.</p>
                    <p>Personalisation: {product.customizable ? "available — add a name or message above" : "not available on this gift"}.</p>
                    <p>Dispatch: {product.dispatchDays ?? 2} working days from order.</p>
                  </>
                )
              },
              {
                title: "MADE FOR",
                body: (
                  <p>
                    {(product.occasions ?? []).join(" · ") || "Any occasion"}
                    {product.recipients?.length ? <> — and especially {product.recipients.join(", ").toLowerCase()}.</> : null}
                  </p>
                )
              },
              {
                title: "DELIVERY & RETURNS",
                body: (
                  <>
                    <p>Standard delivery is 4–6 working days; express is 2–3 in metro cities. Choose a delivery date at checkout if the day matters.</p>
                    <p>Damaged or incorrect items are replaced in full with a photo sent within 48 hours. Personalised gifts and perishables can&apos;t be returned.</p>
                    <p><Link href="/policies/shipping">Full shipping policy →</Link></p>
                  </>
                )
              }
            ]}
          />
        </div>
      </section>

      {productReviews.length > 0 && (
        <ReviewsSection
          reviews={productReviews}
          heading={`What people said about ${product.name}`}
          sub="From buyers who sent this exact gift"
          compact
        />
      )}

      <StatsBand tone="cream" />

      {related.length > 0 && (
        <>
        <RibbonDivider />
        <section className="section related-section">
          <Reveal className="section-heading">
            <div>
              <span className="eyebrow">YOU MIGHT ALSO LIKE</span>
              <h2>Other ways to <i>say it.</i></h2>
            </div>
            <Link href="/shop" className="text-link">SHOP ALL GIFTS</Link>
          </Reveal>
          <RevealGroup className="product-grid">
            {related.map(p => <ProductCard key={p.slug} product={p} listName="Related" />)}
          </RevealGroup>
        </section>
        </>
      )}

      <SiteFooter />

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </main>
  );
}
