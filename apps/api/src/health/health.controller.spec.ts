import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../app.module';

describe('HealthController', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // T-0.4 GET /api/health retourne 200 avec { status: "ok", version: "0.0.0" }
  it('T-0.4 GET /api/health retourne 200 avec status ok et version', async () => {
    const response = await request(app.getHttpServer() as App).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      version: '0.0.0',
    });
  });

  // T-0.5 GET /api/health retourne un Content-Type application/json
  it('T-0.5 GET /api/health retourne Content-Type application/json', async () => {
    const response = await request(app.getHttpServer() as App).get('/api/health');
    expect(response.headers['content-type']).toMatch(/application\/json/);
  });

  // T-0.6 GET /route-inexistante retourne 404
  it('T-0.6 GET /api/route-inexistante retourne 404', async () => {
    const response = await request(app.getHttpServer() as App).get('/api/route-inexistante');
    expect(response.status).toBe(404);
  });
});
