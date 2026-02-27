/**
 * Impact Score = (Funds × Beneficiaries × Sustainability Index) / Resource Waste
 * Normalized by dividing by 1000 for manageable scale.
 */
export const calculateImpactScore = (
  raisedFunds: number,
  beneficiaries: number,
  sustainabilityIndex: number,
  resourceWaste: number
): number => {
  // Ensure resourceWaste is at least 1 to avoid division by zero
  const wasteFactor = Math.max(1, resourceWaste);
  const score = (raisedFunds * beneficiaries * sustainabilityIndex) / wasteFactor;
  return Math.round(score / 1000);
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (num: number) => {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(num);
};
