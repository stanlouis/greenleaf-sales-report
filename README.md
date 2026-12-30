# Greenleaf Sales Report

A simple, ready-to-use sales report generator for small business owners. Enter your sales on a computer or phone, click one button, and get a clear summary of how your business did.

## How to Open and Use It

### Using it right away in your browser
Open the app link on your computer, tablet, or phone—no account or setup is needed, and your entries stay saved in your browser until you clear them.

1. **Enter your sales:** Type a **Product**, **Price per Item ($)**, and **Quantity Sold**, then click **Add Sale**.
   - To try the tool immediately, click **Load sample data**.
   - Click **Edit** or **Delete** on any row to make changes.
   - Click **Clear all** (and confirm) to start a fresh list.
2. **Create your report:** Click **Create Sales Report** to view:
   - **Total Revenue** (price × quantity across all sales)
   - **Best-Selling Product** (combines matching names ignoring capital letters and extra spaces, and lists all tied products if there is a tie)
   - **Average Sale Amount** (total revenue divided by the number of sales entries)
   - **Breakdown by Product** (total quantity sold and total revenue for each product)
3. **Print or save your report:**
   - Click **Print Report** for a clean, paper-ready printout.
   - Click **Download Text** to save a plain summary file (`.txt`).
   - Click **Download CSV** to open the report in Excel, Apple Numbers, or Google Sheets.

### Running locally on your computer
If you downloaded the project files:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

To run the math verification check on the sample data:

```bash
npm test
```

## Sample Data Math Check

The built-in sample dataset contains 6 sales entries:

| Product | Price per Item | Quantity Sold | Line Total |
| --- | ---: | ---: | ---: |
| Coffee Beans (1 lb) | $14.50 | 6 | $87.00 |
| Iced Latte | $5.25 | 10 | $52.50 |
| iced latte | $5.25 | 5 | $26.25 |
| Blueberry Muffin | $3.75 | 12 | $45.00 |
| Sourdough Loaf | $7.50 | 8 | $60.00 |
| `  Blueberry Muffin ` | $3.75 | 3 | $11.25 |

- **Total Revenue:** `$87.00 + $52.50 + $26.25 + $45.00 + $60.00 + $11.25 = $282.00`
- **Average Sale Amount:** `$282.00 ÷ 6 = $47.00`
- **Best-Selling Products (Tie):** `Blueberry Muffin` (12 + 3 = **15 sold**, $56.25) and `Iced Latte` (10 + 5 = **15 sold**, $78.75)
- **Total Items Sold:** `44`
