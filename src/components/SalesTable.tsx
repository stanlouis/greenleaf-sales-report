import { FormEvent, ReactNode, useRef, useState } from 'react';
import { AlertCircle, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { SaleEntry, SaleFormInput, SaleValidationErrors } from '../types/sales';
import { formatCurrency, formatWholeNumber } from '../utils/calculations';
import { validateSaleInput } from '../utils/validation';

interface SalesTableProps {
  sales: SaleEntry[];
  onAddSale: (entry: Omit<SaleEntry, 'id'>) => void;
  onUpdateSale: (id: string, entry: Omit<SaleEntry, 'id'>) => void;
  onDeleteSale: (id: string) => void;
  onRequestClearAll: () => void;
  headerActions?: ReactNode;
}

const EMPTY_FORM: SaleFormInput = {
  product: '',
  price: '',
  quantity: '',
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#B91C1C]"
    >
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function SalesTable({
  sales,
  onAddSale,
  onUpdateSale,
  onDeleteSale,
  onRequestClearAll,
  headerActions,
}: SalesTableProps) {
  const [newSale, setNewSale] = useState<SaleFormInput>(EMPTY_FORM);
  const [addErrors, setAddErrors] = useState<SaleValidationErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<SaleFormInput>(EMPTY_FORM);
  const [editErrors, setEditErrors] = useState<SaleValidationErrors>({});

  const productInputRef = useRef<HTMLInputElement>(null);
  const priceInputRef = useRef<HTMLInputElement>(null);
  const quantityInputRef = useRef<HTMLInputElement>(null);

  const handleAddFieldChange = (field: keyof SaleFormInput, value: string) => {
    setNewSale((prev) => ({ ...prev, [field]: value }));
    if (addErrors[field]) {
      setAddErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleAddSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateSaleInput(newSale);

    if (!result.isValid || !result.value) {
      setAddErrors(result.errors);
      if (result.errors.product) {
        productInputRef.current?.focus();
      } else if (result.errors.price) {
        priceInputRef.current?.focus();
      } else if (result.errors.quantity) {
        quantityInputRef.current?.focus();
      }
      return;
    }

    onAddSale(result.value);
    setNewSale(EMPTY_FORM);
    setAddErrors({});
    productInputRef.current?.focus();
  };

  const startEditing = (sale: SaleEntry) => {
    setEditingId(sale.id);
    setEditForm({
      product: sale.product,
      price: sale.price.toFixed(2),
      quantity: String(sale.quantity),
    });
    setEditErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm(EMPTY_FORM);
    setEditErrors({});
  };

  const handleEditFieldChange = (field: keyof SaleFormInput, value: string) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
    if (editErrors[field]) {
      setEditErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const saveEdit = (id: string) => {
    const result = validateSaleInput(editForm);
    if (!result.isValid || !result.value) {
      setEditErrors(result.errors);
      return;
    }

    onUpdateSale(id, result.value);
    setEditingId(null);
    setEditForm(EMPTY_FORM);
    setEditErrors({});
  };

  const inputBaseClass =
    'mt-1.5 min-h-[46px] w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-[#112219] placeholder:text-[#789082] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#146C43]';

  return (
    <section
      id="enter-sales"
      aria-labelledby="sales-entry-heading"
      className="no-print rounded-xl border border-[#D8E4DC] bg-white p-5 sm:p-7"
    >
      <div className="flex flex-col gap-4 border-b border-[#E5EFE8] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="sales-entry-heading" className="text-xl font-bold text-[#112219] sm:text-2xl">
            1. Enter Your Sales
          </h2>
          <p className="mt-1 text-sm text-[#455B4F]">
            <span>Add each product you sold with its price and quantity.</span>
            {sales.length > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-medium text-[#112219]">
                  {formatWholeNumber(sales.length)} {sales.length === 1 ? 'entry' : 'entries'}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {headerActions}
          <button
            type="button"
            onClick={onRequestClearAll}
            disabled={sales.length === 0}
            className="min-h-[44px] whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-4 py-2 text-sm font-medium text-[#354B3F] transition-colors hover:border-[#B91C1C]/40 hover:bg-[#FDF2F2] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#C7D7CC] disabled:hover:bg-white disabled:hover:text-[#354B3F]"
          >
            Clear all
          </button>
        </div>
      </div>

      <form
        onSubmit={handleAddSubmit}
        noValidate
        className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start"
      >
        <div className="md:col-span-5">
          <label htmlFor="new-product" className="block text-sm font-medium text-[#112219]">
            Product
          </label>
          <input
            ref={productInputRef}
            id="new-product"
            type="text"
            autoComplete="off"
            value={newSale.product}
            onChange={(e) => handleAddFieldChange('product', e.target.value)}
            aria-invalid={Boolean(addErrors.product)}
            aria-describedby={addErrors.product ? 'new-product-error' : undefined}
            placeholder="e.g. Iced Latte"
            className={`${inputBaseClass} ${
              addErrors.product ? 'border-[#B91C1C] bg-[#FDF2F2]/40' : 'border-[#C7D7CC]'
            }`}
          />
          <FieldError id="new-product-error" message={addErrors.product} />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="new-price" className="block text-sm font-medium text-[#112219]">
            Price per Item ($)
          </label>
          <input
            ref={priceInputRef}
            id="new-price"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={newSale.price}
            onChange={(e) => handleAddFieldChange('price', e.target.value)}
            aria-invalid={Boolean(addErrors.price)}
            aria-describedby={addErrors.price ? 'new-price-error' : undefined}
            placeholder="e.g. 5.25"
            className={`${inputBaseClass} font-mono tabular-nums ${
              addErrors.price ? 'border-[#B91C1C] bg-[#FDF2F2]/40' : 'border-[#C7D7CC]'
            }`}
          />
          <FieldError id="new-price-error" message={addErrors.price} />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="new-quantity" className="block text-sm font-medium text-[#112219]">
            Quantity Sold
          </label>
          <input
            ref={quantityInputRef}
            id="new-quantity"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={newSale.quantity}
            onChange={(e) => handleAddFieldChange('quantity', e.target.value)}
            aria-invalid={Boolean(addErrors.quantity)}
            aria-describedby={addErrors.quantity ? 'new-quantity-error' : undefined}
            placeholder="e.g. 10"
            className={`${inputBaseClass} font-mono tabular-nums ${
              addErrors.quantity ? 'border-[#B91C1C] bg-[#FDF2F2]/40' : 'border-[#C7D7CC]'
            }`}
          />
          <FieldError id="new-quantity-error" message={addErrors.quantity} />
        </div>

        <div className="md:col-span-2 md:pt-[26px]">
          <button
            type="submit"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#146C43] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F5434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Add Sale
          </button>
        </div>
      </form>

      <div className="mt-7">
        {sales.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#C7D7CC] bg-[#F8FBF9] px-5 py-10 text-center">
            <p className="text-base font-semibold text-[#112219]">No sales entered yet</p>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#455B4F]">
              Fill in a product name, price per item, and quantity sold above, then tap Add Sale.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile stacked list (avoids cramped horizontal tables on phones) */}
            <div className="divide-y divide-[#E5EFE8] border-t border-[#E5EFE8] md:hidden">
              {sales.map((sale) => {
                const isEditing = editingId === sale.id;
                return (
                  <div key={sale.id} className="py-4">
                    {isEditing ? (
                      <div className="space-y-3.5">
                        <div>
                          <label
                            htmlFor={`mobile-edit-product-${sale.id}`}
                            className="block text-xs font-medium text-[#455B4F]"
                          >
                            Product
                          </label>
                          <input
                            id={`mobile-edit-product-${sale.id}`}
                            type="text"
                            value={editForm.product}
                            onChange={(e) => handleEditFieldChange('product', e.target.value)}
                            aria-invalid={Boolean(editErrors.product)}
                            aria-describedby={
                              editErrors.product
                                ? `mobile-edit-product-error-${sale.id}`
                                : undefined
                            }
                            className={`mt-1 min-h-[44px] w-full rounded-lg border px-3 py-2 text-base text-[#112219] focus-visible:outline-2 focus-visible:outline-[#146C43] ${
                              editErrors.product
                                ? 'border-[#B91C1C] bg-[#FDF2F2]/40'
                                : 'border-[#C7D7CC]'
                            }`}
                          />
                          <FieldError
                            id={`mobile-edit-product-error-${sale.id}`}
                            message={editErrors.product}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor={`mobile-edit-price-${sale.id}`}
                              className="block text-xs font-medium text-[#455B4F]"
                            >
                              Price per Item ($)
                            </label>
                            <input
                              id={`mobile-edit-price-${sale.id}`}
                              type="text"
                              inputMode="decimal"
                              value={editForm.price}
                              onChange={(e) => handleEditFieldChange('price', e.target.value)}
                              aria-invalid={Boolean(editErrors.price)}
                              aria-describedby={
                                editErrors.price ? `mobile-edit-price-error-${sale.id}` : undefined
                              }
                              className={`mt-1 min-h-[44px] w-full rounded-lg border px-3 py-2 font-mono text-base tabular-nums text-[#112219] focus-visible:outline-2 focus-visible:outline-[#146C43] ${
                                editErrors.price
                                  ? 'border-[#B91C1C] bg-[#FDF2F2]/40'
                                  : 'border-[#C7D7CC]'
                              }`}
                            />
                            <FieldError
                              id={`mobile-edit-price-error-${sale.id}`}
                              message={editErrors.price}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`mobile-edit-qty-${sale.id}`}
                              className="block text-xs font-medium text-[#455B4F]"
                            >
                              Quantity Sold
                            </label>
                            <input
                              id={`mobile-edit-qty-${sale.id}`}
                              type="text"
                              inputMode="numeric"
                              value={editForm.quantity}
                              onChange={(e) => handleEditFieldChange('quantity', e.target.value)}
                              aria-invalid={Boolean(editErrors.quantity)}
                              aria-describedby={
                                editErrors.quantity
                                  ? `mobile-edit-qty-error-${sale.id}`
                                  : undefined
                              }
                              className={`mt-1 min-h-[44px] w-full rounded-lg border px-3 py-2 font-mono text-base tabular-nums text-[#112219] focus-visible:outline-2 focus-visible:outline-[#146C43] ${
                                editErrors.quantity
                                  ? 'border-[#B91C1C] bg-[#FDF2F2]/40'
                                  : 'border-[#C7D7CC]'
                              }`}
                            />
                            <FieldError
                              id={`mobile-edit-qty-error-${sale.id}`}
                              message={editErrors.quantity}
                            />
                          </div>
                        </div>

                        <div className="flex gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => saveEdit(sale.id)}
                            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#146C43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F5434]"
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-4 py-2 text-sm font-medium text-[#112219] hover:bg-[#F3F8F5]"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-base font-semibold text-[#112219]">{sale.product}</p>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="block text-xs text-[#5E7467]">Price per Item ($)</span>
                            <span className="mt-0.5 block font-mono font-medium tabular-nums text-[#112219]">
                              {formatCurrency(sale.price)}
                            </span>
                          </div>
                          <div>
                            <span className="block text-xs text-[#5E7467]">Quantity Sold</span>
                            <span className="mt-0.5 block font-mono font-medium tabular-nums text-[#112219]">
                              {formatWholeNumber(sale.quantity)}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3.5 flex gap-2.5">
                          <button
                            type="button"
                            onClick={() => startEditing(sale)}
                            aria-label={`Edit ${sale.product}`}
                            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-4 py-2 text-sm font-medium text-[#112219] hover:bg-[#EDF6F0]"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSale(sale.id)}
                            aria-label={`Delete ${sale.product}`}
                            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#F2CACA] bg-white px-4 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#FDF2F2]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop 3-column sales table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-y border-[#DCE8E0] bg-[#F3F8F5] text-sm font-semibold text-[#2E4438]">
                    <th scope="col" className="py-3 pl-4 pr-4">
                      Product
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Price per Item ($)
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Quantity Sold
                    </th>
                    <th scope="col" className="py-3 pl-4 pr-4 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EFE8]">
                  {sales.map((sale) => {
                    const isEditing = editingId === sale.id;
                    return (
                      <tr
                        key={sale.id}
                        className={isEditing ? 'bg-[#F8FBF9]' : 'hover:bg-[#FAFDFB]'}
                      >
                        <td className="py-3.5 pl-4 pr-4 align-top text-[#112219]">
                          {isEditing ? (
                            <div>
                              <input
                                type="text"
                                aria-label="Edit product name"
                                aria-invalid={Boolean(editErrors.product)}
                                aria-describedby={
                                  editErrors.product ? `edit-product-error-${sale.id}` : undefined
                                }
                                value={editForm.product}
                                onChange={(e) => handleEditFieldChange('product', e.target.value)}
                                className={`min-h-[42px] w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#112219] focus-visible:outline-2 focus-visible:outline-[#146C43] ${
                                  editErrors.product
                                    ? 'border-[#B91C1C] bg-[#FDF2F2]/40'
                                    : 'border-[#C7D7CC]'
                                }`}
                              />
                              <FieldError
                                id={`edit-product-error-${sale.id}`}
                                message={editErrors.product}
                              />
                            </div>
                          ) : (
                            <span className="inline-block py-2 text-[15px] font-medium">
                              {sale.product}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right align-top font-mono text-sm tabular-nums text-[#112219]">
                          {isEditing ? (
                            <div className="inline-block text-left">
                              <input
                                type="text"
                                inputMode="decimal"
                                aria-label="Edit price per item"
                                aria-invalid={Boolean(editErrors.price)}
                                aria-describedby={
                                  editErrors.price ? `edit-price-error-${sale.id}` : undefined
                                }
                                value={editForm.price}
                                onChange={(e) => handleEditFieldChange('price', e.target.value)}
                                className={`min-h-[42px] w-32 rounded-lg border bg-white px-3 py-2 text-right font-mono text-sm tabular-nums text-[#112219] focus-visible:outline-2 focus-visible:outline-[#146C43] ${
                                  editErrors.price
                                    ? 'border-[#B91C1C] bg-[#FDF2F2]/40'
                                    : 'border-[#C7D7CC]'
                                }`}
                              />
                              <FieldError
                                id={`edit-price-error-${sale.id}`}
                                message={editErrors.price}
                              />
                            </div>
                          ) : (
                            <span className="inline-block py-2">{formatCurrency(sale.price)}</span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right align-top font-mono text-sm tabular-nums text-[#112219]">
                          {isEditing ? (
                            <div className="inline-block text-left">
                              <input
                                type="text"
                                inputMode="numeric"
                                aria-label="Edit quantity sold"
                                aria-invalid={Boolean(editErrors.quantity)}
                                aria-describedby={
                                  editErrors.quantity ? `edit-quantity-error-${sale.id}` : undefined
                                }
                                value={editForm.quantity}
                                onChange={(e) => handleEditFieldChange('quantity', e.target.value)}
                                className={`min-h-[42px] w-28 rounded-lg border bg-white px-3 py-2 text-right font-mono text-sm tabular-nums text-[#112219] focus-visible:outline-2 focus-visible:outline-[#146C43] ${
                                  editErrors.quantity
                                    ? 'border-[#B91C1C] bg-[#FDF2F2]/40'
                                    : 'border-[#C7D7CC]'
                                }`}
                              />
                              <FieldError
                                id={`edit-quantity-error-${sale.id}`}
                                message={editErrors.quantity}
                              />
                            </div>
                          ) : (
                            <span className="inline-block py-2">
                              {formatWholeNumber(sale.quantity)}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 pl-4 pr-4 text-right align-top">
                          <div className="inline-flex items-center justify-end gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveEdit(sale.id)}
                                  className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#146C43] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#0F5434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
                                >
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEditing}
                                  className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-3.5 py-2 text-sm font-medium text-[#112219] hover:bg-[#F3F8F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
                                >
                                  <X className="h-4 w-4" aria-hidden="true" />
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditing(sale)}
                                  aria-label={`Edit ${sale.product}`}
                                  className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-3.5 py-2 text-sm font-medium text-[#112219] hover:bg-[#EDF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
                                >
                                  <Pencil className="h-4 w-4" aria-hidden="true" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteSale(sale.id)}
                                  aria-label={`Delete ${sale.product}`}
                                  className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#F2CACA] bg-white px-3.5 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#FDF2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
