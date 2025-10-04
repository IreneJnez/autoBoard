'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';

export default function AuthDebug() {
  const { user, session, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <h3 className="font-bold mb-2">🔍 Debug de Autenticación</h3>
      <div className="space-y-1">
        <div>Loading: {loading ? '✅' : '❌'}</div>
        <div>Usuario: {user ? '✅' : '❌'}</div>
        <div>Sesión: {session ? '✅' : '❌'}</div>
        {user && (
          <>
            <div>Email: {user.email}</div>
            <div>ID: {user.id.substring(0, 8)}...</div>
            <div>Última conexión: {new Date(user.last_sign_in_at || '').toLocaleString()}</div>
          </>
        )}
        {session && (
          <div>Token válido: {session.expires_at ? (new Date(session.expires_at * 1000) > new Date() ? '✅' : '❌') : '❌'}</div>
        )}
      </div>
    </div>
  );
}
