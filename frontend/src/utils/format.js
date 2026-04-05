export const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount ?? 0);

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const CATEGORIES = [
  "FOOD", "TRANSPORT", "UTILITIES", "HEALTH", "ENTERTAINMENT",
  "SHOPPING", "EDUCATION", "RENT", "EMI", "OTHER",
];
