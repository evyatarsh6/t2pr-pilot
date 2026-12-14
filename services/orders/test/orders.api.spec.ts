import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { CatalogClient } from '../src/catalog/catalog.client.js';
import { FakeCatalog, sampleProducts } from './fake-catalog.js';

describe('orders API', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(CatalogClient)
      .useValue(new FakeCatalog(sampleProducts()))
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /orders places an order', async () => {
    const res = await request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 1 }] })
      .expect(201);
    expect(res.body).toMatchObject({ id: 'o-1', totalCents: 2490, status: 'placed' });
    await request(app.getHttpServer()).get('/orders/o-1').expect(200);
  });

  it('POST /orders validates the body', async () => {
    const res = await request(app.getHttpServer()).post('/orders').send({ customerEmail: 'x', items: [] }).expect(400);
    expect(res.body.message).toBe('Validation failed');
  });

  it('POST /orders answers 409 when stock is short', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: 'dana@example.com', items: [{ productId: 'p-2', quantity: 3 }] })
      .expect(409);
  });

  it('POST /orders/:id/cancel cancels the order', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 1 }] })
      .expect(201);
    const res = await request(app.getHttpServer()).post('/orders/o-1/cancel').expect(200);
    expect(res.body.status).toBe('cancelled');
  });

  it('POST /orders/:id/cancel refuses a shipped order', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 1 }] })
      .expect(201);
    await request(app.getHttpServer()).patch('/orders/o-1/status').send({ status: 'shipped' }).expect(200);
    await request(app.getHttpServer()).post('/orders/o-1/cancel').expect(409);
  });

  it('PATCH /orders/:id/status ships then delivers', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 1 }] })
      .expect(201);
    const shipped = await request(app.getHttpServer()).patch('/orders/o-1/status').send({ status: 'shipped' }).expect(200);
    expect(shipped.body.status).toBe('shipped');
    const delivered = await request(app.getHttpServer()).patch('/orders/o-1/status').send({ status: 'delivered' }).expect(200);
    expect(delivered.body.status).toBe('delivered');
  });

  it('PATCH /orders/:id/status answers 409 for a refused change', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 1 }] })
      .expect(201);
    const res = await request(app.getHttpServer()).patch('/orders/o-1/status').send({ status: 'delivered' }).expect(409);
    expect(res.body.message).toContain('placed');
    expect(res.body.message).toContain('delivered');
  });

  it('PATCH /orders/:id/status answers 404 for an unknown order', async () => {
    await request(app.getHttpServer()).patch('/orders/o-9/status').send({ status: 'shipped' }).expect(404);
  });

  it('PATCH /orders/:id/status validates the body', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 1 }] })
      .expect(201);
    const res = await request(app.getHttpServer()).patch('/orders/o-1/status').send({ status: 'lost' }).expect(400);
    expect(res.body.message).toBe('Validation failed');
  });
});
