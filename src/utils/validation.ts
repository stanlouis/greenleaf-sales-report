import { SaleEntry, SaleFormInput, SaleValidationErrors } from '../types/sales';
import { cleanProductDisplayName, roundToCents } from './calculations';

export interface SaleValidationResult {
  isValid: boolean;
  errors: SaleValidationErrors;
  value: Omit<SaleEntry, 'id'> | null;
}

const MAX_REASONABLE_VALUE = 1_000_000_000;

/**
 * Validates product name, price per item, and quantity sold with plain-English messages.
 */
export function validateSaleInput(input: SaleFormInput): SaleValidationResult {
  const errors: SaleValidationErrors = {};

  // 1. Product name must not be blank
  const cleanedProduct = cleanProductDisplayName(input.product);
  if (cleanedProduct.length === 0) {
    errors.product = 'Please enter a product name.';
  }

  // 2. Price must be a valid non-negative number
  const trimmedPrice = input.price.trim();
  let parsedPrice = Number.NaN;
  if (trimmedPrice.length === 0) {
    errors.price = 'Please enter a price per item.';
  } else {
    const normalizedPrice = trimmedPrice.replace(/\$/g, '').replace(/,/g, '');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalizedPrice)) {
      errors.price = 'Please enter a valid dollar amount, like 4.50.';
    } else {
      parsedPrice = Number(normalizedPrice);
      if (!Number.isFinite(parsedPrice)) {
        errors.price = 'Please enter a valid dollar amount.';
      } else if (parsedPrice < 0) {
        errors.price = 'Price cannot be negative. Enter $0.00 or more.';
      } else if (parsedPrice > MAX_REASONABLE_VALUE) {
        errors.price = 'Please enter a smaller price.';
      }
    }
  }

  // 3. Quantity must be a whole number above zero
  const trimmedQuantity = input.quantity.trim();
  let parsedQuantity = Number.NaN;
  if (trimmedQuantity.length === 0) {
    errors.quantity = 'Please enter how many items were sold.';
  } else {
    const normalizedQty = trimmedQuantity.replace(/,/g, '');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalizedQty)) {
      errors.quantity = 'Please enter a whole number of 1 or more.';
    } else {
      parsedQuantity = Number(normalizedQty);
      if (!Number.isFinite(parsedQuantity)) {
        errors.quantity = 'Please enter a valid whole number.';
      } else if (parsedQuantity <= 0) {
        errors.quantity = 'Quantity must be a whole number above zero (1 or more).';
      } else if (!Number.isInteger(parsedQuantity) || normalizedQty.includes('.')) {
        errors.quantity = 'Please enter a whole number with no decimals (like 1, 2, or 5).';
      } else if (parsedQuantity > MAX_REASONABLE_VALUE) {
        errors.quantity = 'Please enter a smaller whole number.';
      }
    }
  }

  const isValid = Object.keys(errors).length === 0;
  if (!isValid) {
    return { isValid: false, errors, value: null };
  }

  return {
    isValid: true,
    errors: {},
    value: {
      product: cleanedProduct,
      price: roundToCents(parsedPrice),
      quantity: parsedQuantity,
    },
  };
}
