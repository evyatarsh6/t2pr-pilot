import type { Product } from '@t2pr/shared';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { ProductList } from './ProductList';

const products: Product[] = [
  { id: 'p-1', name: 'Beans', description: '', priceCents: 2490, stock: 5 },
  { id: 'p-2', name: 'Kettle', description: '', priceCents: 5900, stock: 0 },
];

describe('ProductList', () => {
  it('marks only the out-of-stock item with the out-of-stock class', () => {
    render(<ProductList products={products} onAdd={vi.fn()} />);
    expect(screen.getByText('Kettle').closest('li')).toHaveClass('out-of-stock');
    expect(screen.getByText('Beans').closest('li')).not.toHaveClass('out-of-stock');
  });
});
