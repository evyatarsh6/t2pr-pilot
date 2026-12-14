import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('catalog API', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health', async () => {
    await request(app.getHttpServer()).get('/health').expect(200, { status: 'ok', service: 'catalog' });
  });

  it('GET /products returns the catalog', async () => {
    const res = await request(app.getHttpServer()).get('/products').expect(200);
    expect(res.body.map((p: { id: string }) => p.id)).toEqual(['p-1', 'p-2', 'p-3']);
  });

  it('GET /products/:id answers 404 for an unknown product', async () => {
    await request(app.getHttpServer()).get('/products/p-999').expect(404);
  });

  it('POST /products validates the body', async () => {
    const res = await request(app.getHttpServer()).post('/products').send({ name: '', priceCents: -1 }).expect(400);
    const paths = res.body.issues.map((i: { path: string }) => i.path);
    expect(paths).toEqual(expect.arrayContaining(['name', 'priceCents', 'stock']));
  });

  it('POST /products creates a product', async () => {
    const res = await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Milk jug', priceCents: 1900, stock: 8 })
      .expect(201);
    expect(res.body).toMatchObject({ id: 'p-4', name: 'Milk jug' });
  });

  it('PATCH /products/:id/stock answers 409 when stock would go negative', async () => {
    await request(app.getHttpServer()).patch('/products/p-2/stock').send({ delta: -50 }).expect(409);
  });

  it('POST /products/:id/reviews stores a review', async () => {
    const res = await request(app.getHttpServer())
      .post('/products/p-1/reviews')
      .send({ author: ' Dana ', rating: 5, text: 'Great' })
      .expect(201);
    expect(res.body).toMatchObject({ id: 'r-1', productId: 'p-1', author: 'Dana', rating: 5, text: 'Great' });
    expect(typeof res.body.createdAt).toBe('string');
  });

  it('GET /products/:id/reviews lists newest first', async () => {
    const server = app.getHttpServer();
    await request(server).post('/products/p-1/reviews').send({ author: 'A', rating: 3 }).expect(201);
    await request(server).post('/products/p-1/reviews').send({ author: 'B', rating: 4 }).expect(201);
    const res = await request(server).get('/products/p-1/reviews').expect(200);
    expect(res.body.map((r: { author: string }) => r.author)).toEqual(['B', 'A']);
  });

  it('unknown product answers 404', async () => {
    const server = app.getHttpServer();
    await request(server).post('/products/p-999/reviews').send({ author: 'A', rating: 3 }).expect(404);
    await request(server).get('/products/p-999/reviews').expect(404);
  });

  it('invalid review answers 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/products/p-1/reviews')
      .send({ author: '', rating: 6 })
      .expect(400);
    const paths = res.body.issues.map((i: { path: string }) => i.path);
    expect(paths).toEqual(expect.arrayContaining(['author', 'rating']));
  });

  it('GET /products includes the average and count', async () => {
    const server = app.getHttpServer();
    await request(server).post('/products/p-1/reviews').send({ author: 'A', rating: 4 }).expect(201);
    await request(server).post('/products/p-1/reviews').send({ author: 'B', rating: 5 }).expect(201);
    const list = await request(server).get('/products').expect(200);
    const byId = (id: string) => list.body.find((p: { id: string }) => p.id === id);
    expect(byId('p-1').rating).toEqual({ average: 4.5, count: 2 });
    expect(byId('p-2').rating).toEqual({ average: 0, count: 0 });
    const one = await request(server).get('/products/p-1').expect(200);
    expect(one.body.rating).toEqual({ average: 4.5, count: 2 });
  });

  it('a product with no review', async () => {
    const res = await request(app.getHttpServer()).get('/products/p-3').expect(200);
    expect(res.body.rating).toEqual({ average: 0, count: 0 });
  });
});
