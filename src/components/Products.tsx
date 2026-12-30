"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES, PRODUCTS } from "@/data/consumer";
import type { ProductDTO } from "@/lib/cms";
import { Icon, Label, Roll } from "./ui";

const FEATURED_IDS = [
  "ziya-advanced-whitening-toothpaste",
  "ziya-sensitive-care-toothpaste",
  "ziya-cooling-menthol-oral-spray",
  "syawo-body-wash-rich-moisturizing",
  "ziya-intensive-care-olive-oil",
  "syawo-body-mist-sensual",
  "ziya-original-petroleum-jelly",
  "ziya-enamel-repair-toothpaste",
];

const DEFAULT_PRODUCTS: ProductDTO[] = PRODUCTS.map((p) => ({
  ...p,
  image: `/products/${p.image}.webp`,
  isFeatured: FEATURED_IDS.includes(p.id),
}));

const DEFAULT_FEATURED = FEATURED_IDS.map((id) => DEFAULT_PRODUCTS.find((p) => p.id === id)!).filter(Boolean);

function resolveProductImg(img: string) {
  return img.startsWith("/") || img.startsWith("http") ? img : `/products/${img}.webp`;
}

function Drawer({ product, onClose }: { product: ProductDTO; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [onClose]);

  return (
    <div className="drawer-wrap" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`${product.name} details`} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="drawer-x" onClick={onClose} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
        <div className="drawer-art">
          <Image src={resolveProductImg(product.image)} width={321} height={273} alt={product.name} />
        </div>
        <Label>{product.category}</Label>
        <h3>{product.name}</h3>
        <dl className="specs-list">
          <div><dt>Brand</dt><dd>{product.brand}</dd></div>
          <div><dt>Category</dt><dd>{product.category}</dd></div>
          <div><dt>Variant</dt><dd>{product.variant}</dd></div>
          <div><dt>Pack size</dt><dd>{product.size}</dd></div>
          {product.details.length > 0 && (
            <div className="specs-details">
              <dt>Details</dt>
              <dd>
                <ul className="claims">
                  {product.details.map((c) => <li key={c}><i aria-hidden="true"><Icon id="i-check" size={12} /></i>{c}</li>)}
                </ul>
              </dd>
            </div>
          )}
        </dl>
      </aside>
    </div>
  );
}

function Card({ p, onOpen }: { p: ProductDTO; onOpen: (p: ProductDTO) => void }) {
  return (
    <button className="pc" onClick={() => onOpen(p)} aria-label={`${p.name}, view details`}>
      <span className="pc-img">
        <Image src={resolveProductImg(p.image)} width={321} height={273} alt="" sizes="321px" />
      </span>
      <span className="pc-body">
        <span className="pc-tag">{p.category}</span>
        <span className="pc-name">{p.name}</span>
      </span>
    </button>
  );
}

/** Landing page: left-aligned heading, a See all button, and a row of eight product cards that scrolls sideways. */
export function Products({ featured = DEFAULT_FEATURED }: { featured?: ProductDTO[] }) {
  const [open, setOpen] = useState<ProductDTO | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section className="block" id="products" aria-labelledby="products-h">
      <div className="wrap prod-wrap">
        <div className="pr-head">
          <div>
            <h2 className="h2" id="products-h" style={{ maxWidth: "14em" }}>Care for every day, <span className="soft">for the whole family</span></h2>
            <p className="lede">Know before you buy. Browse our products here, and pick them up at cosmetic and super shops near you.</p>
          </div>
          <Link className="btn btn-dark" href="/products"><Roll>See all</Roll><span className="arrow"><Icon id="i-arrow" /></span></Link>
        </div>

        <ul className="pscroll" aria-label="Featured products, scroll sideways for more" tabIndex={-1}>
          {featured.map((p) => (
            <li key={p.id}><Card p={p} onOpen={setOpen} /></li>
          ))}
        </ul>
      </div>
      {open && <Drawer product={open} onClose={close} />}
    </section>
  );
}

/** Products page: category tabs, three cards per row, click a card for details. No buying on the site. */
export function ProductCatalog({
  products = DEFAULT_PRODUCTS,
  categories = [...CATEGORIES],
}: {
  products?: ProductDTO[];
  categories?: string[];
}) {
  const tabs = ["All", ...categories];
  const [tab, setTab] = useState<string>("All");
  const [open, setOpen] = useState<ProductDTO | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const shown = products.filter((p) => tab === "All" || p.category === tab);

  // Open a category straight from a link such as /products?category=Oral%20Care.
  useEffect(() => {
    const c = new URLSearchParams(location.search).get("category");
    const hit = categories.find((x) => x === c);
    if (hit) setTab(hit);
  }, [categories]);

  return (
    <section className="catalog" aria-labelledby="catalog-h">
      <div className="wrap">
        <header className="catalog-head">
          <h1 className="h2" id="catalog-h">Our <span className="soft">products</span></h1>
          <p className="lede">Explore our growing portfolio of oral and personal care products through our brands, ZIYA and SYAWO.</p>
        </header>

        <div className="tabs" role="tablist" aria-label="Product categories">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <p className="sr" role="status" aria-live="polite">{shown.length} {shown.length === 1 ? "product" : "products"} shown</p>

        <div className="pgrid">
          {shown.map((p) => <Card key={p.id} p={p} onOpen={setOpen} />)}
        </div>
      </div>
      {open && <Drawer product={open} onClose={close} />}
    </section>
  );
}
