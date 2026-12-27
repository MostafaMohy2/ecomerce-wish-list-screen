export type CartItemStatus = 'idle' | 'loading' | 'error';

export default interface CartItem {
    id: string;
    count: number;
    price: number;
    status: CartItemStatus;
    error?: string | null;
}