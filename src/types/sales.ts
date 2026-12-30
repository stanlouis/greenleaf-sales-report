export interface SaleEntry {
  id: string;
  product: string;
  price: number;
  quantity: number;
}

export interface ProductBreakdown {
  normalizedKey: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
  entryCount: number;
}

export interface SalesReport {
  totalRevenue: number;
  averageSaleAmount: number;
  totalEntries: number;
  totalItemsSold: number;
  bestSellingProducts: ProductBreakdown[];
  bestSellingQuantity: number;
  productBreakdown: ProductBreakdown[];
}

export interface SaleFormInput {
  product: string;
  price: string;
  quantity: string;
}

export interface SaleValidationErrors {
  product?: string;
  price?: string;
  quantity?: string;
}
