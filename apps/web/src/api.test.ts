import { vi } from 'vitest';
import { ApiError, createApi } from './api';

describe('createApi', () => {
  it('calls the gateway under /api', async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify([]), { status: 200 }));
    await createApi('/api', fetchFn as unknown as typeof fetch).listProducts();
    expect(fetchFn).toHaveBeenCalledWith('/api/products', expect.objectContaining({}));
  });

  it('posts a review to the product under /api', async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ id: 'r-1' }), { status: 201 }));
    await createApi('/api', fetchFn as unknown as typeof fetch).addReview('p 1', { author: 'Dana', rating: 4 });
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/products/p%201/reviews',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ author: 'Dana', rating: 4 }) }),
    );
  });

  it('turns an error answer into ApiError with the message', async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ message: 'Order o-9 not found' }), { status: 404 }));
    const api = createApi('/api', fetchFn as unknown as typeof fetch);
    await expect(api.cancelOrder('o-9')).rejects.toEqual(new ApiError(404, 'Order o-9 not found'));
  });
});
