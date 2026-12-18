'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  clearAuth,
  selectAuthUser,
  selectIsAuthenticated,
  setUser,
} from '@/store/slices/authSlice';
import type { User } from '@/types/user.types';

export function useAuth() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return {
    user,
    setUser: (nextUser: User | null) => dispatch(setUser(nextUser)),
    logout: () => dispatch(clearAuth()),
    isAuthenticated,
  };
}
