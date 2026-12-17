import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('Health endpoint', () => {
  it('returns service health', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, service: 'livescore-api' });
  });
});

describe('API routing', () => {
  it('returns a consistent 404 response', async () => {
    const response = await request(app).get('/not-a-route');
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});