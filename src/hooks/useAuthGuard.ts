'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface AuthGuardOptions {
  redirectTo?: string;
  requireAuth?: boolean;
  allowedUsers?: string[];
  allowedEmails?: string[];
}

export function useAuthGuard(options: AuthGuardOptions = {}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const {
    redirectTo = '/',
    requireAuth = true,
    allowedUsers = [],
    allowedEmails = []
  } = options;

  useEffect(() => {
    if (loading) return; // Esperar a que termine la carga

    // Si requiere autenticación pero no hay usuario
    if (requireAuth && !user) {
      router.push(redirectTo);
      return;
    }

    // Si hay restricciones de usuarios específicos
    if (user && (allowedUsers.length > 0 || allowedEmails.length > 0)) {
      const userId = user.id;
      const userEmail = user.email;

      const isUserAllowed = 
        allowedUsers.includes(userId) || 
        (userEmail && allowedEmails.includes(userEmail));

      if (!isUserAllowed) {
        router.push('/dashboard'); // Redirigir al dashboard si no tiene permisos
        return;
      }
    }
  }, [user, loading, router, redirectTo, requireAuth, allowedUsers, allowedEmails]);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    hasAccess: user && (
      allowedUsers.length === 0 && allowedEmails.length === 0 ||
      allowedUsers.includes(user.id) ||
      (user.email && allowedEmails.includes(user.email))
    )
  };
}
