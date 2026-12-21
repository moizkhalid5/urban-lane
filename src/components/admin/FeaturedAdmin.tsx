"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addFeaturedPick, moveFeaturedPick, removeFeaturedPick, type FeaturedResult } from "@/app/actions/featured";
import { cn } from "@/lib/utils";

type Section = {
  slug: string;
  title: string;
  /** where it is on the homepage */
  where: string;
  /** what it shows when nothing is chosen */
  auto: string;
  max: number;
  /** the department whose products the search offers first (Featured rows), or null for any product */
  department: string | null;
};
type Pick = {
  id: string;
  department: string;
  productId: string;
  title: string;
  sku: string | null;
  slug: string;
  image: string | null;
  hidden: boolean;
  soldOut: boolean;
};
type ProductOption = {
  id: string;
  title: string;
  sku: string | null;
  gender: string | null;
  isOutlet: boolean;
  inStock: boolean;
  image: string | null;
};

/**
 * Admin → Homepage products: one card per homepage section (the Men's, Women's and Kids' Featured rows,
 * New arrivals, Outlet), each with its chosen products and a search to add more.
 */
export function FeaturedAdmin({ sections, picks, products }: { sections: Section[]; picks: Pick[]; products: ProductOption[] }) {
  return (
    <div className="space-y-6">
      {sections.map((s) => (
        <SectionCard key={s.slug} section={s} picks={picks.filter((p) => p.department === s.slug)} products={products} />
      ))}
    </div>
  );
}

function SectionCard({ section, picks, products }: { section: Section; picks: Pick[]; products: ProductOption[] }) {
  const max = section.max;
  const showing = picks.filter((p) => !p.hidden && !p.soldOut).length;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<FeaturedResult>) =>
    start(async () => {
      const res = await fn();
      setError(res.ok ? null : (res.message ?? "Something went wrong."));
      router.refresh();
    });

  return (
    <section id={`section-${section.slug}`} className={cn("card scroll-mt-6 space-y-4 p-5", pending && "opacity-70")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-medium">
            {section.title}{" "}
            <span className="text-sm font-normal text-ink-muted">
              ({picks.length} of {max})
            </span>
          </h2>
          <p className="text-xs text-ink-muted">On the homepage: {section.where}.</p>
        </div>
        <p className="text-sm text-ink-muted">
          {!picks.length
            ? `None chosen: showing ${section.auto} automatically (in stock only).`
            : showing
              ? `Showing ${showing === picks.length ? "the products below" : `only the ${showing} in-stock product${showing === 1 ? "" : "s"} below`}, in this order.`
              : `Everything chosen is sold out or hidden, so ${section.auto} show automatically.`}
        </p>
      </div>

      {picks.length > 0 && (
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {picks.map((p, i) => (
            <li key={p.id} className="flex gap-3 rounded border border-line p-2">
              <Thumb src={p.image} />
              <div className="min-w-0 flex-1 space-y-1">
                <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer" className="line-clamp-2 text-sm hover:underline">
                  {i + 1}. {p.title}
                </a>
                {p.sku && <p className="text-xs text-ink-muted">SKU {p.sku}</p>}
                {(p.hidden || p.soldOut) && (
                  <p className="text-xs text-sale">{p.hidden ? "Hidden on the shop" : "Sold out"}: skipped on the homepage</p>
                )}
                <div className="flex gap-3 pt-1 text-xs">
                  <button type="button" disabled={pending || i === 0} onClick={() => run(() => moveFeaturedPick(p.id, -1))} className="underline disabled:no-underline disabled:opacity-40">
                    ← Earlier
                  </button>
                  <button type="button" disabled={pending || i === picks.length - 1} onClick={() => run(() => moveFeaturedPick(p.id, 1))} className="underline disabled:no-underline disabled:opacity-40">
                    Later →
                  </button>
                  <button type="button" disabled={pending} onClick={() => run(() => removeFeaturedPick(p.id))} className="ml-auto text-sale underline">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {picks.length < max && (
        <AddProduct section={section} products={products} chosen={new Set(picks.map((p) => p.productId))} pending={pending} onAdd={(id) => run(() => addFeaturedPick(section.slug, id))} />
      )}
      {error && <p className="text-sm text-sale">{error}</p>}
    </section>
  );
}

function AddProduct({
  section,
  products,
  chosen,
  pending,
  onAdd,
}: {
  section: Section;
  products: ProductOption[];
  chosen: Set<string>;
  pending: boolean;
  onAdd: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const department = section.department;
  const [onlyDept, setOnlyDept] = useState(!!department);
  const [onlyOutlet, setOnlyOutlet] = useState(section.slug === "outlet");
  const [onlyInStock, setOnlyInStock] = useState(true);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => !chosen.has(p.id))
      .filter((p) => !onlyInStock || p.inStock)
      .filter((p) => !department || !onlyDept || p.gender?.toLowerCase() === department)
      .filter((p) => section.slug !== "outlet" || !onlyOutlet || p.isOutlet)
      .filter((p) => p.title.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q))
      .slice(0, 10);
  }, [products, chosen, onlyInStock, department, onlyDept, section.slug, onlyOutlet, query]);

  return (
    <div className="space-y-2 border-t border-line pt-4">
      <label className="label" htmlFor={`add-${section.slug}`}>
        Add a product
      </label>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <input
          id={`add-${section.slug}`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or SKU…"
          className="input max-w-md text-sm"
        />
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input type="checkbox" checked={onlyInStock} onChange={(e) => setOnlyInStock(e.target.checked)} />
          In stock only
        </label>
        {department && (
          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <input type="checkbox" checked={onlyDept} onChange={(e) => setOnlyDept(e.target.checked)} />
            Only {section.title.replace(/ row$/, "")} products
          </label>
        )}
        {section.slug === "outlet" && (
          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <input type="checkbox" checked={onlyOutlet} onChange={(e) => setOnlyOutlet(e.target.checked)} />
            Only products marked Outlet
          </label>
        )}
      </div>
      {query.trim() && results.length === 0 && <p className="text-sm text-ink-muted">No products found.</p>}
      {results.length > 0 && (
        <ul className="divide-y divide-line rounded border border-line">
          {results.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-2">
              <Thumb src={p.image} small />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{p.title}</p>
                <p className="text-xs text-ink-muted">
                  {p.sku && `SKU ${p.sku}`}
                  {!p.inStock && <span className="ml-2 text-sale">Sold out: won&apos;t show until restocked</span>}
                </p>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  onAdd(p.id);
                  setQuery("");
                }}
                className="btn-secondary px-4 py-1.5 text-xs"
              >
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Thumb({ src, small }: { src: string | null; small?: boolean }) {
  const size = small ? "h-12 w-10" : "h-20 w-16";
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
    <img src={src} alt="" className={cn(size, "shrink-0 rounded bg-line-soft object-cover")} />
  ) : (
    <div className={cn(size, "shrink-0 rounded bg-line-soft")} />
  );
}
