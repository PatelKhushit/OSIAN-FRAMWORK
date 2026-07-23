import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { writeLog } from '../services/log.service.js';
import {
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllRefreshTokensForUser,
} from '../services/auth.service.js';

function setRefreshCookie(res, token, expiresAt) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: env.IS_PRODUCTION,
    sameSite: env.COOKIE_SAMESITE,
    expires: expiresAt,
    path: '/',
  });
}

function clearRefreshCookie(res) {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: env.IS_PRODUCTION,
    sameSite: env.COOKIE_SAMESITE,
    path: '/',
  });
}

function tokenMeta(req) {
  return { userAgent: req.headers['user-agent'] || '', ip: req.ip };
}

export const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  const existing = await User.findOne({ $or: [{ username }, { email: email.toLowerCase() }] });
  if (existing) {
    throw ApiError.conflict('A user with that username or email already exists');
  }

  const user = await User.create({ username, email, password });
  await writeLog({ action: LOG_ACTIONS.AUTH_REGISTER, user: user._id, req, message: `New user registered: ${username}` });

  res.status(201).json({ success: true, data: { user: user.toSafeObject() } });
});

export const login = asyncHandler(async (req, res) => {
  const { emailOrUsername, password } = req.body;

  const user = await User.findOne({
    $or: [{ username: emailOrUsername }, { email: emailOrUsername.toLowerCase() }],
  }).select('+password');

  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    await writeLog({ level: 'warn', action: LOG_ACTIONS.AUTH_LOGIN_FAILED, req, message: `Failed login attempt for "${emailOrUsername}"` });
    throw ApiError.unauthorized('Invalid credentials');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = signAccessToken(user);
  const { token: refreshToken, expiresAt } = await issueRefreshToken(user, tokenMeta(req));
  setRefreshCookie(res, refreshToken, expiresAt);

  await writeLog({ action: LOG_ACTIONS.AUTH_LOGIN, user: user._id, req });

  res.json({ success: true, data: { user: user.toSafeObject(), accessToken } });
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.refreshToken;
  if (!incomingToken) {
    throw ApiError.unauthorized('No refresh token provided');
  }

  const { token: newToken, expiresAt, user } = await rotateRefreshToken(incomingToken, tokenMeta(req));
  setRefreshCookie(res, newToken, expiresAt);

  const accessToken = signAccessToken(user);
  res.json({ success: true, data: { user: user.toSafeObject(), accessToken } });
});

export const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.refreshToken;
  if (incomingToken) {
    await revokeRefreshToken(incomingToken);
  }
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Logged out' });
});

export const logoutAll = asyncHandler(async (req, res) => {
  await revokeAllRefreshTokensForUser(req.user._id);
  clearRefreshCookie(res);
  await writeLog({ action: LOG_ACTIONS.AUTH_LOGOUT_ALL, user: req.user._id, req });
  res.json({ success: true, message: 'Logged out from all devices' });
});

export default { register, login, refresh, logout, logoutAll };
