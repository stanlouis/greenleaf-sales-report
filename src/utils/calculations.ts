import { ProductBreakdown, SaleEntry, SalesReport } from '../types/sales';

/**
 * Normalizes a product name for grouping: trims edges, collapses extra internal
 * spaces, and ignores capitalization.
 */
export function normalizeProductName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Cleans extra spaces from a display name while keeping its capitalization.
 */
export function cleanProductDisplayName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

function hasUppercaseLetter(value: string): boolean {
  return value !== value.toLowerCase();
}

export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateLineRevenue(price: number, quantity: number): number {
  const priceInCents = Math.round(price * 100);
  return (priceInCents * quantity) / 100;
}

/**
 * Calculates total revenue, average sale amount, best-selling product(s),
 * and per-product breakdown across a list of sales entries.
 * Returns null if there are no sales entries.
 */
export function calculateSalesReport(sales: SaleEntry[]): SalesReport | null {
  if (sales.length === 0) {
    return null;
  }

  let totalRevenueCents = 0;
  let totalItemsSold = 0;

  const grouped = new Map<
    string,
    {
      normalizedKey: string;
      productName: string;
      totalQuantity: number;
      totalRevenueCents: number;
      entryCount: number;
    }
  >();

  for (const sale of sales) {
    const key = normalizeProductName(sale.product);
    const cleanedName = cleanProductDisplayName(sale.product);
    const lineCents = Math.round(sale.price * 100) * sale.quantity;

    totalRevenueCents += lineCents;
    totalItemsSold += sale.quantity;

    const existing = grouped.get(key);
    if (existing) {
      existing.totalQuantity += sale.quantity;
      existing.totalRevenueCents += lineCents;
      existing.entryCount += 1;
      if (!hasUppercaseLetter(existing.productName) && hasUppercaseLetter(cleanedName)) {
        existing.productName = cleanedName;
      }
    } else {
      grouped.set(key, {
        normalizedKey: key,
        productName: cleanedName,
        totalQuantity: sale.quantity,
        totalRevenueCents: lineCents,
        entryCount: 1,
      });
    }
  }

  const productBreakdown: ProductBreakdown[] = Array.from(grouped.values())
    .map((item) => ({
      normalizedKey: item.normalizedKey,
      productName: item.productName,
      totalQuantity: item.totalQuantity,
      totalRevenue: item.totalRevenueCents / 100,
      entryCount: item.entryCount,
    }))
    .sort((a, b) => {
      if (b.totalQuantity !== a.totalQuantity) {
        return b.totalQuantity - a.totalQuantity;
      }
      if (b.totalRevenue !== a.totalRevenue) {
        return b.totalRevenue - a.totalRevenue;
      }
      return a.productName.localeCompare(b.productName, undefined, { sensitivity: 'base' });
    });

  const bestSellingQuantity = productBreakdown[0]?.totalQuantity ?? 0;
  const bestSellingProducts = productBreakdown
    .filter((item) => item.totalQuantity === bestSellingQuantity)
    .sort((a, b) => a.productName.localeCompare(b.productName, undefined, { sensitivity: 'base' }));

  const totalRevenue = totalRevenueCents / 100;
  const averageSaleAmount = roundToCents(totalRevenue / sales.length);

  return {
    totalRevenue,
    averageSaleAmount,
    totalEntries: sales.length,
    totalItemsSold,
    bestSellingProducts,
    bestSellingQuantity,
    productBreakdown,
  };
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('en-US');

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatWholeNumber(value: number): string {
  return integerFormatter.format(value);
}
