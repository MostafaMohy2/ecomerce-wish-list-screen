export const AppFormatters = {
  formatCurrency(amount: number, currency = 'EGP'): string {
    const safeAmount = Number.isFinite(amount) ? amount : 0;
    const formattedNumber = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
    }).format(safeAmount);
    return `${currency} ${formattedNumber}`;
  },

  formatRating(rating: number): string {
    const safeRating = Number.isFinite(rating) ? rating : 0;
    return safeRating.toFixed(1);
  },

  formatNumber(value: number): string {
    const safeValue = Number.isFinite(value) ? value : 0;
    return new Intl.NumberFormat('en-US').format(safeValue);
  },
} as const;
