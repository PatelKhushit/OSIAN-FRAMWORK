import request from 'supertest';
import app from '../../app.js';
import { User } from '../../models/User.js';
import { ROLES } from '../../config/constants.js';

export async function registerAndLogin({ username, email, password = 'secret123', role } = {}) {
  await request(app).post('/api/auth/register').send({ username, email, password });
  if (role === ROLES.ADMIN) {
    await User.updateOne({ username }, { $set: { role: ROLES.ADMIN } });
  }
  const res = await request(app).post('/api/auth/login').send({ emailOrUsername: username, password });
  return {
    accessToken: res.body.data.accessToken,
    user: res.body.data.user,
    cookie: res.headers['set-cookie'][0],
  };
}

export async function createCategory(accessToken, overrides = {}) {
  const res = await request(app)
    .post('/api/categories')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ name: 'Search Engines', description: 'OSINT search engines', ...overrides });
  return res.body.data;
}

export async function createTool(accessToken, categoryId, overrides = {}) {
  const res = await request(app)
    .post('/api/tools')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({
      name: 'Test Tool',
      description: 'A sufficiently long description for validation purposes.',
      link: 'https://example.com',
      category: categoryId,
      pricingType: 'Free',
      ...overrides,
    });
  return res.body.data;
}

export default { registerAndLogin, createCategory, createTool };
