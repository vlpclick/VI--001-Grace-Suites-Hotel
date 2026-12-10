'use client';

import { useState } from 'react';
import { User } from '@/types/user.types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  return {
    user,
    setUser,
    isAuthenticated: Boolean(user),
  };
}
