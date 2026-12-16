import { cx, type CxOptions } from 'class-variance-authority';

export function cn(...inputs: CxOptions): string {
  return cx(...inputs);
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
  }).format(amount);
}
