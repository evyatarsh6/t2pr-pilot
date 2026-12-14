import type { Order, Product, Wishlist } from '@t2pr/shared';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { App } from './App';
import { ApiError, type ShopApi } from './api';

const products: Product[] = [
  { id: 'p-1', name: 'Beans', description: '', priceCents: 2490, stock: 5 },
  { id: 'p-2', name: 'Kettle', description: '', priceCents: 5900, stock: 0 },
];

function fakeApi(overrides: Partial<ShopApi> = {}): ShopApi {
  const orders: Order[] = [];
  const savedIds: string[] = [];
  const wishlist = (email: string): Wishlist => ({ email, items: products.filter((p) => savedIds.includes(p.id)) });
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
    getWishlist: vi.fn(async (email) => wishlist(email)),
    addToWishlist: vi.fn(async (email, productId) => {
      if (!savedIds.includes(productId)) savedIds.push(productId);
      return wishlist(email);
    }),
    removeFromWishlist: vi.fn(async (email, productId) => {
      savedIds.splice(savedIds.indexOf(productId), 1);
      return wishlist(email);
    }),
    ...overrides,
  };
}

describe('App', () => {
  it('shows products and disables the ones out of stock', async () => {
    render(<App api={fakeApi()} />);
    expect(await screen.findByText('Beans')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Kettle' })).toBeDisabled();
  });

  it('places an order from the cart', async () => {
    const api = fakeApi();
    const user = userEvent.setup();
    render(<App api={api} />);
    await user.click(await screen.findByRole('button', { name: 'Add Beans' }));
    expect(screen.getByText('Total: $24.90')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Email'), 'dana@example.com');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Order o-1 placed.');
    expect(api.placeOrder).toHaveBeenCalledWith({
      customerEmail: 'dana@example.com',
      items: [{ productId: 'p-1', quantity: 1 }],
    });
    expect(await screen.findByRole('button', { name: 'Cancel o-1' })).toBeInTheDocument();
  });

  it('shows the error when the order is refused', async () => {
    const api = fakeApi({
      placeOrder: vi.fn(async () => {
        throw new ApiError(409, 'Not enough stock for Beans');
      }),
    });
    const user = userEvent.setup();
    render(<App api={api} />);
    await user.click(await screen.findByRole('button', { name: 'Add Beans' }));
    await user.type(screen.getByLabelText('Email'), 'dana@example.com');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Order failed: Not enough stock for Beans');
  });

  it('shows an error when the shop cannot load', async () => {
    render(<App api={fakeApi({ listProducts: vi.fn(async () => Promise.reject(new Error('HTTP 502'))) })} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the shop: HTTP 502');
  });

  it('disables Save until a wishlist email is set', async () => {
    render(<App api={fakeApi()} />);
    expect(await screen.findByRole('button', { name: 'Save Beans' })).toBeDisabled();
  });

  it('saves a product to the wishlist and removes it', async () => {
    const api = fakeApi();
    const user = userEvent.setup();
    render(<App api={api} />);
    await screen.findByText('Beans');
    await user.type(screen.getByLabelText('Wishlist email'), 'dana@example.com');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save Beans' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Save Beans' }));
    const panel = screen.getByRole('region', { name: 'Saved' });
    expect(await within(panel).findByText('Beans')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Beans' })).toBeDisabled();
    expect(api.addToWishlist).toHaveBeenCalledWith('dana@example.com', 'p-1');
    await user.click(within(panel).getByRole('button', { name: 'Remove Beans from saved' }));
    await waitFor(() => expect(within(panel).queryByText('Beans')).not.toBeInTheDocument());
    expect(api.removeFromWishlist).toHaveBeenCalledWith('dana@example.com', 'p-1');
  });
});
