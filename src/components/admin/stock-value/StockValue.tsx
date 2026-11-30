"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { formatMoney, type DisplayCurrency } from "@/lib/money";
import type { StockValueRow } from "@/lib/stock-value";
import { cn } from "@/lib/utils";

/**
 * Admin → Stock value. Adds up what the stock is worth (pieces × price) by any grouping, at the shop price,
 * at a discount and at the wholesale price, with filters, a second-level breakdown, the products behind
 * every figure and a CSV download. Everything is worked out here from one row per product.
 */

type Dim = "department" | "category" | "subCategory" | "brand" | "collection" | "priceRange";
const DIMS: { key: Dim; label: string }[] = [
  { key: "department", label: "Department" },
  { key: "category", label: "Category" },
  { key: "subCategory", label: "Sub-category" },
  { key: "brand", label: "Brand" },
  { key: "collection", label: "Collection (e.g. Winter)" },
  { key: "priceRange", label: "Price range" },
];
const dimLabel = (d: Dim | "") => DIMS.find((x) => x.key === d)?.label ?? "";

/** price ranges of one piece, in rupees: [from, label] */
const RANGES: [number, string][] = [
  [0, "Under Rs 1,000"],
  [1000, "Rs 1,000 – 2,499"],
  [2500, "Rs 2,500 – 4,999"],
  [5000, "Rs 5,000 – 9,999"],
  [10000, "Rs 10,000 – 19,999"],
  [20000, "Rs 20,000 and over"],
];
const rangeIndex = (minor: number) => {
  let i = 0;
  RANGES.forEach(([from], j) => {
    if (minor / 100 >= from) i = j;
  });
  return i;
};

const PRESETS: { label: string; group: Dim; then: Dim | ""; collection?: string }[] = [
  { label: "Departments → categories", group: "department", then: "category" },
  { label: "Brands → departments", group: "brand", then: "department" },
  { label: "Categories → brands", group: "category", then: "brand" },
  { label: "Winter stock by brand", group: "brand", then: "category", collection: "Winter Collection" },
  { label: "Price ranges", group: "priceRange", then: "department" },
];

const STATUS = { ACTIVE: "On website", DRAFT: "Draft", ARCHIVED: "Hidden" } as const;

type Base = "today" | "full";
type SortKey = "name" | "styles" | "pieces" | "value";

/** `minor` with `pct` off, rounded to whole rupees. */
const off = (minor: number, pct: number) => Math.round((minor * (100 - pct)) / 100 / 100) * 100;

/** "1.60 crore", "4.25 lakh" or "" (how amounts are said in Pakistan). */
function inWords(minor: number) {
  const rs = minor / 100;
  if (rs >= 1e7) return `${(rs / 1e7).toFixed(2)} crore`;
  if (rs >= 1e5) return `${(rs / 1e5).toFixed(2)} lakh`;
  return "";
}

type Totals = { styles: number; pieces: number; value: number; discounted: number; wholesale: number };
type Group = Totals & { key: string; name: string; order: number; rows: StockValueRow[]; subgroups?: Group[] };

