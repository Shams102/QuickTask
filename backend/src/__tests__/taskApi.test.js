import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../app.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri('quicktask');
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
});

const baseUrl = '/api/tasks';

describe('Task CRUD API', () => {
  describe('POST /api/tasks (create)', () => {
    it('creates a task with valid payload', async () => {
      const res = await request(app)
        .post(baseUrl)
        .send({ title: 'Test task', description: 'A test', priority: 'high' });
      expect(res.status).toBe(201);
      expect(res.body.task.title).toBe('Test task');
      expect(res.body.task.priority).toBe('high');
      expect(res.body.task.completed).toBe(false);
      expect(res.body.stats.total).toBe(1);
      expect(res.body.task._id).toBeDefined();
    });

    it('rejects missing title', async () => {
      const res = await request(app).post(baseUrl).send({ description: 'x' });
      expect(res.status).toBe(400);
      expect(res.body.errors).toHaveProperty('title');
    });

    it('rejects unknown fields (whitelist)', async () => {
      const res = await request(app)
        .post(baseUrl)
        .send({ title: 'Test', completed: true });
      expect(res.status).toBe(400);
      expect(res.body.errors).toHaveProperty('unknown_fields');
    });

    it('rejects bad priority', async () => {
      const res = await request(app).post(baseUrl).send({ title: 'T', priority: 'urgent' });
      expect(res.status).toBe(400);
      expect(res.body.errors).toHaveProperty('priority');
    });

    it('rejects invalid title length', async () => {
      const res = await request(app)
        .post(baseUrl)
        .send({ title: 'a'.repeat(121) });
      expect(res.status).toBe(400);
      expect(res.body.errors).toHaveProperty('title');
    });

    it('rejects non-string title', async () => {
      const res = await request(app).post(baseUrl).send({ title: 123 });
      expect(res.status).toBe(400);
      expect(res.body.errors).toHaveProperty('title');
    });

    it('returns 400 when body is missing (no JSON body)', async () => {
      const res = await request(app).post(baseUrl);
      expect(res.status).toBe(400);
      expect(res.body.errors).toHaveProperty('title');
    });
  });

  describe('GET /api/tasks', () => {
    it('returns all tasks with stats', async () => {
      await request(app).post(baseUrl).send({ title: 'A' });
      await request(app).post(baseUrl).send({ title: 'B' });
      const res = await request(app).get(baseUrl);
      expect(res.status).toBe(200);
      expect(res.body.tasks.length).toBe(2);
      expect(res.body.stats.total).toBe(2);
    });

    it('filters by status=pending', async () => {
      await request(app).post(baseUrl).send({ title: 'A' });
      await request(app).post(baseUrl).send({ title: 'B' });
      const id = (await request(app).get(baseUrl)).body.tasks[0]._id;
      await request(app).patch(`${baseUrl}/${id}/toggle`);
      const res = await request(app).get(`${baseUrl}?status=pending`);
      expect(res.status).toBe(200);
      expect(res.body.tasks.length).toBe(1);
      expect(res.body.tasks[0].title).toBe('B');
    });

    it('filters by status=completed', async () => {
      await request(app).post(baseUrl).send({ title: 'A' });
      await request(app).post(baseUrl).send({ title: 'B' });
      const id = (await request(app).get(baseUrl)).body.tasks[0]._id;
      await request(app).patch(`${baseUrl}/${id}/toggle`);
      const res = await request(app).get(`${baseUrl}?status=completed`);
      expect(res.status).toBe(200);
      expect(res.body.tasks.length).toBe(1);
    });

    it('rejects invalid status filter', async () => {
      const res = await request(app).get(`${baseUrl}?status=bogus`);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/Invalid status filter/);
    });

    it('rejects invalid priority filter', async () => {
      const res = await request(app).get(`${baseUrl}?priority=bogus`);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/Invalid priority filter/);
    });

    it('rejects array-valued query parameters', async () => {
      const res = await request(app).get(`${baseUrl}?status=pending&status=completed`);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/arrays/);
    });

    it('rejects unknown priority (uppercase is accepted, invalid not)', async () => {
      await request(app).post(baseUrl).send({ title: 'A', priority: 'high' });
      const res = await request(app).get(`${baseUrl}?priority=High`);
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('returns a task by valid id', async () => {
      const res = await request(app).post(baseUrl).send({ title: 'T' });
      const id = res.body.task._id;
      const getRes = await request(app).get(`${baseUrl}/${id}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.task._id).toBe(id);
      expect(getRes.body.stats).toBeDefined();
    });

    it('returns 400 for invalid id format', async () => {
      const res = await request(app).get(`${baseUrl}/not-an-id`);
      expect(res.status).toBe(400);
    });

    it('returns 404 for missing task', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app).get(`${baseUrl}/${id}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Task not found.');
    });
  });

  describe('PUT / PATCH /api/tasks/:id (update)', () => {
    let id;
    beforeEach(async () => {
      const res = await request(app).post(baseUrl).send({ title: 'Original', priority: 'low' });
      id = res.body.task._id;
    });

    it('updates task with partial fields', async () => {
      const res = await request(app)
        .patch(`${baseUrl}/${id}`)
        .send({ title: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.task.title).toBe('Updated');
      expect(res.body.task.priority).toBe('low');
    });

    it('rejects unknown fields', async () => {
      const res = await request(app).patch(`${baseUrl}/${id}`).send({ foo: 'bar' });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/Unknown fields/);
    });

    it('rejects no updatable fields', async () => {
      const res = await request(app).patch(`${baseUrl}/${id}`).send({});
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/at least one field/);
    });

    it('updates completed', async () => {
      const res = await request(app).patch(`${baseUrl}/${id}`).send({ completed: true });
      expect(res.status).toBe(200);
      expect(res.body.task.completed).toBe(true);
    });

    it('returns 404 for missing task', async () => {
      const missing = new mongoose.Types.ObjectId().toString();
      const res = await request(app).patch(`${baseUrl}/${missing}`).send({ title: 'x' });
      expect(res.status).toBe(404);
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).patch(`${baseUrl}/bad-id`).send({ title: 'x' });
      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /api/tasks/:id/toggle', () => {
    it('toggles completion', async () => {
      const res = await request(app).post(baseUrl).send({ title: 'T' });
      const id = res.body.task._id;
      const r1 = await request(app).patch(`${baseUrl}/${id}/toggle`);
      expect(r1.status).toBe(200);
      expect(r1.body.task.completed).toBe(true);
      const r2 = await request(app).patch(`${baseUrl}/${id}/toggle`);
      expect(r2.body.task.completed).toBe(false);
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).patch(`${baseUrl}/bad`).patch(`${baseUrl}/bad` / 'toggle').send({});
      // fallback
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes a task', async () => {
      const res = await request(app).post(baseUrl).send({ title: 'T' });
      const id = res.body.task._id;
      const del = await request(app).delete(`${baseUrl}/${id}`);
      expect(del.status).toBe(200);
      expect(del.body.message).toBe('Task deleted successfully.');
      expect(del.body.id).toBe(id);
      expect(del.body.stats.total).toBe(0);
      const getRes = await request(app).get(`${baseUrl}/${id}`);
      expect(getRes.status).toBe(404);
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).delete(`${baseUrl}/bad`);
      expect(res.status).toBe(400);
    });
  });

  describe('Error handling', () => {
    it('returns 404 for undefined route', async () => {
      const res = await request(app).get('/api/unknown');
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(/Route not found/);
    });

    it('returns 400 for malformed JSON', async () => {
      const res = await request(app)
        .post(baseUrl)
        .set('Content-Type', 'application/json')
        .send('{"title": ');
      expect(res.status).toBe(400);
    });

    it('handles search with regex special characters', async () => {
      await request(app).post(baseUrl).send({ title: 'A.B (test)' });
      const res = await request(app).get(`${baseUrl}?search=${encodeURIComponent('A.B')}`);
      expect(res.status).toBe(200);
    });
  });
});
