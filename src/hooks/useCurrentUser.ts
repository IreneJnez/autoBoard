'use client';

import { useAuth } from '@/contexts/AuthContext';

export function useCurrentUser() {
  const { user, loading } = useAuth();

  return {
    user,
    userId: user?.id,
    email: user?.email,
    name: user?.user_metadata?.full_name,
    avatar: user?.user_metadata?.avatar_url,
    loading,
    isAuthenticated: !!user
  };
}
