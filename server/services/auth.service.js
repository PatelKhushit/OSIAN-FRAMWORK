import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

function makeHex(bytes) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), username: user.username, role: user.role },
    env.JWT_SECRET,
    { expiresIn: `${env.ACCESS_TOKEN_TTL_MINUTES}m` }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export async function issueRefreshToken(user, meta = {}) {
  const tokenId = makeHex(8);
  const secret = makeHex(24);
  const tokenHash = await bcrypt.hash(secret, env.BCRYPT_ROUNDS);
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    tokenId,
    tokenHash,
    user: user._id,
    expiresAt,
    userAgent: meta.userAgent || '',
    ip: meta.ip || '',
  });

  return { token: `${tokenId}.${secret}`, expiresAt };
}

// Re-fetches the live user on every verification so a role change or
// deactivation takes effect immediately, not just after the token expires.
export async function verifyRefreshToken(tokenString) {
  if (!tokenString || typeof tokenString !== 'string') return null;
  const [tokenId, secret] = tokenString.split('.');
  if (!tokenId || !secret) return null;

  const record = await RefreshToken.findOne({ tokenId });
  if (!record) return null;
  if (record.revoked) return null;
  if (record.expiresAt < new Date()) return null;

  const isValid = await bcrypt.compare(secret, record.tokenHash);
  if (!isValid) return null;

  const user = await User.findById(record.user);
  if (!user || !user.isActive) return null;

  return { record, user };
}

export async function rotateRefreshToken(tokenString, meta = {}) {
  const verified = await verifyRefreshToken(tokenString);
  if (!verified) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const { record, user } = verified;
  const { token: newToken, expiresAt } = await issueRefreshToken(user, meta);
  const newTokenId = newToken.split('.')[0];

  record.revoked = true;
  record.replacedByTokenId = newTokenId;
  await record.save();

  return { token: newToken, expiresAt, user };
}

export async function revokeRefreshToken(tokenString) {
  if (!tokenString) return false;
  const [tokenId] = tokenString.split('.');
  if (!tokenId) return false;

  const result = await RefreshToken.updateOne({ tokenId }, { $set: { revoked: true } });
  return result.modifiedCount > 0;
}

export async function revokeAllRefreshTokensForUser(userId) {
  await RefreshToken.updateMany({ user: userId, revoked: false }, { $set: { revoked: true } });
}

export default {
  signAccessToken,
  verifyAccessToken,
  issueRefreshToken,
  verifyRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllRefreshTokensForUser,
};
