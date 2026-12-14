export const getIntegritySummary = (hash, isVerified) => {
  if (!hash) {
    return { label: 'Unsealed Record', valid: false };
  }

  return {
    label: isVerified ? 'SHA-256 Verified' : 'Tamper Alert',
    valid: Boolean(isVerified),
  };
};
