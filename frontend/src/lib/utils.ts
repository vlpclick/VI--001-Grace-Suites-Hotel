import { cx, type CxOptions } from 'class-variance-authority';

export function cn(...inputs: CxOptions): string {
  return cx(...inputs);
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}
