"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Plus, Star } from "lucide-react";
import { formatPrice, imageUrl, type Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { analytics, itemOf } from "@/lib/analytics";
import { burstFrom } from "@/lib/confetti";
import { CornerRibbon } from "@/components/Decor";

export default function ProductCard({
  product,
  listName = "Catalogue",
  onAdded
}: {
  product: Product;
  listName?: string;
  onAdded?: (name: string) => void;
}) {
  const { add } = useCart();
  const [saved, setSaved] = useState(false);
  const soldOut = product.stock === 0;
  const images = product.images ?? [];
  const second = images[1] || images[0] || "";
  const rating = typeof product.rating === "number" ? product.rating : null;

  function quickAdd(e: React.MouseEvent<HTMLButtonElement>) {
    if (soldOut) return;
    add(product, 1);
    analytics.addToCart(itemOf(product));
    burstFrom(e.currentTarget, { count: 42, power: 0.9 });
    onAdded?.(product.name);
  }

  return (
    <article className={`product-card ${soldOut ? "is-sold-out" : ""}`}>
      <div className="product-image-wrap">
        <Link
          href={`/product/${product.slug}`}
          onClick={() => analytics.selectItem(listName, itemOf(product))}
          aria-label={product.name}
        >
          <img src={imageUrl(images[0] || "photo-1549465220-1a8b9238cd48", 850)} alt={product.name} loading="lazy" decoding="async" />
          <img className="product-image-alt" src={imageUrl(second, 850)} alt="" aria-hidden="true" loading="lazy" decoding="async" />
        </Link>

        {product.badge && <CornerRibbon>{product.badge.toUpperCase()}</CornerRibbon>}
        {soldOut && <span className="sold-out-veil">SOLD OUT</span>}

        <button
          className={`wishlist ${saved ? "is-saved" : ""}`}
          onClick={() => { setSaved(v => !v); if (!saved) analytics.selectItem("wishlist", itemOf(product)); }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
        >
          <Heart size={15} fill={saved ? "currentColor" : "none"} />
        </button>

        <button className="quick-add" onClick={quickAdd} disabled={soldOut}>
          <Plus size={14} /> {soldOut ? "SOLD OUT" : "ADD TO BAG"}
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta">
          <h3><Link href={`/product/${product.slug}`}>{product.name}</Link></h3>
          <p className="price">
            {formatPrice(product.price)}
            {product.compareAt && <del>{formatPrice(product.compareAt)}</del>}
          </p>
        </div>
        <span className="product-sub">{product.category}</span>
        <div className="product-foot">
          {rating !== null ? (
            <span className="rating">
              <span className="stars"><Star size={11} fill="currentColor" strokeWidth={0} /></span>
              <b>{rating.toFixed(1)}</b>{product.reviewCount ? ` (${product.reviewCount})` : ""}
            </span>
          ) : <span />}
          {product.customizable && <span className="pill pill--muted">PERSONALISE</span>}
        </div>
      </div>
    </article>
  );
}
