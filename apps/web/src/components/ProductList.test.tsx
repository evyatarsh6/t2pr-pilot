import type { Product } from '@t2pr/shared';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { ProductList } from './ProductList';

function renderWithStock(stock: number) {
  const product: Product = { id: 'p-1', name: 'Beans', description: '', priceCents: 2490, stock };
  render(<ProductList products={[product]} onAdd={vi.fn()} />);
}

describe('ProductList stock label', () => {
  it('shows Out of stock and disables Add at 0', () => {
    renderWithStock(0);
    expect(screen.getByText('Out of stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Beans' })).toBeDisabled();
  });

  it('shows "Only 1 left" at 1', () => {
    renderWithStock(1);
    expect(screen.getByText('Only 1 left')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Beans' })).toBeEnabled();
  });

  it('shows "Only 5 left" at 5', () => {
    renderWithStock(5);
    expect(screen.getByText('Only 5 left')).toBeInTheDocument();
  });

  it('shows "6 in stock" at 6', () => {
    renderWithStock(6);
    expect(screen.getByText('6 in stock')).toBeInTheDocument();
  });
});
