import { SaleEntry } from '../types/sales';

export const SAMPLE_SALES_SEED: ReadonlyArray<Omit<SaleEntry, 'id'>> = [
  { product: 'Coffee Beans (1 lb)', price: 14.5, quantity: 6 },
  { product: 'Iced Latte', price: 5.25, quantity: 10 },
  { product: 'iced latte', price: 5.25, quantity: 5 },
  { product: 'Blueberry Muffin', price: 3.75, quantity: 12 },
  { product: 'Sourdough Loaf', price: 7.5, quantity: 8 },
  { product: '  Blueberry Muffin ', price: 3.75, quantity: 3 },
];

export function createSampleSales(): SaleEntry[] {
  return SAMPLE_SALES_SEED.map((item, index) => ({
    ...item,
    id: `sample-${index + 1}-${Date.now()}`,
  }));
}
