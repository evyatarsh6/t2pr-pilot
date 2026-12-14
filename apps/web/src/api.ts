import type { CreateOrderInput, Order, Product, Wishlist } from '@t2pr/shared';

/** Everything the web app asks of the gateway. Components get it as a prop, so tests pass a fake. */
export interface ShopApi {
  listProducts(): Promise<Product[]>;
  placeOrder(input: CreateOrderInput): Promise<Order>;
  listOrders(): Promise<Order[]>;
  cancelOrder(id: string): Promise<Order>;
  getWishlist(email: string): Promise<Wishlist>;
  addToWishlist(email: string, productId: string): Promise<Wishlist>;
  removeFromWishlist(email: string, productId: string): Promise<Wishlist>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function createApi(baseUrl = '/api', fetchFn: typeof fetch = fetch): ShopApi {
  async function call<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetchFn(`${baseUrl}${path}`, {
      ...init,
      headers: init?.body ? { 'content-type': 'application/json' } : undefined,
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(res.status, (body as { message?: string } | null)?.message ?? `HTTP ${res.status}`);
    return body as T;
  }

  return {
    listProducts: () => call<Product[]>('/products'),
    placeOrder: (input) => call<Order>('/orders', { method: 'POST', body: JSON.stringify(input) }),
    listOrders: () => call<Order[]>('/orders'),
    cancelOrder: (id) => call<Order>(`/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
    getWishlist: (email) => call<Wishlist>(`/wishlists/${encodeURIComponent(email)}`),
    addToWishlist: (email, productId) =>
      call<Wishlist>(`/wishlists/${encodeURIComponent(email)}/items`, {
        method: 'POST',
        body: JSON.stringify({ productId }),
      }),
    removeFromWishlist: (email, productId) =>
      call<Wishlist>(`/wishlists/${encodeURIComponent(email)}/items/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      }),
  };
}
