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
      .send({ author: '  Dana ', rating: 5, text: 'Great beans' })
      .expect(201);
    expect(res.body).toMatchObject({ id: 'r-1', productId: 'p-1', author: 'Dana', rating: 5, text: 'Great beans' });
    expect(typeof res.body.createdAt).toBe('string');
  });

  it('GET /products/:id/reviews returns the reviews newest first', async () => {
    await request(app.getHttpServer()).post('/products/p-1/reviews').send({ author: 'First', rating: 3 }).expect(201);
    await request(app.getHttpServer()).post('/products/p-1/reviews').send({ author: 'Second', rating: 4 }).expect(201);
    const res = await request(app.getHttpServer()).get('/products/p-1/reviews').expect(200);
    expect(res.body.map((r: { author: string }) => r.author)).toEqual(['Second', 'First']);
  });

  it('review routes answer 404 for an unknown product', async () => {
    await request(app.getHttpServer()).post('/products/p-999/reviews').send({ author: 'Dana', rating: 5 }).expect(404);
    await request(app.getHttpServer()).get('/products/p-999/reviews').expect(404);
  });

  it('POST /products/:id/reviews answers 400 for an invalid review', async () => {
    const res = await request(app.getHttpServer())
      .post('/products/p-1/reviews')
      .send({ author: 'Dana', rating: 6 })
      .expect(400);
    expect(res.body.issues.map((i: { path: string }) => i.path)).toEqual(['rating']);
  });

  it('GET /products includes the average and count', async () => {
    await request(app.getHttpServer()).post('/products/p-1/reviews').send({ author: 'A', rating: 4 }).expect(201);
    await request(app.getHttpServer()).post('/products/p-1/reviews').send({ author: 'B', rating: 5 }).expect(201);
    const list = await request(app.getHttpServer()).get('/products').expect(200);
    const p1 = list.body.find((p: { id: string }) => p.id === 'p-1');
    expect(p1.rating).toEqual({ average: 4.5, count: 2 });
    const one = await request(app.getHttpServer()).get('/products/p-1').expect(200);
    expect(one.body.rating).toEqual({ average: 4.5, count: 2 });
  });

  it('a product with no review has rating 0 and count 0', async () => {
    const res = await request(app.getHttpServer()).get('/products/p-2').expect(200);
    expect(res.body.rating).toEqual({ average: 0, count: 0 });
  });
});
