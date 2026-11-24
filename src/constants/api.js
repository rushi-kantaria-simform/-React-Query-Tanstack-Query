export const API_ENDPOINTS = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  ME: '/me',
  DASHBOARD: '/dashboard',
  CLAIMS: '/claims',
  CLAIM_BY_ID: (id) => `/claims/${id}`,
  CLAIM_RECEIPTS: (id) => `/claims/${id}/receipts`,
  CLAIM_RECEIPT_DOWNLOAD: (claimId, receiptId) => `/claims/${claimId}/receipts/${receiptId}/download`,
  APPROVALS: '/approvals',
  APPROVAL_BY_CLAIM_ID: (claimId) => `/approvals/${claimId}`,
  FINANCE_EXPORT: '/finance/export',
};
