export function UsageGuide() {
  return (
    <section
      id="how-to-use"
      aria-labelledby="how-to-use-heading"
      className="no-print rounded-xl border border-[#D8E4DC] bg-white p-5 sm:p-7"
    >
      <h2 id="how-to-use-heading" className="text-xl font-bold text-[#112219] sm:text-2xl">
        How to Use This Tool
      </h2>
      <p className="mt-1.5 text-sm text-[#455B4F]">
        Four quick steps to turn your daily sales list into a clear business summary.
      </p>

      <ol className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <li className="border-t border-[#E5EFE8] pt-4">
          <p className="text-sm font-semibold text-[#146C43]">01. Add your sales</p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#455B4F]">
            Type each product name, price per item, and quantity sold, then click Add Sale. Want to
            test it first? Click Load sample data.
          </p>
        </li>

        <li className="border-t border-[#E5EFE8] pt-4">
          <p className="text-sm font-semibold text-[#146C43]">02. Edit or fix anytime</p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#455B4F]">
            Click Edit on any row to fix a price or quantity, or Delete to remove it. Use Clear all
            when you are ready to start fresh.
          </p>
        </li>

        <li className="border-t border-[#E5EFE8] pt-4">
          <p className="text-sm font-semibold text-[#146C43]">03. Create your report</p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#455B4F]">
            Click Create Sales Report to see total revenue, best-selling products (including ties),
            average sale amount, and a product breakdown.
          </p>
        </li>

        <li className="border-t border-[#E5EFE8] pt-4">
          <p className="text-sm font-semibold text-[#146C43]">04. Print or save a copy</p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#455B4F]">
            Use Print Report for a clean paper copy, Download Text for a readable summary file, or
            Download CSV to open in Excel or Google Sheets.
          </p>
        </li>
      </ol>
    </section>
  );
}
