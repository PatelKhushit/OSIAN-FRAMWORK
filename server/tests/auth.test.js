import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import { connect, clearDatabase, closeDatabase } from './setup/testDb.js';

before(connect);
beforeEach(clearDatabase);
after(closeDatabase);

test('register creates a new user', async () => {
  const res = await request(app).post('/api/auth/register').send({
    username: 'alice',
    email: 'alice@example.com',
    password: 'secret123',
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.user.username, 'alice');
  assert.equal(res.body.data.user.password, undefined);
});

test('register rejects a duplicate username or email', async () => {
  await request(app).post('/api/auth/register').send({ username: 'bob', email: 'bob@example.com', password: 'secret123' });
  const res = await request(app).post('/api/auth/register').send({ username: 'bob', email: 'other@example.com', password: 'secret123' });
  assert.equal(res.status, 409);
});

test('login issues an access token and a refresh cookie', async () => {
  await request(app).post('/api/auth/register').send({ username: 'carol', email: 'carol@example.com', password: 'secret123' });
  const res = await request(app).post('/api/auth/login').send({ emailOrUsername: 'carol', password: 'secret123' });

  assert.equal(res.status, 200);
  assert.ok(res.body.data.accessToken);
  const cookies = res.headers['set-cookie'] || [];
  assert.ok(cookies.some((c) => c.startsWith('refreshToken=')));
});

test('login rejects an invalid password', async () => {
  await request(app).post('/api/auth/register').send({ username: 'dave', email: 'dave@example.com', password: 'secret123' });
  const res = await request(app).post('/api/auth/login').send({ emailOrUsername: 'dave', password: 'wrongpass' });
  assert.equal(res.status, 401);
});

test('refresh rotates the token and invalidates the previous one', async () => {
  await request(app).post('/api/auth/register').send({ username: 'erin', email: 'erin@example.com', password: 'secret123' });
  const loginRes = await request(app).post('/api/auth/login').send({ emailOrUsername: 'erin', password: 'secret123' });
  const cookie = loginRes.headers['set-cookie'][0];

  const refreshRes = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
  assert.equal(refreshRes.status, 200);
  assert.ok(refreshRes.body.data.accessToken);

  const reuseRes = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
  assert.equal(reuseRes.status, 401);
});

test('logout revokes the refresh token', async () => {
  await request(app).post('/api/auth/register').send({ username: 'frank', email: 'frank@example.com', password: 'secret123' });
  const loginRes = await request(app).post('/api/auth/login').send({ emailOrUsername: 'frank', password: 'secret123' });
  const cookie = loginRes.headers['set-cookie'][0];

  const logoutRes = await request(app).post('/api/auth/logout').set('Cookie', cookie);
  assert.equal(logoutRes.status, 200);

  const refreshRes = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
  assert.equal(refreshRes.status, 401);
});

test('protected routes reject requests with no token', async () => {
  const res = await request(app).get('/api/users/me');
  assert.equal(res.status, 401);
});
