export const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
});

export const PRICING_TYPES = Object.freeze(['Free', 'Freemium', 'Paid', 'Open Source']);

export const SOURCE_TYPES = Object.freeze(['Website', 'GitHub']);

export const SORT_MODES = Object.freeze(['popularity', 'alphabetical', 'newest', 'rating']);

export const REVIEW_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
});

export const PREMIUM_PLANS = Object.freeze(['Featured', 'Sponsored', 'Verified Partner']);

export const LOG_LEVELS = Object.freeze(['info', 'warn', 'error']);

export const LOG_ACTIONS = Object.freeze({
  AUTH_REGISTER: 'auth.register',
  AUTH_LOGIN: 'auth.login',
  AUTH_LOGIN_FAILED: 'auth.login_failed',
  AUTH_LOGOUT: 'auth.logout',
  AUTH_LOGOUT_ALL: 'auth.logout_all',
  TOOL_VISIT: 'tool.visit',
  TOOL_CREATE: 'tool.create',
  TOOL_UPDATE: 'tool.update',
  TOOL_DELETE: 'tool.delete',
  CATEGORY_CREATE: 'category.create',
  CATEGORY_UPDATE: 'category.update',
  CATEGORY_DELETE: 'category.delete',
  REVIEW_CREATE: 'review.create',
  REVIEW_APPROVE: 'review.approve',
  REVIEW_REJECT: 'review.reject',
  REVIEW_DELETE: 'review.delete',
  FAVORITE_ADD: 'favorite.add',
  FAVORITE_REMOVE: 'favorite.remove',
  USER_ROLE_CHANGE: 'user.role_change',
  USER_DEACTIVATE: 'user.deactivate',
  USER_PASSWORD_RESET: 'user.password_reset',
  PREMIUM_CREATE: 'premium.create',
  PREMIUM_UPDATE: 'premium.update',
  PREMIUM_DELETE: 'premium.delete',
});

export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 60;
