import {createAsyncThunk, createSlice, isAnyOf} from "@reduxjs/toolkit";
import apiClient from "../../../core/network/ApiClient.ts";
import {ErrorParser} from "../../../core/network/ErrorParser.ts";
import CartResponse from "../types/CartResponse.ts";
import CartItem from "../types/CartItem.ts";

interface CartSliceProps {
    cart: Record<string, CartItem>;
    isLoading: boolean;
    error: string | null;
    /** Tracks the latest in-flight requestId per productId to ignore stale responses. */
    latestRequestByProduct: Record<string, string>;
    /** Stores the pre-optimistic item snapshot per productId for rollback on error. */
    snapshotsByProduct: Record<string, CartItem | null>;
}

const initialState: CartSliceProps = {
    cart: {},
    isLoading: false,
    error: null,
    latestRequestByProduct: {},
    snapshotsByProduct: {},
};

export function mapCartResponseToCart(
    response: CartResponse,
): Record<string, CartItem> {
    const products = response.data?.products ?? [];

    return products.reduce<Record<string, CartItem>>((acc, item) => {
        const id = item.product?._id ?? item.product?.id ?? item._id;
        if (!id) {
            return acc;
        }

        acc[id] = {
            id,
            count: item.count ?? 0,
            price: item.price ?? 0,
            status: 'idle',
            error: null,
        };

        return acc;
    }, {});
}

function createCartThunk<Arg = void>(
    typePrefix: string,
    apiCall: (arg: Arg) => Promise<{data: CartResponse}>,
) {
    return createAsyncThunk<
        Record<string, CartItem>,
        Arg,
        {rejectValue: string}
    >(typePrefix, async (arg, {rejectWithValue}) => {
        try {
            const response = await apiCall(arg);
            return mapCartResponseToCart(response.data);
        } catch (error) {
            return rejectWithValue(ErrorParser.parse(error).message);
        }
    });
}

function getProductIdFromArg(arg: string | {productId: string}): string {
    return typeof arg === 'string' ? arg : arg.productId;
}

function beginOptimisticUpdate(
    state: CartSliceProps,
    productId: string,
    requestId: string,
) {
    if (!(productId in state.snapshotsByProduct)) {
        const existing = state.cart[productId];
        state.snapshotsByProduct[productId] = existing ? {...existing} : null;
    }
    state.latestRequestByProduct[productId] = requestId;
}

function syncCartWithServer(
    state: CartSliceProps,
    serverCart: Record<string, CartItem>,
    requestId?: string,
) {
    // Merge items returned by the server without overwriting items that have newer in-flight requests.
    for (const [id, serverItem] of Object.entries(serverCart)) {
        const activeRequestId = state.latestRequestByProduct[id];
        if (activeRequestId && activeRequestId !== requestId) {
            continue;
        }
        state.cart[id] = {
            ...serverItem,
            status: 'idle',
            error: null,
        };
    }

    // Remove items no longer on the server only when they have no newer in-flight request.
    for (const id of Object.keys(state.cart)) {
        if (id in serverCart) {
            continue;
        }
        const activeRequestId = state.latestRequestByProduct[id];
        if (!activeRequestId || activeRequestId === requestId) {
            delete state.cart[id];
        }
    }
}

export const fetchCart = createCartThunk('cart/fetchCart', () =>
    apiClient.get<CartResponse>('/api/v2/cart'),
);

export const addToCart = createCartThunk<string>(
    'cart/addToCart',
    (productId) => apiClient.post<CartResponse>('/api/v2/cart', {productId}),
);

export const updateCartItem = createCartThunk<{
    productId: string;
    count: number;
}>('cart/updateCartItem', ({productId, count}) =>
    apiClient.put<CartResponse>(`/api/v2/cart/${productId}`, {count}),
);

export const removeFromCart = createCartThunk<string>(
    'cart/removeFromCart',
    (productId) => apiClient.delete<CartResponse>(`/api/v2/cart/${productId}`),
);

const CartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        clearCart: (state) => {
            state.cart = {};
            state.isLoading = false;
            state.error = null;
            state.latestRequestByProduct = {};
            state.snapshotsByProduct = {};
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch cart (never clears existing items while loading)
            .addCase(fetchCart.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.isLoading = false;
                syncCartWithServer(state, action.payload);
            })
            .addCase(fetchCart.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload ?? 'Something went wrong';
            })
            // Optimistic add
            .addCase(addToCart.pending, (state, action) => {
                const productId = action.meta.arg;
                beginOptimisticUpdate(state, productId, action.meta.requestId);

                const existing = state.cart[productId];
                state.cart[productId] = existing
                    ? {
                          ...existing,
                          count: existing.count + 1,
                          status: 'loading',
                          error: null,
                      }
                    : {
                          id: productId,
                          count: 1,
                          price: 0,
                          status: 'loading',
                          error: null,
                      };
            })
            // Optimistic update
            .addCase(updateCartItem.pending, (state, action) => {
                const {productId, count} = action.meta.arg;
                beginOptimisticUpdate(state, productId, action.meta.requestId);

                const existing = state.cart[productId];
                state.cart[productId] = existing
                    ? {
                          ...existing,
                          count,
                          status: 'loading',
                          error: null,
                      }
                    : {
                          id: productId,
                          count,
                          price: 0,
                          status: 'loading',
                          error: null,
                      };
            })
            // Optimistic remove (mark item as loading until confirmed)
            .addCase(removeFromCart.pending, (state, action) => {
                const productId = action.meta.arg;
                beginOptimisticUpdate(state, productId, action.meta.requestId);

                const existing = state.cart[productId];
                if (existing) {
                    existing.status = 'loading';
                    existing.error = null;
                }
            })
            // Shared fulfilled handler for all mutations (race-condition safe)
            .addMatcher(
                isAnyOf(
                    addToCart.fulfilled,
                    updateCartItem.fulfilled,
                    removeFromCart.fulfilled,
                ),
                (state, action) => {
                    const productId = getProductIdFromArg(action.meta.arg);
                    const {requestId} = action.meta;

                    syncCartWithServer(state, action.payload, requestId);

                    if (state.latestRequestByProduct[productId] === requestId) {
                        delete state.latestRequestByProduct[productId];
                        delete state.snapshotsByProduct[productId];
                    }
                },
            )
            // Shared rejected handler for all mutations (rolls back only if still latest)
            .addMatcher(
                isAnyOf(
                    addToCart.rejected,
                    updateCartItem.rejected,
                    removeFromCart.rejected,
                ),
                (state, action) => {
                    const productId = getProductIdFromArg(action.meta.arg);
                    const {requestId} = action.meta;
                    const message = action.payload ?? 'Something went wrong';

                    if (state.latestRequestByProduct[productId] !== requestId) {
                        return;
                    }

                    const snapshot = state.snapshotsByProduct[productId];
                    delete state.latestRequestByProduct[productId];
                    delete state.snapshotsByProduct[productId];

                    if (snapshot) {
                        state.cart[productId] = {
                            ...snapshot,
                            status: 'error',
                            error: message,
                        };
                    } else {
                        delete state.cart[productId];
                    }
                    state.error = message;
                },
            );
    },
});

export const {clearCart} = CartSlice.actions;

export const selectCartItems = (state: {cart: CartSliceProps}) =>
    state.cart.cart;

export const selectCartItemById = (
    state: {cart: CartSliceProps},
    productId: string,
): CartItem | undefined => state.cart.cart[productId];

export const selectCartItemCount = (state: {cart: CartSliceProps}): number =>
    Object.values(state.cart.cart).reduce(
        (total, item) => total + item.count,
        0,
    );

export default CartSlice.reducer;