import { SalesReport } from '../types/sales';
import { formatCurrency, formatWholeNumber } from './calculations';

function formatReportDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatFileDateStamp(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function escapeCsvCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildReportText(report: SalesReport, generatedAt: Date): string {
  const isTie = report.bestSellingProducts.length > 1;
  const bestSellerLabel = isTie ? 'Best-Selling Products (Tie)' : 'Best-Selling Product';
  const bestSellerSummary = `${report.bestSellingProducts
    .map((item) => item.productName)
    .join(', ')} (${formatWholeNumber(report.bestSellingQuantity)} sold${isTie ? ' each' : ''})`;

  const lines: string[] = [
    'GREENLEAF SALES REPORT',
    `Date: ${formatReportDate(generatedAt)}`,
    '==================================================',
    '',
    'SUMMARY',
    `Total Revenue:        ${formatCurrency(report.totalRevenue)}`,
    `${bestSellerLabel}: ${bestSellerSummary}`,
    `Average Sale Amount:  ${formatCurrency(report.averageSaleAmount)}`,
    `Sales Entries:        ${formatWholeNumber(report.totalEntries)}`,
    `Total Items Sold:     ${formatWholeNumber(report.totalItemsSold)}`,
    '',
    'BREAKDOWN BY PRODUCT',
    '--------------------------------------------------',
  ];

  for (const item of report.productBreakdown) {
    const qtyLabel = `${formatWholeNumber(item.totalQuantity)} sold`;
    lines.push(
      `${item.productName} | ${qtyLabel} | ${formatCurrency(item.totalRevenue)}`,
    );
  }

  lines.push('--------------------------------------------------');
  lines.push(
    `Total | ${formatWholeNumber(report.totalItemsSold)} sold | ${formatCurrency(
      report.totalRevenue,
    )}`,
  );

  return lines.join('\n');
}

export function buildReportCsv(report: SalesReport, generatedAt: Date): string {
  const isTie = report.bestSellingProducts.length > 1;
  const bestSellerNames = report.bestSellingProducts.map((item) => item.productName).join(' & ');

  const rows: string[][] = [
    ['Greenleaf Sales Report', formatReportDate(generatedAt)],
    [],
    ['Summary Metric', 'Value'],
    ['Total Revenue', report.totalRevenue.toFixed(2)],
    [
      isTie ? 'Best-Selling Products (Tie)' : 'Best-Selling Product',
      `${bestSellerNames} (${report.bestSellingQuantity} sold${isTie ? ' each' : ''})`,
    ],
    ['Average Sale Amount', report.averageSaleAmount.toFixed(2)],
    ['Sales Entries', String(report.totalEntries)],
    ['Total Items Sold', String(report.totalItemsSold)],
    [],
    ['Product', 'Quantity Sold', 'Revenue ($)'],
    ...report.productBreakdown.map((item) => [
      item.productName,
      String(item.totalQuantity),
      item.totalRevenue.toFixed(2),
    ]),
    ['Total', String(report.totalItemsSold), report.totalRevenue.toFixed(2)],
  ];

  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

function triggerBrowserDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadReportText(report: SalesReport, generatedAt: Date): void {
  const stamp = formatFileDateStamp(generatedAt);
  const text = buildReportText(report, generatedAt);
  triggerBrowserDownload(text, `sales-report-${stamp}.txt`, 'text/plain;charset=utf-8');
}

export function downloadReportCsv(report: SalesReport, generatedAt: Date): void {
  const stamp = formatFileDateStamp(generatedAt);
  const csv = buildReportCsv(report, generatedAt);
  triggerBrowserDownload(csv, `sales-report-${stamp}.csv`, 'text/csv;charset=utf-8');
}
