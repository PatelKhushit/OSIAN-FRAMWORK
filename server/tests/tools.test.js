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

test('public users can list tools without auth', async () => {
  const res = await request(app).get('/api/tools');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.data));
  assert.ok(res.body.pagination);
});

test('non-admins cannot create tools', async () => {
  const { accessToken } = await registerAndLogin({ username: 'user1', email: 'user1@example.com' });
  const res = await request(app).post('/api/tools').set('Authorization', `Bearer ${accessToken}`).send({});
  assert.equal(res.status, 403);
});

test('admins can create, update, and delete a tool', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin1', email: 'admin1@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken);

  const created = await createTool(accessToken, category._id);
  assert.equal(created.name, 'Test Tool');
  assert.equal(created.pricingType, 'Free');
  assert.equal(created.slug, 'test-tool');

  const updateRes = await request(app)
    .put(`/api/tools/${created._id}`)
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ name: 'Updated Tool' });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.name, 'Updated Tool');

  const deleteRes = await request(app).delete(`/api/tools/${created._id}`).set('Authorization', `Bearer ${accessToken}`);
  assert.equal(deleteRes.status, 200);

  const getRes = await request(app).get(`/api/tools/${created.slug}`);
  assert.equal(getRes.status, 404);
});

test('creating a tool keeps the category tool count in sync', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin4', email: 'admin4@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken);
  await createTool(accessToken, category._id);

  const res = await request(app).get(`/api/categories/${category.slug}`);
  assert.equal(res.body.data.category.toolCount, 1);
});

test('the search/filter/sort/pagination contract behaves as specified', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin2', email: 'admin2@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken, { name: 'Threat Intel' });

  await createTool(accessToken, category._id, { name: 'Alpha Tool', pricingType: 'Free' });
  await createTool(accessToken, category._id, { name: 'Beta Tool', pricingType: 'Paid' });
  await createTool(accessToken, category._id, { name: 'Gamma Tool', pricingType: 'Open Source' });

  const alphabetical = await request(app).get('/api/tools').query({ sort: 'alphabetical' });
  assert.equal(alphabetical.body.data[0].name, 'Alpha Tool');

  const filtered = await request(app).get('/api/tools').query({ pricingType: 'Paid' });
  assert.equal(filtered.body.data.length, 1);
  assert.equal(filtered.body.data[0].name, 'Beta Tool');

  const searched = await request(app).get('/api/tools').query({ search: 'Gamma' });
  assert.equal(searched.body.data.length, 1);
  assert.equal(searched.body.data[0].name, 'Gamma Tool');

  const paged = await request(app).get('/api/tools').query({ limit: 2, page: 1 });
  assert.equal(paged.body.data.length, 2);
  assert.equal(paged.body.pagination.totalItems, 3);
  assert.equal(paged.body.pagination.totalPages, 2);
});

test('visiting a tool increments its click count', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin5', email: 'admin5@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken);
  const tool = await createTool(accessToken, category._id);

  await request(app).post(`/api/tools/${tool._id}/visit`);
  await request(app).post(`/api/tools/${tool._id}/visit`);

  const res = await request(app).get(`/api/tools/${tool.slug}`);
  assert.equal(res.body.data.clickCount, 2);
});
