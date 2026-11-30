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

  describe('GET /products?search=', () => {
    const ids = async (query: string) => {
      const res = await request(app.getHttpServer()).get(`/products${query}`).expect(200);
      return res.body.map((p: { id: string }) => p.id);
    };

    it('matches by name', async () => {
      expect(await ids('?search=kettle')).toEqual(['p-2']);
    });

    it('is case-insensitive', async () => {
      expect(await ids('?search=CERAMIC')).toEqual(['p-3']);
    });

    it('returns nothing when no name matches', async () => {
      expect(await ids('?search=zzz-no-such-product')).toEqual([]);
    });

    it('treats an empty search as no filter', async () => {
      expect(await ids('?search=')).toEqual(['p-1', 'p-2', 'p-3']);
      expect(await ids('?search=%20%20')).toEqual(['p-1', 'p-2', 'p-3']);
    });

    it('refuses a search longer than 100 characters', async () => {
      await request(app.getHttpServer()).get(`/products?search=${'a'.repeat(101)}`).expect(400);
      await request(app.getHttpServer()).get(`/products?search=${'a'.repeat(100)}`).expect(200);
    });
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
});
