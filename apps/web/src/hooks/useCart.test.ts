import type { Product } from '@t2pr/shared';
import { act, renderHook } from '@testing-library/react';
import { useCart } from './useCart';

const kettle: Product = { id: 'p-2', name: 'Kettle', description: '', priceCents: 5900, stock: 5 };
const scarce: Product = { id: 'p-9', name: 'Lamp', description: '', priceCents: 2500, stock: 1 };

describe('useCart', () => {
  it('starts empty', () => {
    const { result } = renderHook(() => useCart());
    expect(result.current.cart).toEqual({});
  });

  it('adds a product twice', () => {
    const { result } = renderHook(() => useCart());
    act(() => result.current.add(kettle));
    act(() => result.current.add(kettle));
    expect(result.current.cart).toEqual({ 'p-2': 2 });
  });

  it('stops adding at the stock', () => {
    const { result } = renderHook(() => useCart());
    act(() => result.current.add(scarce));
    act(() => result.current.add(scarce));
    expect(result.current.cart).toEqual({ 'p-9': 1 });
  });

  it('removes a product', () => {
    const { result } = renderHook(() => useCart());
    act(() => result.current.add(kettle));
    act(() => result.current.remove(kettle.id));
    expect(result.current.cart).toEqual({});
  });

  it('clears the cart', () => {
    const { result } = renderHook(() => useCart());
    act(() => result.current.add(kettle));
    act(() => result.current.add(scarce));
    act(() => result.current.clear());
    expect(result.current.cart).toEqual({});
  });
});