export function StockValue({
  rows,
  currency,
  defaultDiscount,
  defaultWholesale,
}: {
  rows: StockValueRow[];
  currency: DisplayCurrency;
  defaultDiscount: number;
  defaultWholesale: number;
}) {
  const money = (minor: number) => formatMoney(minor, currency);

  const [base, setBase] = useState<Base>("today");
  const [discount, setDiscount] = useState(defaultDiscount);
  const [wholesale, setWholesale] = useState(defaultWholesale);
  const [includeHidden, setIncludeHidden] = useState(false);
  const [department, setDepartment] = useState("");
  const [brand, setBrand] = useState("");
  const [collection, setCollection] = useState("");
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<Dim>("department");
  const [then, setThen] = useState<Dim | "">("category");
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "value", desc: true });
  const [open, setOpen] = useState<Set<string>>(new Set());

  const inStock = useMemo(() => rows.filter((r) => r.pieces > 0), [rows]);
  const hiddenCount = inStock.filter((r) => r.status !== "ACTIVE").length;
  const outOfStock = rows.filter((r) => r.pieces <= 0 && (includeHidden || r.status === "ACTIVE")).length;

  const options = useMemo(() => {
    const uniq = (f: (r: StockValueRow) => string) => [...new Set(inStock.map(f))].sort((a, b) => a.localeCompare(b));
    return { departments: uniq((r) => r.department), brands: uniq((r) => r.brand), collections: uniq((r) => r.collection) };
  }, [inStock]);

  const value = (r: StockValueRow) => (base === "full" ? r.fullValueMinor : r.valueMinor);
  const unit = (r: StockValueRow) => (base === "full" ? r.fullPriceMinor : r.priceMinor);
  const keyOf = (r: StockValueRow, d: Dim): [string, number] =>
    d === "priceRange" ? [RANGES[rangeIndex(unit(r))][1], rangeIndex(unit(r))] : [r[d], 0];

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return inStock.filter(
      (r) =>
        (includeHidden || r.status === "ACTIVE") &&
        (!department || r.department === department) &&
        (!brand || r.brand === brand) &&
        (!collection || r.collection === collection) &&
        (!needle || `${r.title} ${r.sku ?? ""} ${r.brand}`.toLowerCase().includes(needle)),
    );
  }, [inStock, includeHidden, department, brand, collection, q]);

  const totalsOf = (list: StockValueRow[]): Totals => {
    const t = { styles: list.length, pieces: 0, value: 0, discounted: 0, wholesale: 0 };
    for (const r of list) {
      const v = value(r);
      t.pieces += r.pieces;
      t.value += v;
      t.discounted += off(v, discount);
      t.wholesale += off(v, wholesale);
    }
    return t;
  };

  const sorter = (a: Group, b: Group) => {
    const dir = sort.desc ? -1 : 1;
    if (sort.key === "name") return dir * (a.order - b.order || a.name.localeCompare(b.name));
    return dir * (a[sort.key] - b[sort.key]) || a.name.localeCompare(b.name);
  };

  const groupRows = (list: StockValueRow[], d: Dim, prefix: string): Group[] => {
    const map = new Map<string, { order: number; rows: StockValueRow[] }>();
    for (const r of list) {
      const [name, order] = keyOf(r, d);
      const g = map.get(name) ?? { order, rows: [] };
      g.rows.push(r);
      map.set(name, g);
    }
    return [...map.entries()].map(([name, g]) => ({ key: `${prefix}${name}`, name, order: g.order, rows: g.rows, ...totalsOf(g.rows) })).sort(sorter);
  };

  const total = totalsOf(filtered);
  const groups = groupRows(filtered, group, "");
  if (then && then !== group) for (const g of groups) g.subgroups = groupRows(g.rows, then, `${g.key}\u0000`);

  const toggle = (key: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });

  const sortBy = (key: SortKey) => setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: key !== "name" }));

  const pct = (n: number, set: (v: number) => void) => {
    const v = Math.round(Number(n));
    set(Number.isFinite(v) ? Math.min(95, Math.max(0, v)) : 0);
  };

  function downloadCsv() {
    const head = ["Product", "SKU", "Brand", "Department", "Category", "Sub-category", "Collection", "Status", "Pieces", "Price each (Rs)", "Retail value (Rs)", `${discount}% off (Rs)`, `Wholesale ${wholesale}% off (Rs)`];
    const cell = (v: string | number) => (typeof v === "number" ? String(v) : `"${v.replace(/"/g, '""')}"`);
    const lines = filtered
      .slice()
      .sort((a, b) => a.department.localeCompare(b.department) || a.brand.localeCompare(b.brand) || a.title.localeCompare(b.title))
      .map((r) => {
        const v = value(r);
        return [r.title, r.sku ?? "", r.brand, r.department, r.category, r.subCategory, r.collection, STATUS[r.status], r.pieces, unit(r) / 100, v / 100, off(v, discount) / 100, off(v, wholesale) / 100]
          .map(cell)
          .join(",");
      });
    lines.push(["Total", "", "", "", "", "", "", "", total.pieces, "", total.value / 100, total.discounted / 100, total.wholesale / 100].map(cell).join(","));
    const blob = new Blob([`﻿${[head.map(cell).join(","), ...lines].join("\r\n")}`], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `urban-lane-stock-value-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const filtersOn = !!(department || brand || collection || q.trim());
  const share = (v: number) => (total.value ? (v / total.value) * 100 : 0);

  const Th = ({ k, children, className }: { k: SortKey; children: React.ReactNode; className?: string }) => (
    <th className={cn("p-3 font-medium", className)} aria-sort={sort.key === k ? (sort.desc ? "descending" : "ascending") : undefined}>
      <button type="button" onClick={() => sortBy(k)} className="inline-flex items-center gap-1 uppercase tracking-wide hover:text-ink">
        {children}
        <span aria-hidden className={cn("text-[10px]", sort.key === k ? "opacity-100" : "opacity-0")}>
          {sort.desc ? "▼" : "▲"}
        </span>
      </button>
    </th>
  );

  const figures = (t: Totals) => (
    <>
      <td className="p-3 text-right tabular-nums">{t.styles.toLocaleString("en-US")}</td>
      <td className="p-3 text-right tabular-nums">{t.pieces.toLocaleString("en-US")}</td>
      <td className="whitespace-nowrap p-3 text-right font-medium tabular-nums">{money(t.value)}</td>
      <td className="whitespace-nowrap p-3 text-right tabular-nums">{money(t.discounted)}</td>
      <td className="whitespace-nowrap p-3 text-right tabular-nums">{money(t.wholesale)}</td>
      <td className="w-36 p-3">
        <div className="flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-line-soft">
            <div className="h-1.5 rounded-full bg-ink" style={{ width: `${Math.max(share(t.value), t.value ? 1 : 0)}%` }} />
          </div>
          <span className="w-10 text-right text-xs tabular-nums text-ink-muted">{share(t.value).toFixed(share(t.value) < 10 ? 1 : 0)}%</span>
        </div>
      </td>
    </>
  );

  const productRows = (list: StockValueRow[], depth: number) =>
    list
      .slice()
      .sort((a, b) => value(b) - value(a) || a.title.localeCompare(b.title))
      .map((r) => {
        const v = value(r);
        return (
          <tr key={`p-${r.id}`} className="border-b border-line-soft bg-line-soft/30 text-ink-soft">
            <td className="p-3" style={{ paddingLeft: `${0.75 + depth * 1.5}rem` }}>
              <Link href={`/admin/products/${r.id}`} className="text-ink hover:underline">
                {r.title}
              </Link>
              <span className="block text-xs text-ink-muted">
                {[r.brand, r.sku, `${money(unit(r))} each`].filter(Boolean).join(" · ")}
                {r.status !== "ACTIVE" && <span className="ml-1 rounded bg-line px-1.5 py-0.5 text-[10px] uppercase">{STATUS[r.status]}</span>}
              </span>
            </td>
            <td className="p-3 text-right tabular-nums">1</td>
            <td className="p-3 text-right tabular-nums">{r.pieces.toLocaleString("en-US")}</td>
            <td className="whitespace-nowrap p-3 text-right tabular-nums">{money(v)}</td>
            <td className="whitespace-nowrap p-3 text-right tabular-nums">{money(off(v, discount))}</td>
            <td className="whitespace-nowrap p-3 text-right tabular-nums">{money(off(v, wholesale))}</td>
            <td className="p-3" />
          </tr>
        );
      });

  const groupRow = (g: Group, depth: number): React.ReactNode => {
    const isOpen = open.has(g.key);
    return (
      <Fragment key={g.key}>
        <tr className={cn("border-b border-line-soft", depth === 0 ? "bg-white" : "bg-line-soft/20")}>
          <td className="p-3" style={{ paddingLeft: `${0.75 + depth * 1.5}rem` }}>
            <button type="button" onClick={() => toggle(g.key)} aria-expanded={isOpen} className="flex items-start gap-2 text-left hover:underline">
              <span aria-hidden className={cn("mt-0.5 inline-block w-3 text-xs text-ink-muted transition-transform", isOpen && "rotate-90")}>
                ▶
              </span>
              <span className={depth === 0 ? "font-medium" : ""}>{g.name}</span>
            </button>
          </td>
          {figures(g)}
        </tr>
        {isOpen && (g.subgroups ? g.subgroups.map((s) => groupRow(s, depth + 1)) : productRows(g.rows, depth + 1))}
      </Fragment>
    );
  };

  const tiles = [
    { label: "Pieces in stock", value: total.pieces.toLocaleString("en-US"), note: `${total.styles.toLocaleString("en-US")} products` },
    { label: base === "full" ? "Retail value (full price)" : "Retail value (shop price)", value: money(total.value), note: inWords(total.value) },
    { label: `At ${discount}% off`, value: money(total.discounted), note: inWords(total.discounted) },
    { label: `Wholesale (${wholesale}% off)`, value: money(total.wholesale), note: inWords(total.wholesale) },
  ];

  return (
    <div className="space-y-6">
      {/* Prices */}
      <section className="card grid gap-5 p-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1.35fr)_1fr_1fr_1fr]">
        <fieldset>
          <legend className="text-sm font-medium">Retail price</legend>
          <div className="mt-2 inline-flex rounded border border-line p-0.5 text-sm">
            {(
              [
                ["today", "Shop price today"],
                ["full", "Before sale discounts"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setBase(k)}
                aria-pressed={base === k}
                className={cn("whitespace-nowrap rounded px-3 py-1.5", base === k ? "bg-ink text-white" : "text-ink-soft hover:bg-line-soft")}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm">
          <span className="font-medium">Discount</span>
          <span className="mt-2 flex items-center gap-2">
            <input type="number" min={0} max={95} value={discount} onChange={(e) => pct(Number(e.target.value), setDiscount)} className="input w-24" />
            <span className="text-ink-muted">% off the retail price</span>
          </span>
        </label>
        <label className="block text-sm">
          <span className="font-medium">Wholesale</span>
          <span className="mt-2 flex items-center gap-2">
            <input type="number" min={0} max={95} value={wholesale} onChange={(e) => pct(Number(e.target.value), setWholesale)} className="input w-24" />
            <span className="text-ink-muted">% off the retail price</span>
          </span>
        </label>
        <label className="flex items-start gap-2 self-center text-sm">
          <input type="checkbox" checked={includeHidden} onChange={(e) => setIncludeHidden(e.target.checked)} className="mt-0.5" />
          <span>
            Include products not on the website
            <span className="block text-xs text-ink-muted">
              Drafts and hidden products: {hiddenCount} with stock
            </span>
          </span>
        </label>
      </section>

      {/* Totals */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="card p-4">
            <p className="text-sm text-ink-muted">{t.label}</p>
            <p className="mt-1 text-lg font-medium tabular-nums sm:text-xl md:text-2xl">{t.value}</p>
            <p className="mt-0.5 h-4 text-xs text-ink-muted">{t.note}</p>
          </div>
        ))}
      </section>

      {/* Views and filters */}
      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = group === p.group && then === p.then && collection === (p.collection ?? "") && !department && !brand && !q.trim();
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setGroup(p.group);
                  setThen(p.then);
                  setCollection(p.collection ?? "");
                  setDepartment("");
                  setBrand("");
                  setQ("");
                  setOpen(new Set());
                }}
                aria-pressed={active}
                className={cn("rounded-full border px-3.5 py-1.5 text-sm", active ? "border-ink bg-ink text-white" : "border-line hover:border-ink")}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="card flex flex-wrap items-end gap-3 p-4 text-sm">
          <label className="block">
            <span className="text-xs text-ink-muted">Group by</span>
            <select value={group} onChange={(e) => (setGroup(e.target.value as Dim), setOpen(new Set()))} className="input mt-1 block w-48">
              {DIMS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-ink-muted">Then by</span>
            <select value={then} onChange={(e) => (setThen(e.target.value as Dim | ""), setOpen(new Set()))} className="input mt-1 block w-48">
              <option value="">Products</option>
              {DIMS.filter((d) => d.key !== group).map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <span className="mx-1 hidden h-9 w-px bg-line md:block" aria-hidden />
          <label className="block">
            <span className="text-xs text-ink-muted">Department</span>
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input mt-1 block w-36">
              <option value="">All</option>
              {options.departments.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-ink-muted">Brand</span>
            <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input mt-1 block w-44">
              <option value="">All</option>
              {options.brands.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-ink-muted">Collection</span>
            <select value={collection} onChange={(e) => setCollection(e.target.value)} className="input mt-1 block w-44">
              <option value="">All</option>
              {options.collections.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-ink-muted">Search</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Product, SKU or brand" className="input mt-1 block w-52" />
          </label>
          {filtersOn && (
            <button
              type="button"
              onClick={() => (setDepartment(""), setBrand(""), setCollection(""), setQ(""))}
              className="pb-2 text-ink-muted underline hover:text-ink"
            >
              Clear filters
            </button>
          )}
          <button type="button" onClick={downloadCsv} className="btn-secondary ml-auto" disabled={!filtered.length}>
            Download as spreadsheet (CSV)
          </button>
        </div>
      </section>

      {/* The table */}
      <section className="card overflow-x-auto">
        <table className="w-full min-w-[56rem] text-sm">
          <caption className="sr-only">
            Stock value by {dimLabel(group)}
            {then ? ` then ${dimLabel(then)}` : ""}
          </caption>
          <thead className="border-b border-line text-left text-xs text-ink-muted">
            <tr>
              <Th k="name">{dimLabel(group)}</Th>
              <Th k="styles" className="text-right">
                Products
              </Th>
              <Th k="pieces" className="text-right">
                Pieces
              </Th>
              <Th k="value" className="text-right">
                Retail value
              </Th>
              <th className="p-3 text-right font-medium uppercase tracking-wide">{discount}% off</th>
              <th className="p-3 text-right font-medium uppercase tracking-wide">Wholesale {wholesale}%</th>
              <th className="p-3 font-medium uppercase tracking-wide">Share</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => groupRow(g, 0))}
            {groups.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-ink-muted">
                  No stock matches these filters.
                </td>
              </tr>
            )}
          </tbody>
          {groups.length > 0 && (
            <tfoot className="border-t-2 border-ink">
              <tr className="font-medium">
                <td className="p-3">Total{filtersOn ? " (filtered)" : ""}</td>
                {figures(total)}
              </tr>
            </tfoot>
          )}
        </table>
      </section>

      <p className="text-xs leading-relaxed text-ink-muted">
        Value = pieces in stock × price. &ldquo;Shop price today&rdquo; is what a shopper pays now; &ldquo;Before sale discounts&rdquo; uses the
        crossed-out price where a product is on sale. Discounts are taken off that retail value and rounded to whole rupees. Each product
        counts once, in its most specific category, so every grouping adds up to the same total. Out-of-stock products add nothing
        {outOfStock ? ` (${outOfStock} not counted)` : ""}. Click a row to open it, and a column heading to sort.
      </p>
    </div>
  );
}
