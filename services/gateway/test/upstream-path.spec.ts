import { buildUpstreamPath } from '../src/upstream/upstream.client.js';

describe('buildUpstreamPath', () => {
  it('joins one segment after a leading slash', () => {
    expect(buildUpstreamPath(['products'])).toBe('/products');
  });

  it('encodes each segment', () => {
    expect(buildUpstreamPath(['orders', 'a/b c?', 'cancel'])).toBe('/orders/a%2Fb%20c%3F/cancel');
  });

  it('appends a query entry', () => {
    expect(buildUpstreamPath(['products'], { search: 'mug' })).toBe('/products?search=mug');
  });

  it('encodes query values', () => {
    expect(buildUpstreamPath(['orders'], { email: 'dana+1@example.com' })).toBe(
      '/orders?email=dana%2B1%40example.com',
    );
  });

  it('keeps query entries in key order', () => {
    expect(buildUpstreamPath(['orders'], { a: '1', b: '2' })).toBe('/orders?a=1&b=2');
  });

  it('leaves out a query whose values are all undefined', () => {
    expect(buildUpstreamPath(['orders'], { a: undefined, b: undefined })).toBe('/orders');
  });

  it('leaves out an empty query', () => {
    expect(buildUpstreamPath(['orders'], {})).toBe('/orders');
  });
});
