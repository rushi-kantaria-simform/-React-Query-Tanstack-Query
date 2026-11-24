import { USER_ROLES } from './roles';

export const APP_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  CLAIMS: '/claims',
  CLAIMS_CREATE: '/claims/create',
  APPROVER_DASHBOARD: '/approver/dashboard',
  APPROVALS: '/approver/approvals',
  APPROVED_HISTORY: '/approver/history',
  FINANCE_DASHBOARD: '/finance/dashboard',
  FINANCE_EXPORT: '/finance/export',
};

/**
 * The landing route for a signed-in user, based on their role. Claimants
 * (and any unrecognised role) get the claimant dashboard.
 * @param {string | undefined} role
 * @returns {string}
 */
export function getRoleHomeRoute(role) {
  if (role === USER_ROLES.APPROVER) return APP_ROUTES.APPROVER_DASHBOARD;
  if (role === USER_ROLES.FINANCE) return APP_ROUTES.FINANCE_DASHBOARD;
  return APP_ROUTES.DASHBOARD;
}
