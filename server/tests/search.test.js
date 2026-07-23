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

test('typeahead search matches on a prefix, not just whole words', async () => {
  const { accessToken } = await registerAndLogin({ username: 'admin', email: 'admin@example.com', role: ROLES.ADMIN });
  const category = await createCategory(accessToken, { name: 'Reconnaissance' });
  await createTool(accessToken, category._id, { name: 'Maltego' });
  await createTool(accessToken, category._id, { name: 'Shodan' });

  const res = await request(app).get('/api/search').query({ q: 'mal' });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.tools.length, 1);
  assert.equal(res.body.data.tools[0].name, 'Maltego');
});

test('typeahead search returns empty results for an empty query', async () => {
  const res = await request(app).get('/api/search').query({ q: '' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data, { tools: [], categories: [] });
});
