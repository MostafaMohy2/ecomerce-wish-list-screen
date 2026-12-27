import { AppFormatters } from '../../../core/utils/AppFormatters';
import type { Product } from '../models/PorductsResponse';

export interface ProductCardPricing {
  formattedPrice: string;
  formattedOriginalPrice?: string;
}

export function getEffectiveUnitPrice(
  price?: number,
  priceAfterDiscount?: number,
): number {
  const hasDiscount =
    typeof priceAfterDiscount === 'number' &&
    priceAfterDiscount > 0 &&
    typeof price === 'number' &&
    priceAfterDiscount < price;
  return hasDiscount ? priceAfterDiscount : price ?? 0;
}

export function getProductCardPricing(
  price?: number,
  priceAfterDiscount?: number,
): ProductCardPricing {
  const hasDiscount =
    typeof priceAfterDiscount === 'number' &&
    priceAfterDiscount > 0 &&
    typeof price === 'number' &&
    priceAfterDiscount < price;

  if (hasDiscount) {
    return {
      formattedPrice: AppFormatters.formatCurrency(priceAfterDiscount),
      formattedOriginalPrice: AppFormatters.formatCurrency(price),
    };
  }

  return {
    formattedPrice: AppFormatters.formatCurrency(price ?? 0),
  };
}

export function getProductId(product: Product, fallbackIndex: number): string {
  return (
    product._id ?? product.id ?? product.slug ?? `product-${fallbackIndex}`
  );
}
