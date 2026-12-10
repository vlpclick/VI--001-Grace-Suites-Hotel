import { logger } from '../config/logger';

export const emailService = {
  async sendBookingConfirmation(to: string, bookingReference: string): Promise<void> {
    logger.info('Booking confirmation queued', { to, bookingReference });
  },
};
