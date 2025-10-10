"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  TruckIcon,
  WrenchIcon,
  FireIcon,
  CogIcon,
  CalendarIcon,
  ChartBarIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  DocumentTextIcon
} from "@heroicons/react/24/outline";
import AutoBoardLogo from "./AutoBoardLogo";
import { useAuth } from "@/contexts/AuthContext";

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: ChartBarIcon },
    { name: "Gestión de Vehículos", href: "/coches/gestion", icon: TruckIcon },
    { name: "Kilometraje", href: "/coches/kilometraje", icon: WrenchIcon },
    { name: "Repostajes", href: "/repostajes", icon: FireIcon },
    { name: "Facturas de Mantenimiento", href: "/coches/facturas-mantenimiento", icon: DocumentTextIcon },
    ...(process.env.NODE_ENV !== 'production' ? [
      { name: "Tipos de Mantenimiento", href: "/coches/tipos-mantenimiento", icon: CogIcon },
      { name: "Eventos", href: "/coches/eventos", icon: CalendarIcon }
    ] : []),
    // Mostrar administración solo si el usuario tiene permisos
    ...(user && ['admin@autoboard.com', 'irene@autoboard.com'].includes(user.email || '') ? [
      { name: "Administración", href: "/admin", icon: CogIcon }
    ] : [])
  ];

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-white p-2 rounded-lg shadow-lg text-gray-600 hover:text-gray-900"
        >
          {isOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-200 shadow-lg z-40 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <Link href="/" className="flex items-center gap-3">
            <AutoBoardLogo size="md" showText={false} />
            <span className="text-xl font-bold text-gray-900">AutoBoard</span>
          </Link>
          <p className="text-xs text-gray-500 mt-2">Gestión de Vehículos</p>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info and Sign Out */}
        <div className="absolute bottom-16 left-0 right-0 p-4 border-t border-gray-200">
          {user && (
            <div className="flex items-center gap-3 mb-3">
              {user.user_metadata?.avatar_url && (
                <img 
                  src={user.user_metadata.avatar_url} 
                  alt="Avatar" 
                  className="h-8 w-8 rounded-full"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.user_metadata?.full_name || user.email}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-700 transition-all duration-200"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5 text-gray-400" />
            <span className="text-sm">Cerrar Sesión</span>
          </button>
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gradient-to-br from-blue-50 to-indigo-50">
          <p className="text-xs text-center text-gray-600">
            AutoBoard v1.0
          </p>
          <p className="text-xs text-center text-gray-500">
            © 2024 - Gestión de Vehículos
          </p>
        </div>
      </aside>
    </>
  );
}

