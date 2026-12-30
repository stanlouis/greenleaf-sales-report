import { ReactNode } from 'react';
import { FileBarChart2, RefreshCw } from 'lucide-react';
import { SalesReport } from '../types/sales';
import { formatCurrency, formatWholeNumber } from '../utils/calculations';

interface SalesReportViewProps {
  report: SalesReport | null;
  salesCount: number;
  hasAttemptedReport: boolean;
  isOutdated: boolean;
  generatedAt: Date | null;
  onGenerateReport: () => void;
  exportActions?: ReactNode;
}

export function SalesReportView({
  report,
  salesCount,
  hasAttemptedReport,
  isOutdated,
  generatedAt,
  onGenerateReport,
  exportActions,
}: SalesReportViewProps) {
  if (salesCount === 0) {
    return (
      <section
        id="sales-report"
        aria-labelledby="report-heading"
        className="rounded-xl border border-[#D8E4DC] bg-white p-5 sm:p-7"
      >
        <h2 id="report-heading" className="text-xl font-bold text-[#112219] sm:text-2xl">
          2. Your Sales Report
        </h2>
        <div className="mt-5 rounded-lg border border-dashed border-[#C7D7CC] bg-[#F8FBF9] px-5 py-11 text-center">
          <FileBarChart2 className="mx-auto h-8 w-8 text-[#4D7C64]" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-[#112219]">
            {hasAttemptedReport
              ? 'No sales have been added yet'
              : 'Your business summary will appear here'}
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#455B4F]">
            Add at least one sale above (or load sample data to try it out), then click Create Sales
            Report to see your total revenue, best-selling product, and product breakdown.
          </p>
        </div>
      </section>
    );
  }

  if (!report) {
    return (
      <section
        id="sales-report"
        aria-labelledby="report-heading"
        className="rounded-xl border border-[#D8E4DC] bg-white p-5 sm:p-7"
      >
        <h2 id="report-heading" className="text-xl font-bold text-[#112219] sm:text-2xl">
          2. Your Sales Report
        </h2>
        <div className="mt-5 rounded-lg border border-[#DCE8E0] bg-[#F4F9F5] px-5 py-9 text-center">
          <p className="text-base font-semibold text-[#112219]">
            {formatWholeNumber(salesCount)} {salesCount === 1 ? 'sale is' : 'sales are'} ready to
            summarize.
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#455B4F]">
            Click the button below to see your total revenue, best-selling product, average sale,
            and product breakdown.
          </p>
          <button
            type="button"
            onClick={onGenerateReport}
            className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#146C43] px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-[#0F5434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
          >
            Create Sales Report
          </button>
        </div>
      </section>
    );
  }

  const isTie = report.bestSellingProducts.length > 1;
  const bestSellerNames = report.bestSellingProducts.map((item) => item.productName);

  return (
    <section
      id="sales-report"
      aria-labelledby="report-heading"
      className="print-report rounded-xl border border-[#D8E4DC] bg-white p-5 sm:p-7"
    >
      <div className="flex flex-col gap-4 border-b border-[#E5EFE8] pb-5 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 id="report-heading" className="text-xl font-bold text-[#112219] sm:text-2xl">
            Sales Report Summary
          </h2>
          <p className="mt-1 text-sm text-[#455B4F]">
            <span>
              {formatWholeNumber(report.totalEntries)}{' '}
              {report.totalEntries === 1 ? 'sale entry' : 'sales entries'}
            </span>
            <span aria-hidden="true"> · </span>
            <span>
              {formatWholeNumber(report.productBreakdown.length)}{' '}
              {report.productBreakdown.length === 1 ? 'product' : 'products'}
            </span>
            {generatedAt && (
              <>
                <span aria-hidden="true"> · </span>
                <span>
                  Created{' '}
                  {generatedAt.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </>
            )}
          </p>
        </div>

        {exportActions && (
          <div className="no-print flex flex-wrap items-center gap-2.5">{exportActions}</div>
        )}
      </div>

      {isOutdated && (
        <div
          role="status"
          className="no-print mt-5 flex flex-col gap-3 rounded-lg border border-[#E7D39B] bg-[#FFFBEB] px-4 py-3.5 text-sm text-[#6B4E00] sm:flex-row sm:items-center sm:justify-between"
        >
          <span>Your sales list changed since this report was created.</span>
          <button
            type="button"
            onClick={onGenerateReport}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#146C43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F5434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            Update Report
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 border-b border-[#E5EFE8] pb-7 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#E5EFE8]">
        <div className="md:pr-6">
          <p className="text-sm font-medium text-[#455B4F]">Total Revenue</p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#146C43] sm:text-4xl">
            {formatCurrency(report.totalRevenue)}
          </p>
          <p className="mt-2 text-xs text-[#5E7467]">
            {formatWholeNumber(report.totalItemsSold)}{' '}
            {report.totalItemsSold === 1 ? 'item' : 'items'} sold across{' '}
            {formatWholeNumber(report.totalEntries)}{' '}
            {report.totalEntries === 1 ? 'sale' : 'sales'}
          </p>
        </div>

        <div className="border-t border-[#E5EFE8] pt-5 md:border-t-0 md:px-6 md:pt-0">
          <p className="text-sm font-medium text-[#455B4F]">
            {isTie ? 'Best-Selling Products (Tie)' : 'Best-Selling Product'}
          </p>
          <div className="mt-2">
            {isTie ? (
              <ul className="space-y-1">
                {bestSellerNames.map((name) => (
                  <li key={name} className="text-xl font-bold leading-snug text-[#112219]">
                    {name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-2xl font-bold leading-snug text-[#112219]">
                {bestSellerNames[0]}
              </p>
            )}
          </div>
          <p className="mt-2 text-xs text-[#5E7467]">
            {formatWholeNumber(report.bestSellingQuantity)} sold{isTie ? ' each' : ' total'}
          </p>
        </div>

        <div className="border-t border-[#E5EFE8] pt-5 md:border-t-0 md:pl-6 md:pt-0">
          <p className="text-sm font-medium text-[#455B4F]">Average Sale Amount</p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#112219] sm:text-4xl">
            {formatCurrency(report.averageSaleAmount)}
          </p>
          <p className="mt-2 text-xs text-[#5E7467]">
            Total revenue divided by {formatWholeNumber(report.totalEntries)}{' '}
            {report.totalEntries === 1 ? 'sale entry' : 'sales entries'}
          </p>
        </div>
      </div>

      <div className="mt-7">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 className="text-lg font-bold text-[#112219]">Breakdown by Product</h3>
          <p className="text-xs text-[#5E7467]">
            Same product names are combined automatically, ignoring capital letters and extra spaces.
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-y border-[#DCE8E0] bg-[#F3F8F5] text-sm font-semibold text-[#2E4438]">
                <th scope="col" className="py-3 pl-3 pr-3 sm:pl-4 sm:pr-4">
                  Product
                </th>
                <th scope="col" className="px-3 py-3 text-right sm:px-4">
                  Quantity Sold
                </th>
                <th scope="col" className="py-3 pl-3 pr-3 text-right sm:pl-4 sm:pr-4">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EFE8]">
              {report.productBreakdown.map((item) => {
                const isBestSeller = item.totalQuantity === report.bestSellingQuantity;
                return (
                  <tr key={item.normalizedKey} className="hover:bg-[#FAFDFB]">
                    <td className="py-3.5 pl-3 pr-3 text-[#112219] sm:pl-4 sm:pr-4">
                      <span className="text-[15px] font-medium">{item.productName}</span>
                      {isBestSeller && (
                        <span className="ml-2 text-xs font-semibold text-[#146C43]">
                          · Best seller
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-sm tabular-nums text-[#112219] sm:px-4">
                      {formatWholeNumber(item.totalQuantity)}
                    </td>
                    <td className="py-3.5 pl-3 pr-3 text-right font-mono text-sm font-medium tabular-nums text-[#112219] sm:pl-4 sm:pr-4">
                      {formatCurrency(item.totalRevenue)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#C7D7CC] bg-[#EDF6F0] font-semibold text-[#112219]">
                <td className="py-3.5 pl-3 pr-3 sm:pl-4 sm:pr-4">Total</td>
                <td className="px-3 py-3.5 text-right font-mono text-sm tabular-nums sm:px-4">
                  {formatWholeNumber(report.totalItemsSold)}
                </td>
                <td className="py-3.5 pl-3 pr-3 text-right font-mono text-sm tabular-nums text-[#146C43] sm:pl-4 sm:pr-4">
                  {formatCurrency(report.totalRevenue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
