import cartReducer, {
  clearCart,
} from '../../../../lib/features/order/slice/CartSlice';

describe('CartSlice clearCart', () => {
  it('resets cart items, loading, error, request tracker and snapshots', () => {
    const populatedState = {
      cart: {
        p1: { id: 'p1', count: 2, price: 500, status: 'idle' as const, error: null },
      },
      isLoading: true,
      error: 'Previous error',
      latestRequestByProduct: { p1: 'req-1' },
      snapshotsByProduct: {
        p1: { id: 'p1', count: 1, price: 500, status: 'idle' as const, error: null },
      },
    };

    const nextState = cartReducer(populatedState, clearCart());

    expect(nextState).toEqual({
      cart: {},
      isLoading: false,
      error: null,
      latestRequestByProduct: {},
      snapshotsByProduct: {},
    });
  });
});
