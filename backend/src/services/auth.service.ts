import { ROLES } from '../constants/roles';
import { User } from '../models/user.model';

export const authService = {
  async register(payload: { fullName: string; email: string; phone?: string }): Promise<User> {
    const now = new Date();
    return {
      id: `usr_${Date.now()}`,
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      role: ROLES.GUEST,
      createdAt: now,
      updatedAt: now,
    };
  },

  async login(payload: { email: string }): Promise<{ token: string; email: string }> {
    return {
      token: 'jwt-placeholder-token',
      email: payload.email,
    };
  },
};
