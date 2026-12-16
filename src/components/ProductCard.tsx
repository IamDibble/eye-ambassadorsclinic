import Image from "next/image";
import Link from "next/link";
import { formatNaira } from "@/lib/format";
import { CATEGORIES, type Product } from "@/lib/types";

export function productImage(p: Pick<Product, "images">) {
  return p.images[0] ?? "/logo.png";
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const category = CATEGORIES.find((c) => c.slug === product.category);
  const hasLenses = product.lens_options.length > 0;
  const onSale = product.compare_at_price != null && product.compare_at_price > product.price;
  const soldOut = product.stock <= 0;

  return (
    <Link href={`/products/${product.slug}`} className="product-card">
      <div className="product-thumb">
        <Image
          src={productImage(product)}
          alt={product.name}
          fill
          sizes="(max-width: 600px) 50vw, (max-width: 960px) 33vw, 25vw"
          priority={priority}
        />
        <div className="badges">
          {soldOut && <span className="badge badge-muted">Sold out</span>}
          {!soldOut && onSale && <span className="badge badge-gold">Sale</span>}
          {product.requires_prescription && <span className="badge badge-sky">Prescription</span>}
        </div>
      </div>
      <div className="product-info">
        <span className="product-cat">{category?.short}</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="price">
          {hasLenses && <small>From</small>}
          {formatNaira(product.price)}
          {onSale && <s>{formatNaira(product.compare_at_price!)}</s>}
        </p>
      </div>
    </Link>
  );
}
