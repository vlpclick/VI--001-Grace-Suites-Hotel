export const paymentService = {
  async createPaymentIntent(amount: number, currency = 'USD'): Promise<{ clientSecret: string }> {
    return {
      clientSecret: `pi_placeholder_${amount}_${currency}`,
    };
  },
};
