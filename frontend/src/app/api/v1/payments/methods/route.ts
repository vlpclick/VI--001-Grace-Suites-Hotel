import { apiSuccess } from '@/lib/api-response';
import { PAYMENT_METHOD_OPTIONS } from '@/lib/payment-methods';

export function GET() {
  return apiSuccess(PAYMENT_METHOD_OPTIONS, 'Accepted payment methods fetched successfully');
}
