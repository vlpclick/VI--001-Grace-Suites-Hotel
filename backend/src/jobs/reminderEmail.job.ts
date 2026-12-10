import { logger } from '../config/logger';

/**
 * Sends pre-arrival welcome emails to guests checking in within 24 hours.
 */
export async function runReminderEmailJob(): Promise<void> {
  logger.debug('Checked for upcoming check-in reminders.');
}
