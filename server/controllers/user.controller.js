import { User } from '../models/User.js';
import { ROLES, LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { writeLog } from '../services/log.service.js';
import { revokeAllRefreshTokensForUser } from '../services/auth.service.js';

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeObject() } });
});

export const updateMe = asyncHandler(async (req, res) => {
  const { email, bio, avatarUrl } = req.body;

  if (email && email.toLowerCase() !== req.user.email) {
    const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } });
    if (existing) throw ApiError.conflict('That email is already in use');
    req.user.email = email;
  }
  if (bio !== undefined) req.user.bio = bio;
  if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;

  await req.user.save();
  res.json({ success: true, data: { user: req.user.toSafeObject() } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  await revokeAllRefreshTokensForUser(user._id);

  res.json({ success: true, message: 'Password updated. Please sign in again on other devices.' });
});

export const deactivateMe = asyncHandler(async (req, res) => {
  req.user.isActive = false;
  await req.user.save();
  await revokeAllRefreshTokensForUser(req.user._id);
  await writeLog({ action: LOG_ACTIONS.USER_DEACTIVATE, user: req.user._id, req, message: 'User deactivated own account' });

  res.clearCookie('refreshToken', { path: '/' });
  res.json({ success: true, message: 'Account deactivated' });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, role, isActive } = req.query;

  const filter = {};
  if (search) {
    filter.$or = [
      { username: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [users, totalItems] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: users.map((u) => u.toSafeObject()),
    pagination: buildPaginationMeta({ page, limit, totalItems }),
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: { user: user.toSafeObject() } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive, email } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  if (user._id.equals(req.user._id) && (role === ROLES.USER || isActive === false)) {
    throw ApiError.badRequest('You cannot demote or deactivate your own admin account');
  }

  let shouldRevokeSessions = false;

  if (role !== undefined && role !== user.role) {
    user.role = role;
    shouldRevokeSessions = true;
    await writeLog({ action: LOG_ACTIONS.USER_ROLE_CHANGE, user: req.user._id, req, targetType: 'User', targetId: user._id, message: `Role changed to ${role}` });
  }
  if (isActive !== undefined && isActive !== user.isActive) {
    user.isActive = isActive;
    shouldRevokeSessions = true;
    if (!isActive) {
      await writeLog({ action: LOG_ACTIONS.USER_DEACTIVATE, user: req.user._id, req, targetType: 'User', targetId: user._id, message: 'User deactivated by admin' });
    }
  }
  if (email !== undefined) user.email = email;

  await user.save();
  if (shouldRevokeSessions) {
    await revokeAllRefreshTokensForUser(user._id);
  }

  res.json({ success: true, data: { user: user.toSafeObject() } });
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  user.password = newPassword;
  await user.save();
  await revokeAllRefreshTokensForUser(user._id);
  await writeLog({
    action: LOG_ACTIONS.USER_PASSWORD_RESET,
    user: req.user._id,
    req,
    targetType: 'User',
    targetId: user._id,
    message: `Password reset for ${user.username} by admin`,
  });

  res.json({ success: true, message: `Password reset for ${user.username}` });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  if (user._id.equals(req.user._id)) {
    throw ApiError.badRequest('You cannot delete your own admin account');
  }

  user.isActive = false;
  await user.save();
  await revokeAllRefreshTokensForUser(user._id);
  await writeLog({ action: LOG_ACTIONS.USER_DEACTIVATE, user: req.user._id, req, targetType: 'User', targetId: user._id, message: 'User deleted (soft) by admin' });

  res.json({ success: true, message: 'User deactivated' });
});

export default { getMe, updateMe, changePassword, deactivateMe, listUsers, getUserById, updateUser, resetUserPassword, deleteUser };
