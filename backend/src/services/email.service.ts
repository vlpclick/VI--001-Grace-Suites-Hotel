import { env } from '../config/env';
import { logger } from '../config/logger';

async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  if (!env.resendApiKey || !env.emailFrom) {
    if (env.nodeEnv === 'production') {
      throw new Error('Email delivery is not configured.');
    }
    logger.info('Email delivery skipped in development', { to, subject });
    return;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: env.emailFrom, to: [to], subject, html }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Email provider rejected the request (${response.status}): ${body}`);
  }
}

export const emailService = {
  async sendBookingConfirmation(to: string, bookingReference: string): Promise<void> {
    logger.info('Booking confirmation queued', { to, bookingReference });
  },

  async sendEmailVerification(to: string, token: string): Promise<void> {
    const verificationUrl = `${env.appUrl}/verify-email?token=${encodeURIComponent(token)}`;
    if (env.nodeEnv !== 'production' && !env.resendApiKey) {
      logger.info('Development email verification link', { to, verificationUrl });
    }
    await sendEmail(
      to,
      'Verify your Grace Suites account',
      `<p>Verify your account by opening this link:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p><p>This link expires in 24 hours.</p>`,
    );
  },

  async sendPasswordReset(to: string, token: string): Promise<void> {
    const resetUrl = `${env.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
    if (env.nodeEnv !== 'production' && !env.resendApiKey) {
      logger.info('Development password reset link', { to, resetUrl });
    }
    await sendEmail(
      to,
      'Reset your Grace Suites password',
      `<p>Reset your password by opening this link:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 1 hour.</p>`,
    );
  },
};
