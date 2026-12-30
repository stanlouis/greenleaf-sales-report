import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateSalesReport, normalizeProductName } from './calculations.ts';
import { buildReportCsv, buildReportText } from './exportReport.ts';
import { createSampleSales } from './sampleData.ts';
import { validateSaleInput } from './validation.ts';

test('verifies exact math with the built-in sample data', () => {
  const sampleSales = createSampleSales();
  const report = calculateSalesReport(sampleSales);

  assert.ok(report, 'Expected a calculated report for sample data');
  assert.equal(report.totalEntries, 6);
  assert.equal(report.totalItemsSold, 44);
  assert.equal(report.totalRevenue, 282);
  assert.equal(report.averageSaleAmount, 47);

  // Best-selling product should be a tie between Blueberry Muffin and Iced Latte at 15 sold each
  assert.equal(report.bestSellingQuantity, 15);
  assert.deepEqual(
    report.bestSellingProducts.map((item) => item.productName),
    ['Blueberry Muffin', 'Iced Latte'],
  );

  // Combined breakdown should merge case and whitespace variants into 4 products
  assert.equal(report.productBreakdown.length, 4);
  const byName = new Map(report.productBreakdown.map((item) => [item.productName, item]));

  assert.deepEqual(
    { qty: byName.get('Iced Latte')?.totalQuantity, rev: byName.get('Iced Latte')?.totalRevenue },
    { qty: 15, rev: 78.75 },
  );
  assert.deepEqual(
    {
      qty: byName.get('Blueberry Muffin')?.totalQuantity,
      rev: byName.get('Blueberry Muffin')?.totalRevenue,
    },
    { qty: 15, rev: 56.25 },
  );
  assert.deepEqual(
    {
      qty: byName.get('Sourdough Loaf')?.totalQuantity,
      rev: byName.get('Sourdough Loaf')?.totalRevenue,
    },
    { qty: 8, rev: 60 },
  );
  assert.deepEqual(
    {
      qty: byName.get('Coffee Beans (1 lb)')?.totalQuantity,
      rev: byName.get('Coffee Beans (1 lb)')?.totalRevenue,
    },
    { qty: 6, rev: 87 },
  );

  // Breakdown sum must match total revenue and total quantity
  const breakdownRevSum = report.productBreakdown.reduce((sum, item) => sum + item.totalRevenue, 0);
  const breakdownQtySum = report.productBreakdown.reduce(
    (sum, item) => sum + item.totalQuantity,
    0,
  );
  assert.equal(breakdownRevSum, report.totalRevenue);
  assert.equal(breakdownQtySum, report.totalItemsSold);
});

test('combines product names ignoring capitalization and extra internal/edge spaces', () => {
  assert.equal(normalizeProductName('  Green   Tea  '), 'green tea');

  const report = calculateSalesReport([
    { id: '1', product: '  green   tea ', price: 3.5, quantity: 4 },
    { id: '2', product: 'Green Tea', price: 3.5, quantity: 6 },
    { id: '3', product: 'Croissant', price: 4.0, quantity: 5 },
  ]);

  assert.ok(report);
  assert.equal(report.totalRevenue, 55);
  assert.equal(report.averageSaleAmount, 18.33);
  assert.equal(report.bestSellingQuantity, 10);
  assert.deepEqual(
    report.bestSellingProducts.map((item) => item.productName),
    ['Green Tea'],
  );
});

test('returns null for an empty sales list and avoids floating-point drift', () => {
  assert.equal(calculateSalesReport([]), null);

  const report = calculateSalesReport([
    { id: '1', product: 'Sticker', price: 0.1, quantity: 1 },
    { id: '2', product: 'Sticker', price: 0.2, quantity: 1 },
  ]);
  assert.ok(report);
  assert.equal(report.totalRevenue, 0.3);
  assert.equal(report.averageSaleAmount, 0.15);
});

test('validates blank products, negative prices, and non-whole or zero quantities', () => {
  const blank = validateSaleInput({ product: '   ', price: '5.00', quantity: '2' });
  assert.equal(blank.isValid, false);
  assert.ok(blank.errors.product);

  const negativePrice = validateSaleInput({ product: 'Tea', price: '-2.50', quantity: '2' });
  assert.equal(negativePrice.isValid, false);
  assert.ok(negativePrice.errors.price);

  const zeroQty = validateSaleInput({ product: 'Tea', price: '2.50', quantity: '0' });
  assert.equal(zeroQty.isValid, false);
  assert.ok(zeroQty.errors.quantity);

  const decimalQty = validateSaleInput({ product: 'Tea', price: '2.50', quantity: '2.5' });
  assert.equal(decimalQty.isValid, false);
  assert.ok(decimalQty.errors.quantity);

  const freeItemValid = validateSaleInput({ product: 'Sample Cookie', price: '0', quantity: '3' });
  assert.equal(freeItemValid.isValid, true);
  assert.deepEqual(freeItemValid.value, { product: 'Sample Cookie', price: 0, quantity: 3 });
});

test('formats text and CSV exports accurately for sample data', () => {
  const report = calculateSalesReport(createSampleSales());
  assert.ok(report);

  const fixedDate = new Date(2026, 11, 30);
  const text = buildReportText(report, fixedDate);
  const csv = buildReportCsv(report, fixedDate);

  assert.match(text, /\$282\.00/);
  assert.match(text, /\$47\.00/);
  assert.match(text, /Blueberry Muffin, Iced Latte \(15 sold each\)/);
  assert.match(csv, /Total Revenue,282\.00/);
  assert.match(csv, /Average Sale Amount,47\.00/);
});
