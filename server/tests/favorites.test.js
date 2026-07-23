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

test('users can favorite and unfavorite a tool', async () => {
  const { accessToken: adminToken } = await registerAndLogin({ username: 'admin', email: 'admin@example.com', role: ROLES.ADMIN });
  const category = await createCategory(adminToken);
  const tool = await createTool(adminToken, category._id);

  const { accessToken: userToken } = await registerAndLogin({ username: 'fanuser', email: 'fanuser@example.com' });

  const addRes = await request(app).post(`/api/favorites/${tool._id}`).set('Authorization', `Bearer ${userToken}`);
  assert.equal(addRes.status, 201);

  const dupRes = await request(app).post(`/api/favorites/${tool._id}`).set('Authorization', `Bearer ${userToken}`);
  assert.equal(dupRes.status, 409);

  const listRes = await request(app).get('/api/favorites').set('Authorization', `Bearer ${userToken}`);
  assert.equal(listRes.body.data.length, 1);

  const toolRes = await request(app).get(`/api/tools/${tool.slug}`);
  assert.equal(toolRes.body.data.favoriteCount, 1);

  const removeRes = await request(app).delete(`/api/favorites/${tool._id}`).set('Authorization', `Bearer ${userToken}`);
  assert.equal(removeRes.status, 200);

  const listAfter = await request(app).get('/api/favorites').set('Authorization', `Bearer ${userToken}`);
  assert.equal(listAfter.body.data.length, 0);
});

test('favorites require authentication', async () => {
  const res = await request(app).get('/api/favorites');
  assert.equal(res.status, 401);
});
