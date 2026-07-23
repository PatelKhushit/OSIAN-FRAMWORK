import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import { connect, clearDatabase, closeDatabase } from './setup/testDb.js';
import { registerAndLogin, createCategory, createTool } from './setup/helpers.js';
import { ROLES } from '../config/constants.js';

before(connect);
beforeEach(clearDatabase);
after(closeDatabase);

test('anyone can list categories', async () => {
  const res = await request(app).get('/api/categories');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.data));
});

test('creating a category auto-generates a slug', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin', email: 'admin@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken, { name: 'Dark Web Resources' });
  assert.equal(category.slug, 'dark-web-resources');
});

test('deleting a category with associated tools is blocked with 409', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin2', email: 'admin2@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken, { name: 'Blocked Category' });
  await createTool(accessToken, category._id);

  const res = await request(app).delete(`/api/categories/${category._id}`).set('Authorization', `Bearer ${accessToken}`);
  assert.equal(res.status, 409);
});

test('deleting an empty category succeeds', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin3', email: 'admin3@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken, { name: 'Empty Category' });

  const res = await request(app).delete(`/api/categories/${category._id}`).set('Authorization', `Bearer ${accessToken}`);
  assert.equal(res.status, 200);
});
