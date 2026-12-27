export const productKeys = {
  all: ['products'] as const,
  detail: (productId: string) =>
    [...productKeys.all, 'detail', productId] as const,
};

export const cartKeys = {
  all: ['cart'] as const,
  current: () => [...cartKeys.all, 'current'] as const,
};

export const wishlistKeys = {
  all: ['wishlist'] as const,
  list: () => [...wishlistKeys.all, 'list'] as const,
};
