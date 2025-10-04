'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute
      allowedEmails={['admin@autoboard.com', 'irene@autoboard.com']} // Solo estos emails pueden acceder
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Área de Administración</h2>
            <p className="text-gray-600 mb-4">Solo los administradores pueden acceder a esta página</p>
            <p className="text-sm text-gray-500">
              Contacta con el administrador si necesitas acceso
            </p>
          </div>
        </div>
      }
    >
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="text-center">
                  <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    Panel de Administración
                  </h2>
                  <p className="text-xl text-gray-600 mb-6">
                    Bienvenido, <span className="font-semibold text-blue-600">{user?.user_metadata?.full_name || user?.email}</span>
                  </p>
                  
                  {/* Información del Usuario */}
                  <div className="bg-gray-50 rounded-lg p-6 max-w-md mx-auto mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Información del Administrador</h3>
                    <div className="space-y-3 text-left">
                      <div>
                        <span className="text-sm font-medium text-gray-500">Email:</span>
                        <p className="text-sm text-gray-900">{user?.email}</p>
                      </div>
                      {user?.user_metadata?.full_name && (
                        <div>
                          <span className="text-sm font-medium text-gray-500">Nombre:</span>
                          <p className="text-sm text-gray-900">{user.user_metadata.full_name}</p>
                        </div>
                      )}
                      <div>
                        <span className="text-sm font-medium text-gray-500">Rol:</span>
                        <p className="text-sm text-gray-900 font-semibold text-green-600">Administrador</p>
                      </div>
                    </div>
                  </div>

                  {/* Funciones de Administración */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-blue-900 mb-2">Gestión de Usuarios</h3>
                      <p className="text-sm text-blue-700 mb-3">Administrar usuarios del sistema</p>
                      <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        Gestionar Usuarios
                      </button>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-green-900 mb-2">Configuración</h3>
                      <p className="text-sm text-green-700 mb-3">Configurar parámetros del sistema</p>
                      <button className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                        Configurar Sistema
                      </button>
                    </div>

                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-purple-900 mb-2">Reportes</h3>
                      <p className="text-sm text-purple-700 mb-3">Generar reportes del sistema</p>
                      <button className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                        Ver Reportes
                      </button>
                    </div>
                  </div>

                  {/* Mensaje de Éxito */}
                  <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-green-800">
                          <strong>¡Acceso autorizado!</strong> Tienes permisos de administrador para acceder a esta área.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
