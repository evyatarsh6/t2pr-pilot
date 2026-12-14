import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import type { UpstreamReply, UpstreamService } from '../src/upstream/upstream.client.js';
import { UpstreamClient } from '../src/upstream/upstream.client.js';

class FakeUpstream extends UpstreamClient {
  calls: { service: UpstreamService; method: string; path: string; body?: unknown }[] = [];
  reply: UpstreamReply = { status: 200, body: [] };

  async forward(service: UpstreamService, method: string, path: string, body?: unknown): Promise<UpstreamReply> {
    this.calls.push({ service, method, path, body });
    return this.reply;
  }
}

describe('gateway API', () => {
  let app: INestApplication;
  let upstream: FakeUpstream;

  beforeEach(async () => {
    upstream = new FakeUpstream();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(UpstreamClient)
      .useValue(upstream)
      .compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api', { exclude: ['health'] });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health stays outside /api', async () => {
    await request(app.getHttpServer()).get('/health').expect(200, { status: 'ok', service: 'gateway' });
  });

  it('GET /api/products goes to the catalog', async () => {
    upstream.reply = { status: 200, body: [{ id: 'p-1' }] };
    await request(app.getHttpServer()).get('/api/products').expect(200, [{ id: 'p-1' }]);
    expect(upstream.calls).toEqual([{ service: 'catalog', method: 'GET', path: '/products', body: undefined }]);
  });

  it('passes the upstream status through', async () => {
    upstream.reply = { status: 404, body: { message: 'Product p-9 not found' } };
    await request(app.getHttpServer()).get('/api/products/p-9').expect(404);
  });

  it('POST /api/orders forwards the body to the order service', async () => {
    upstream.reply = { status: 201, body: { id: 'o-1' } };
    const order = { customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 1 }] };
    await request(app.getHttpServer()).post('/api/orders').send(order).expect(201, { id: 'o-1' });
    expect(upstream.calls[0]).toEqual({ service: 'orders', method: 'POST', path: '/orders', body: order });
  });

  it('does not expose product creation', async () => {
    await request(app.getHttpServer()).post('/api/products').send({}).expect(404);
    expect(upstream.calls).toHaveLength(0);
  });

  it('GET /api/products/:id passes the encoded id to the catalog', async () => {
    upstream.reply = { status: 200, body: { id: 'o 1' } };
    await request(app.getHttpServer()).get('/api/products/o%201').expect(200, { id: 'o 1' });
    expect(upstream.calls).toEqual([{ service: 'catalog', method: 'GET', path: '/products/o%201', body: undefined }]);
  });

  it('GET /api/products/:id/reviews goes to the catalog', async () => {
    upstream.reply = { status: 200, body: [{ id: 'r-1' }] };
    await request(app.getHttpServer()).get('/api/products/p-1/reviews').expect(200, [{ id: 'r-1' }]);
    expect(upstream.calls).toEqual([{ service: 'catalog', method: 'GET', path: '/products/p-1/reviews', body: undefined }]);
  });

  it('POST /api/products/:id/reviews forwards the body to the catalog', async () => {
    upstream.reply = { status: 201, body: { id: 'r-1' } };
    const review = { author: 'Dana', rating: 5 };
    await request(app.getHttpServer()).post('/api/products/p-1/reviews').send(review).expect(201, { id: 'r-1' });
    expect(upstream.calls[0]).toEqual({ service: 'catalog', method: 'POST', path: '/products/p-1/reviews', body: review });
  });

  it('POST /api/products/:id/reviews passes a 400 through', async () => {
    upstream.reply = { status: 400, body: { message: 'Validation failed' } };
    await request(app.getHttpServer()).post('/api/products/p-1/reviews').send({ rating: 6 }).expect(400);
  });

  it('GET /api/orders goes to the order service', async () => {
    upstream.reply = { status: 200, body: [{ id: 'o-1' }] };
    await request(app.getHttpServer()).get('/api/orders').expect(200, [{ id: 'o-1' }]);
    expect(upstream.calls).toEqual([{ service: 'orders', method: 'GET', path: '/orders', body: undefined }]);
  });

  it('GET /api/orders/:id passes the encoded id to the order service', async () => {
    upstream.reply = { status: 200, body: { id: 'o 1' } };
    await request(app.getHttpServer()).get('/api/orders/o%201').expect(200, { id: 'o 1' });
    expect(upstream.calls).toEqual([{ service: 'orders', method: 'GET', path: '/orders/o%201', body: undefined }]);
  });

  it('POST /api/orders/:id/cancel passes the encoded id to the order service', async () => {
    upstream.reply = { status: 200, body: { id: 'o 1', status: 'cancelled' } };
    await request(app.getHttpServer()).post('/api/orders/o%201/cancel').expect(200, { id: 'o 1', status: 'cancelled' });
    expect(upstream.calls).toEqual([{ service: 'orders', method: 'POST', path: '/orders/o%201/cancel', body: undefined }]);
  });
});
