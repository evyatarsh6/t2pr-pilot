import type { Order, Product } from '@t2pr/shared';
import { act, renderHook, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { ApiError, type ShopApi } from '../api';
import { useShop } from './useShop';

const products: Product[] = [
  { id: 'p-1', name: 'Beans', description: '', priceCents: 2490, stock: 5 },
  { id: 'p-2', name: 'Kettle', description: '', priceCents: 5900, stock: 0 },
];

function fakeApi(overrides: Partial<ShopApi> = {}): ShopApi {
  const orders: Order[] = [];
  return {
    listProducts: vi.fn(async () => products),
    listOrders: vi.fn(async () => orders),
    placeOrder: vi.fn(async (input) => {
      const order: Order = {
        id: 'o-1',
        customerEmail: input.customerEmail,
        lines: [],
        totalCents: 2490,
        status: 'placed',
        createdAt: new Date().toISOString(),
      };
      orders.push(order);
      return order;
    }),
    cancelOrder: vi.fn(async (id) => ({ ...orders[0]!, id, status: 'cancelled' as const })),
    ...overrides,
  };
}

const items = [{ productId: 'p-1', quantity: 1 }];

describe('useShop', () => {
  it('loads products and orders', async () => {
    const api = fakeApi();
    const { result } = renderHook(() => useShop(api));
    await waitFor(() => expect(result.current.products).toEqual(products));
    expect(result.current.orders).toEqual([]);
    expect(result.current.error).toBeNull();
    expect(api.listProducts).toHaveBeenCalledTimes(1);
    expect(api.listOrders).toHaveBeenCalledTimes(1);
  });

  it('reports a load error', async () => {
    const api = fakeApi({
      listProducts: vi.fn(async () => {
        throw new Error('HTTP 502');
      }),
    });
    const { result } = renderHook(() => useShop(api));
    await waitFor(() => expect(result.current.error).toBe('Could not load the shop: HTTP 502'));
  });

  it('places an order and refreshes', async () => {
    const api = fakeApi();
    const onPlaced = vi.fn();
    const { result } = renderHook(() => useShop(api));
    await waitFor(() => expect(result.current.products).toEqual(products));
    await act(() => result.current.checkout('dana@example.com', items, onPlaced));
    expect(api.placeOrder).toHaveBeenCalledWith({ customerEmail: 'dana@example.com', items });
    expect(onPlaced).toHaveBeenCalledTimes(1);
    expect(result.current.notice).toBe('Order o-1 placed.');
    expect(result.current.error).toBeNull();
    expect(result.current.busy).toBe(false);
    expect(result.current.orders).toHaveLength(1);
    expect(api.listOrders).toHaveBeenCalledTimes(2);
  });

  it('reports a refused order', async () => {
    const api = fakeApi({
      placeOrder: vi.fn(async () => {
        throw new ApiError(409, 'Not enough stock for Beans');
      }),
    });
    const onPlaced = vi.fn();
    const { result } = renderHook(() => useShop(api));
    await waitFor(() => expect(result.current.products).toEqual(products));
    await act(() => result.current.checkout('dana@example.com', items, onPlaced));
    expect(result.current.error).toBe('Order failed: Not enough stock for Beans');
    expect(onPlaced).not.toHaveBeenCalled();
    expect(result.current.busy).toBe(false);
    expect(result.current.notice).toBeNull();
  });

  it('is busy while the order is being placed', async () => {
    let resolve!: (order: Order) => void;
    const api = fakeApi({
      placeOrder: vi.fn(() => new Promise<Order>((r) => (resolve = r))),
    });
    const { result } = renderHook(() => useShop(api));
    await waitFor(() => expect(result.current.products).toEqual(products));
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.checkout('dana@example.com', items);
    });
    expect(result.current.busy).toBe(true);
    await act(async () => {
      resolve({
        id: 'o-1',
        customerEmail: 'dana@example.com',
        lines: [],
        totalCents: 2490,
        status: 'placed',
        createdAt: new Date().toISOString(),
      });
      await pending;
    });
    expect(result.current.busy).toBe(false);
  });

  it('cancels an order and refreshes', async () => {
    const api = fakeApi();
    const { result } = renderHook(() => useShop(api));
    await waitFor(() => expect(result.current.products).toEqual(products));
    await act(() => result.current.cancel('o-1'));
    expect(api.cancelOrder).toHaveBeenCalledWith('o-1');
    expect(api.listProducts).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
  });

  it('reports a failed cancel', async () => {
    const api = fakeApi({
      cancelOrder: vi.fn(async () => {
        throw new ApiError(404, 'Order not found');
      }),
    });
    const { result } = renderHook(() => useShop(api));
    await waitFor(() => expect(result.current.products).toEqual(products));
    await act(() => result.current.cancel('o-1'));
    expect(result.current.error).toBe('Cancel failed: Order not found');
  });
});
