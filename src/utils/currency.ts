/**
 * Helper to format a number as Tunisian Dinar (TND)
 * Tunisian Dinars have 3 decimal places (millimes)
 */
export const formatTND = (amount: number): string => {
  return `${amount.toFixed(3)} TND`;
};
