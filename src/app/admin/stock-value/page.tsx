import { requireAdmin } from "@/lib/auth/guards";
import { getBaseCurrency } from "@/lib/settings";
import { getStockValueRows } from "@/lib/stock-value";
import { WHOLESALE_OFFER } from "@/lib/wholesale/offer";
import { StockValue } from "@/components/admin/stock-value/StockValue";

export const dynamic = "force-dynamic";
export const metadata = { title: "Stock value" };

/** Admin → Stock value: what the stock is worth by department, category, brand, collection and price range. */
export default async function StockValuePage() {
  await requireAdmin();
  const [rows, currency] = await Promise.all([getStockValueRows(), getBaseCurrency()]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium">Stock value</h1>
        <p className="mt-1 max-w-3xl text-sm text-ink-muted">
          What the stock we hold is worth at retail price, at a discount and at the wholesale price, by department, category, brand,
          collection or price range. Change the percentages and the figures update straight away.
        </p>
      </div>
      <StockValue rows={rows} currency={currency} defaultDiscount={WHOLESALE_OFFER.basePct} defaultWholesale={WHOLESALE_OFFER.bulkPct} />
    </div>
  );
}
