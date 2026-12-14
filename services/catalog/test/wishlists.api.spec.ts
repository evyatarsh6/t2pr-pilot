import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

const ids = (body: { items: { id: string }[] }) => body.items.map((p) => p.id);

describe('catalog wishlists API', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET returns an empty wishlist', async () => {
    await request(app.getHttpServer())
      .get('/wishlists/dana@example.com')
      .expect(200, { email: 'dana@example.com', items: [] });
  });

  it('POST adds a product', async () => {
    const res = await request(app.getHttpServer())
      .post('/wishlists/dana@example.com/items')
      .send({ productId: 'p-3' })
      .expect(200);
    expect(res.body.email).toBe('dana@example.com');
    expect(ids(res.body)).toEqual(['p-3']);
    expect(res.body.items[0].name).toBe('Ceramic mug');
    const again = await request(app.getHttpServer()).get('/wishlists/dana@example.com').expect(200);
    expect(ids(again.body)).toEqual(['p-3']);
  });

  it('POST twice does not duplicate', async () => {
    const server = app.getHttpServer();
    await request(server).post('/wishlists/dana@example.com/items').send({ productId: 'p-3' }).expect(200);
    const res = await request(server).post('/wishlists/dana@example.com/items').send({ productId: 'p-3' }).expect(200);
    expect(ids(res.body)).toEqual(['p-3']);
  });

  it('POST answers 404 for an unknown product', async () => {
    await request(app.getHttpServer())
      .post('/wishlists/dana@example.com/items')
      .send({ productId: 'p-999' })
      .expect(404);
  });

  it('POST answers 400 without a productId', async () => {
    await request(app.getHttpServer()).post('/wishlists/dana@example.com/items').send({}).expect(400);
  });

  it('DELETE removes a product', async () => {
    const server = app.getHttpServer();
    await request(server).post('/wishlists/dana@example.com/items').send({ productId: 'p-1' }).expect(200);
    await request(server).post('/wishlists/dana@example.com/items').send({ productId: 'p-3' }).expect(200);
    const res = await request(server).delete('/wishlists/dana@example.com/items/p-1').expect(200);
    expect(ids(res.body)).toEqual(['p-3']);
  });

  it('DELETE answers 404 for a product not in the list', async () => {
    await request(app.getHttpServer()).delete('/wishlists/dana@example.com/items/p-2').expect(404);
  });

  it('answers 400 for an invalid email', async () => {
    const server = app.getHttpServer();
    await request(server).get('/wishlists/not-an-email').expect(400);
    await request(server).post('/wishlists/not-an-email/items').send({ productId: 'p-1' }).expect(400);
    await request(server).delete('/wishlists/not-an-email/items/p-1').expect(400);
  });

  it('compares emails case-insensitively', async () => {
    const server = app.getHttpServer();
    const added = await request(server).post('/wishlists/Dana@Example.COM/items').send({ productId: 'p-1' }).expect(200);
    expect(added.body.email).toBe('dana@example.com');
    const got = await request(server).get('/wishlists/dana@example.com').expect(200);
    expect(ids(got.body)).toEqual(['p-1']);
    const removed = await request(server).delete('/wishlists/DANA@example.com/items/p-1').expect(200);
    expect(removed.body.items).toEqual([]);
  });
});
