import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import { connect, clearDatabase, closeDatabase } from './setup/testDb.js';
import { registerAndLogin } from './setup/helpers.js';

before(connect);
beforeEach(clearDatabase);
after(closeDatabase);

const ADMIN_ROUTES = [
  { method: 'post', path: '/api/categories' },
  { method: 'post', path: '/api/tools' },
  { method: 'get', path: '/api/users' },
  { method: 'get', path: '/api/analytics/overview' },
  { method: 'get', path: '/api/analytics/tools' },
  { method: 'get', path: '/api/analytics/users' },
  { method: 'get', path: '/api/logs' },
  { method: 'get', path: '/api/reviews' },
  { method: 'post', path: '/api/premium-services' },
  { method: 'put', path: '/api/users/000000000000000000000000/password' },
];

test('admin-only routes reject non-admin users with 403', async () => {
  const { accessToken } = await registerAndLogin({ username: 'plainuser', email: 'plainuser@example.com' });

  for (const route of ADMIN_ROUTES) {
    const res = await request(app)[route.method](route.path).set('Authorization', `Bearer ${accessToken}`).send({});
    assert.equal(res.status, 403, `${route.method.toUpperCase()} ${route.path} should be 403 for a non-admin`);
  }
});

test('admin-only routes reject unauthenticated requests with 401', async () => {
  for (const route of ADMIN_ROUTES) {
    const res = await request(app)[route.method](route.path).send({});
    assert.equal(res.status, 401, `${route.method.toUpperCase()} ${route.path} should be 401 when unauthenticated`);
  }
});

test('an admin cannot demote or deactivate their own account', async () => {
  const { accessToken, user } = await registerAndLogin({ username: 'selfadmin', email: 'selfadmin@example.com', role: 'admin' });

  const res = await request(app)
    .put(`/api/users/${user.id}`)
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ isActive: false });
  assert.equal(res.status, 400);
});

test('an admin can reset a user password, and the old password stops working', async () => {
  const { accessToken: adminToken } = await registerAndLogin({ username: 'resetadmin', email: 'resetadmin@example.com', role: 'admin' });
  const { user: target } = await registerAndLogin({ username: 'targetuser', email: 'targetuser@example.com', password: 'oldpassword' });

  const resetRes = await request(app)
    .put(`/api/users/${target.id}/password`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ newPassword: 'brandnewpassword' });
  assert.equal(resetRes.status, 200);

  const oldLogin = await request(app).post('/api/auth/login').send({ emailOrUsername: 'targetuser', password: 'oldpassword' });
  assert.equal(oldLogin.status, 401);

  const newLogin = await request(app).post('/api/auth/login').send({ emailOrUsername: 'targetuser', password: 'brandnewpassword' });
  assert.equal(newLogin.status, 200);
});

test('resetting a password rejects one shorter than 6 characters', async () => {
  const { accessToken: adminToken } = await registerAndLogin({ username: 'resetadmin2', email: 'resetadmin2@example.com', role: 'admin' });
  const { user: target } = await registerAndLogin({ username: 'targetuser2', email: 'targetuser2@example.com' });

  const res = await request(app)
    .put(`/api/users/${target.id}/password`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ newPassword: '123' });
  assert.equal(res.status, 400);
});
