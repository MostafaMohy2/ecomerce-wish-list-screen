import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { AppImage } from '../../../../lib/core/components/AppImage';
import { ProductCard } from '../../../../lib/features/commerce/components/ProductCard';
import { WishlistItemCard } from '../../../../lib/features/commerce/components/WishlistItemCard';

describe('Commerce cards', () => {
  it('ProductCard triggers wishlist toggle and addToCart without propagating', () => {
    const onPress = jest.fn();
    const onToggleWishlist = jest.fn();
    const onAddToCart = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      tree = ReactTestRenderer.create(
        <ProductCard
          id="p-1"
          title="Shoe"
          imageUri="https://example.com/a.png"
          formattedPrice="EGP 1,500"
          formattedOriginalPrice="EGP 2,000"
          ratingAverage={4.8}
          isWishlisted
          onPress={onPress}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={onAddToCart}
        />,
      );
    });

    const stopPropagation = jest.fn();
    act(() => {
      tree!.root
        .findByProps({ testID: 'home.product.wishlist.p-1' })
        .props.onPress({ stopPropagation });
      tree!.root
        .findByProps({ testID: 'home.product.addToCart.p-1' })
        .props.onPress({ stopPropagation });
    });
    expect(onToggleWishlist).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(stopPropagation).toHaveBeenCalledTimes(2);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('WishlistItemCard triggers remove and addToCart actions', () => {
    const onRemove = jest.fn();
    const onAddToCart = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      tree = ReactTestRenderer.create(
        <WishlistItemCard
          productId="w-1"
          title="Jacket"
          imageUri="https://example.com/j.png"
          colorHex="#004182"
          colorLabel="Blue"
          formattedPrice="EGP 900"
          onPress={jest.fn()}
          onRemoveWishlist={onRemove}
          onAddToCart={onAddToCart}
        />,
      );
    });

    const thumb = tree!.root.findByType(AppImage);
    expect(thumb.props.style.width).toBe(120);

    act(() => {
      tree!.root
        .findByProps({ testID: 'wishlist.item.remove.w-1' })
        .props.onPress({ stopPropagation: jest.fn() });
      tree!.root
        .findByProps({ testID: 'wishlist.item.addToCart.w-1' })
        .props.onPress();
    });
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledTimes(1);
  });
});
