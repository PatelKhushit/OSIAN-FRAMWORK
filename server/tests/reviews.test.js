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

test('review moderation flow updates the tool rating stats', async () => {
  const { accessToken: adminToken } = await registerAndLogin({ username: 'admin', email: 'admin@example.com', role: ROLES.ADMIN });
  const category = await createCategory(adminToken);
  const tool = await createTool(adminToken, category._id);

  const { accessToken: userToken } = await registerAndLogin({ username: 'reviewer', email: 'reviewer@example.com' });

  const createRes = await request(app)
    .post(`/api/tools/${tool._id}/reviews`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ rating: 4, comment: 'Pretty good' });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.status, 'pending');

  const beforeApproval = await request(app).get(`/api/tools/${tool.slug}`);
  assert.equal(beforeApproval.body.data.avgRating, 0);

  const reviewId = createRes.body.data._id;
  const approveRes = await request(app).put(`/api/reviews/${reviewId}/approve`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(approveRes.status, 200);

  const afterApproval = await request(app).get(`/api/tools/${tool.slug}`);
  assert.equal(afterApproval.body.data.avgRating, 4);
  assert.equal(afterApproval.body.data.reviewCount, 1);

  const rejectRes = await request(app).put(`/api/reviews/${reviewId}/reject`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(rejectRes.status, 200);

  const afterReject = await request(app).get(`/api/tools/${tool.slug}`);
  assert.equal(afterReject.body.data.avgRating, 0);
  assert.equal(afterReject.body.data.reviewCount, 0);
});

test('a user resubmitting a review upserts rather than duplicates', async () => {
  const { accessToken: adminToken } = await registerAndLogin({ username: 'admin2', email: 'admin2@example.com', role: ROLES.ADMIN });
  const category = await createCategory(adminToken);
  const tool = await createTool(adminToken, category._id);
  const { accessToken: userToken } = await registerAndLogin({ username: 'reviewer2', email: 'reviewer2@example.com' });

  await request(app).post(`/api/tools/${tool._id}/reviews`).set('Authorization', `Bearer ${userToken}`).send({ rating: 2 });
  const second = await request(app).post(`/api/tools/${tool._id}/reviews`).set('Authorization', `Bearer ${userToken}`).send({ rating: 5 });

  assert.equal(second.status, 201);
  assert.equal(second.body.data.rating, 5);

  const listRes = await request(app).get('/api/reviews').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(listRes.body.data.length, 1);
});

test('a user can list only their own reviews via /api/reviews/me', async () => {
  const { accessToken: adminToken } = await registerAndLogin({ username: 'admin4', email: 'admin4@example.com', role: ROLES.ADMIN });
  const category = await createCategory(adminToken);
  const toolA = await createTool(adminToken, category._id, { name: 'Tool A' });
  const toolB = await createTool(adminToken, category._id, { name: 'Tool B' });

  const { accessToken: userToken } = await registerAndLogin({ username: 'reviewer4', email: 'reviewer4@example.com' });
  const { accessToken: otherToken } = await registerAndLogin({ username: 'reviewer5', email: 'reviewer5@example.com' });

  await request(app).post(`/api/tools/${toolA._id}/reviews`).set('Authorization', `Bearer ${userToken}`).send({ rating: 3 });
  await request(app).post(`/api/tools/${toolB._id}/reviews`).set('Authorization', `Bearer ${userToken}`).send({ rating: 4 });
  await request(app).post(`/api/tools/${toolA._id}/reviews`).set('Authorization', `Bearer ${otherToken}`).send({ rating: 5 });

  const mineRes = await request(app).get('/api/reviews/me').set('Authorization', `Bearer ${userToken}`);
  assert.equal(mineRes.status, 200);
  assert.equal(mineRes.body.data.length, 2);
  assert.ok(mineRes.body.data.every((r) => r.tool));
});

test('users cannot approve their own reviews (not an admin)', async () => {
  const { accessToken: adminToken } = await registerAndLogin({ username: 'admin3', email: 'admin3@example.com', role: ROLES.ADMIN });
  const category = await createCategory(adminToken);
  const tool = await createTool(adminToken, category._id);
  const { accessToken: userToken } = await registerAndLogin({ username: 'reviewer3', email: 'reviewer3@example.com' });

  const createRes = await request(app)
    .post(`/api/tools/${tool._id}/reviews`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ rating: 3 });

  const approveRes = await request(app)
    .put(`/api/reviews/${createRes.body.data._id}/approve`)
    .set('Authorization', `Bearer ${userToken}`);
  assert.equal(approveRes.status, 403);
});
