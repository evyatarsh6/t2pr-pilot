import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

const mug = { id: 'p-3', name: 'Ceramic mug', description: '350 ml, dishwasher safe.', priceCents: 1450, stock: 100 };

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

  it('GET /wishlists/:email returns an empty list for a new email', async () => {
    await request(app.getHttpServer())
      .get('/wishlists/dana@example.com')
      .expect(200, { email: 'dana@example.com', items: [] });
  });

  it('POST /wishlists/:email/items adds a product', async () => {
    await request(app.getHttpServer())
      .post('/wishlists/dana@example.com/items')
      .send({ productId: 'p-3' })
      .expect(200, { email: 'dana@example.com', items: [mug] });
  });

  it('adding a product twice keeps one entry', async () => {
    const server = app.getHttpServer();
    await request(server).post('/wishlists/dana@example.com/items').send({ productId: 'p-3' }).expect(200);
    await request(server)
      .post('/wishlists/dana@example.com/items')
      .send({ productId: 'p-3' })
      .expect(200, { email: 'dana@example.com', items: [mug] });
  });

  it('adding an unknown product answers 404', async () => {
    const server = app.getHttpServer();
    await request(server).post('/wishlists/dana@example.com/items').send({ productId: 'p-999' }).expect(404);
    await request(server).get('/wishlists/dana@example.com').expect(200, { email: 'dana@example.com', items: [] });
  });

  it('DELETE removes a product', async () => {
    const server = app.getHttpServer();
    await request(server).post('/wishlists/dana@example.com/items').send({ productId: 'p-3' }).expect(200);
    await request(server)
      .delete('/wishlists/dana@example.com/items/p-3')
      .expect(200, { email: 'dana@example.com', items: [] });
  });

  it('DELETE of a product not in the list answers 404', async () => {
    const res = await request(app.getHttpServer()).delete('/wishlists/dana@example.com/items/p-1').expect(404);
    expect(res.body.message).toBe('Product p-1 is not in the wishlist of dana@example.com');
  });

  it('an invalid email answers 400 on every route', async () => {
    const server = app.getHttpServer();
    await request(server).get('/wishlists/not-an-email').expect(400);
    await request(server).post('/wishlists/not-an-email/items').send({ productId: 'p-3' }).expect(400);
    await request(server).delete('/wishlists/not-an-email/items/p-3').expect(400);
  });

  it('emails are compared case-insensitively', async () => {
    const server = app.getHttpServer();
    const res = await request(server).post('/wishlists/Dana@Example.com/items').send({ productId: 'p-3' }).expect(200);
    expect(res.body.email).toBe('dana@example.com');
    await request(server).get('/wishlists/dana@example.com').expect(200, { email: 'dana@example.com', items: [mug] });
  });
});
