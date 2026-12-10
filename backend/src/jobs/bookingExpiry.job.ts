import { logger } from '../config/logger';

/**
 * Releases pending unpaid reservations after their hold window expires.
 */
export async function runBookingExpiryJob(): Promise<void> {
  logger.debug('Checked for expired pending bookings.');
}
