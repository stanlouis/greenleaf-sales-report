/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Download, FileBarChart2, FileSpreadsheet, ListPlus, Printer } from 'lucide-react';
import { ConfirmClearModal } from './components/ConfirmClearModal';
import { SalesReportView } from './components/SalesReportView';
import { SalesTable } from './components/SalesTable';
import { UsageGuide } from './components/UsageGuide';
import { SaleEntry, SalesReport } from './types/sales';
import { calculateSalesReport } from './utils/calculations';
import { downloadReportCsv, downloadReportText } from './utils/exportReport';
import { createSampleSales } from './utils/sampleData';

const STORAGE_KEY = 'greenleaf_sales_entries_v1';

function createSaleId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sale-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadSavedSales(): SaleEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SaleEntry =>
        item &&
        typeof item.id === 'string' &&
        typeof item.product === 'string' &&
        typeof item.price === 'number' &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        typeof item.quantity === 'number' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [sales, setSales] = useState<SaleEntry[]>(() => loadSavedSales());
  const [report, setReport] = useState<SalesReport | null>(null);
  const [hasAttemptedReport, setHasAttemptedReport] = useState(false);
  const [isReportOutdated, setIsReportOutdated] = useState(false);
  const [generatedAt, setGeneratedAt] = useState<Date | null>(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sales));
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, [sales]);

  const markReportOutdatedIfPresent = () => {
    if (report) {
      setIsReportOutdated(true);
    }
  };

  const handleAddSale = (entry: Omit<SaleEntry, 'id'>) => {
    setSales((prev) => [...prev, { ...entry, id: createSaleId() }]);
    markReportOutdatedIfPresent();
  };

  const handleUpdateSale = (id: string, updated: Omit<SaleEntry, 'id'>) => {
    setSales((prev) => prev.map((sale) => (sale.id === id ? { ...updated, id } : sale)));
    markReportOutdatedIfPresent();
  };

  const handleDeleteSale = (id: string) => {
    setSales((prev) => {
      const next = prev.filter((sale) => sale.id !== id);
      if (next.length === 0) {
        setReport(null);
        setIsReportOutdated(false);
        setGeneratedAt(null);
      } else if (report) {
        setIsReportOutdated(true);
      }
      return next;
    });
  };

  const handleLoadSampleData = () => {
    const sampleSales = createSampleSales();
    setSales(sampleSales);
    setReport(null);
    setIsReportOutdated(false);
    setGeneratedAt(null);
    setHasAttemptedReport(false);
  };

  const handleConfirmClearAll = () => {
    setSales([]);
    setReport(null);
    setIsReportOutdated(false);
    setGeneratedAt(null);
    setHasAttemptedReport(false);
    setIsClearModalOpen(false);
  };

  const handleGenerateReport = () => {
    setHasAttemptedReport(true);
    const nextReport = calculateSalesReport(sales);
    setReport(nextReport);
    setIsReportOutdated(false);
    setGeneratedAt(nextReport ? new Date() : null);

    const reportElement = document.getElementById('sales-report');
    if (reportElement) {
      reportElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleDownloadText = () => {
    if (!report) return;
    downloadReportText(report, generatedAt ?? new Date());
  };

  const handleDownloadCsv = () => {
    if (!report) return;
    downloadReportCsv(report, generatedAt ?? new Date());
  };

  return (
    <div className="min-h-screen bg-[#F6F9F6] text-[#112219]">
      <header className="no-print border-b border-[#D8E4DC] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <a
            href="#top"
            className="shrink-0 whitespace-nowrap font-display text-lg font-bold tracking-tight text-[#112219] sm:text-xl"
          >
            Greenleaf Sales Report
          </a>

          <nav
            aria-label="Page sections"
            className="hidden items-center gap-6 text-sm font-medium text-[#455B4F] md:flex"
          >
            <a
              href="#enter-sales"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#146C43] hover:underline underline-offset-4"
            >
              Enter Sales
            </a>
            <a
              href="#sales-report"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#146C43] hover:underline underline-offset-4"
            >
              Sales Report
            </a>
            <a
              href="#how-to-use"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#146C43] hover:underline underline-offset-4"
            >
              How to Use
            </a>
          </nav>

          <button
            type="button"
            onClick={handleGenerateReport}
            className="min-h-[44px] shrink-0 whitespace-nowrap rounded-lg bg-[#146C43] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F5434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
          >
            {report && isReportOutdated ? 'Update Report' : 'Create Report'}
          </button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <div className="no-print max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#112219] sm:text-4xl">
            Small Business Sales Summary
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[#455B4F]">
            Enter what you sold today, click one button, and get a clean summary of your total
            revenue, best-selling items, and average sale.
          </p>
        </div>

        <SalesTable
          sales={sales}
          onAddSale={handleAddSale}
          onUpdateSale={handleUpdateSale}
          onDeleteSale={handleDeleteSale}
          onRequestClearAll={() => setIsClearModalOpen(true)}
          headerActions={
            <button
              type="button"
              onClick={handleLoadSampleData}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#146C43]/35 bg-[#EDF6F0] px-4 py-2 text-sm font-semibold text-[#105334] transition-colors hover:bg-[#DFEFE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
            >
              <ListPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              Load sample data
            </button>
          }
        />

        <div className="no-print flex flex-col items-center justify-center gap-2 py-1">
          <button
            type="button"
            onClick={handleGenerateReport}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-[#146C43] px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#0F5434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43] sm:w-auto"
          >
            <FileBarChart2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            {report && isReportOutdated ? 'Update Sales Report' : 'Create Sales Report'}
          </button>
        </div>

        <SalesReportView
          report={report}
          salesCount={sales.length}
          hasAttemptedReport={hasAttemptedReport}
          isOutdated={isReportOutdated}
          generatedAt={generatedAt}
          onGenerateReport={handleGenerateReport}
          exportActions={
            <>
              <button
                type="button"
                onClick={handlePrintReport}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-4 py-2 text-sm font-medium text-[#112219] transition-colors hover:bg-[#EDF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
              >
                <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                Print Report
              </button>
              <button
                type="button"
                onClick={handleDownloadText}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-4 py-2 text-sm font-medium text-[#112219] transition-colors hover:bg-[#EDF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                Download Text
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#146C43]/35 bg-[#EDF6F0] px-4 py-2 text-sm font-semibold text-[#105334] transition-colors hover:bg-[#DFEFE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
              >
                <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
                Download CSV
              </button>
            </>
          }
        />

        <UsageGuide />
      </main>

      <footer className="no-print mt-12 border-t border-[#D8E4DC] bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-[#5E7467] sm:px-6">
          Greenleaf Sales Report · Your sales stay private in your browser.
        </div>
      </footer>

      <ConfirmClearModal
        isOpen={isClearModalOpen}
        entryCount={sales.length}
        onConfirm={handleConfirmClearAll}
        onCancel={() => setIsClearModalOpen(false)}
      />
    </div>
  );
}
