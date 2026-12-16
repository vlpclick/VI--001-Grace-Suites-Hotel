export const PAYMENT_METHOD_OPTIONS = [
  { value: 'PAY_AT_HOTEL', label: 'Pay at the hotel' },
  { value: 'PHONEPE', label: 'PhonePe' },
  { value: 'GOOGLE_PAY', label: 'Google Pay (GPay)' },
  { value: 'PAYTM', label: 'Paytm' },
  { value: 'UPI', label: 'UPI payment' },
  { value: 'CREDIT_CARD', label: 'Credit card' },
  { value: 'DEBIT_CARD', label: 'Debit card' },
  { value: 'BANK_TRANSFER', label: 'RTGS / NEFT bank transfer' },
  { value: 'ONLINE_GATEWAY', label: 'Other online payment gateway' },
  { value: 'OTHER', label: 'Other accepted digital payment' },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHOD_OPTIONS)[number]['value'];

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return PAYMENT_METHOD_OPTIONS.some((option) => option.value === value);
}
