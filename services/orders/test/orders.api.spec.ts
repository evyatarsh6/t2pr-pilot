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

  const place = (email: string) =>
    request(app.getHttpServer())
      .post('/orders')
      .send({ customerEmail: email, items: [{ productId: 'p-1', quantity: 1 }] })
      .expect(201);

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

  it('GET /orders without email lists all orders', async () => {
    await place('dana@example.com');
    await place('lee@example.com');
    const res = await request(app.getHttpServer()).get('/orders').expect(200);
    expect(res.body).toHaveLength(2);
  });

  it("GET /orders?email= returns only that customer's orders", async () => {
    await place('dana@example.com');
    await place('lee@example.com');
    const res = await request(app.getHttpServer()).get('/orders?email=dana@example.com').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].customerEmail).toBe('dana@example.com');
  });

  it('GET /orders?email= matches case-insensitively', async () => {
    await place('Dana@Example.com');
    const res = await request(app.getHttpServer()).get('/orders?email=DANA@example.COM').expect(200);
    expect(res.body).toHaveLength(1);
  });

  it('GET /orders?email= with no matching orders returns an empty list', async () => {
    await place('dana@example.com');
    const res = await request(app.getHttpServer()).get('/orders?email=nobody@example.com').expect(200);
    expect(res.body).toEqual([]);
  });

  it('GET /orders?email= refuses an invalid email', async () => {
    const res = await request(app.getHttpServer()).get('/orders?email=not-an-email').expect(400);
    expect(res.body.message).toBe('Validation failed');
  });
});
