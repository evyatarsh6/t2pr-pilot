import type { Product } from '@t2pr/shared';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { ProductList } from './ProductList';

function product(stock: number): Product {
  return { id: 'p-1', name: 'Beans', description: '', priceCents: 2490, stock };
}

describe('ProductList', () => {
  it('shows Out of stock at stock 0', () => {
    render(<ProductList products={[product(0)]} onAdd={vi.fn()} />);

    expect(screen.getByText('Out of stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Beans' })).toBeDisabled();
  });

  it('shows Only 1 left at stock 1', () => {
    render(<ProductList products={[product(1)]} onAdd={vi.fn()} />);

    expect(screen.getByText('Only 1 left')).toBeInTheDocument();
    expect(screen.queryByText('1 in stock')).not.toBeInTheDocument();
  });

  it('shows Only 5 left at stock 5', () => {
    render(<ProductList products={[product(5)]} onAdd={vi.fn()} />);

    expect(screen.getByText('Only 5 left')).toBeInTheDocument();
    expect(screen.queryByText('5 in stock')).not.toBeInTheDocument();
  });

  it('shows 6 in stock at stock 6', () => {
    render(<ProductList products={[product(6)]} onAdd={vi.fn()} />);

    expect(screen.getByText('6 in stock')).toBeInTheDocument();
    expect(screen.queryByText('Only 6 left')).not.toBeInTheDocument();
  });
});
