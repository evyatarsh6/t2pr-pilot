import type { Product } from '@t2pr/shared';
import { act, renderHook } from '@testing-library/react';
import { useCart } from './useCart';

const beans: Product = { id: 'p-1', name: 'Beans', description: '', priceCents: 2490, stock: 5 };
const mug: Product = { id: 'p-3', name: 'Mug', description: '', priceCents: 1450, stock: 10 };

describe('useCart', () => {
  it('adds, removes and clears products', () => {
    const { result } = renderHook(() => useCart());
    expect(result.current.cart).toEqual({});

    act(() => {
      result.current.add(beans);
      result.current.add(mug);
    });
    expect(result.current.cart).toEqual({ 'p-1': 1, 'p-3': 1 });

    act(() => result.current.remove('p-1'));
    expect(result.current.cart).toEqual({ 'p-3': 1 });

    act(() => result.current.clear());
    expect(result.current.cart).toEqual({});
  });
});
