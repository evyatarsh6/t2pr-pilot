import type { CreateOrderInput, CreateReviewInput, Order, ProductWithRating, Review } from '@t2pr/shared';

/** Everything the web app asks of the gateway. Components get it as a prop, so tests pass a fake. */
export interface ShopApi {
  listProducts(): Promise<ProductWithRating[]>;
  addReview(productId: string, input: CreateReviewInput): Promise<Review>;
  placeOrder(input: CreateOrderInput): Promise<Order>;
  listOrders(): Promise<Order[]>;
  cancelOrder(id: string): Promise<Order>;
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
    listProducts: () => call<ProductWithRating[]>('/products'),
    addReview: (productId, input) =>
      call<Review>(`/products/${encodeURIComponent(productId)}/reviews`, { method: 'POST', body: JSON.stringify(input) }),
    placeOrder: (input) => call<Order>('/orders', { method: 'POST', body: JSON.stringify(input) }),
    listOrders: () => call<Order[]>('/orders'),
    cancelOrder: (id) => call<Order>(`/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
  };
}
