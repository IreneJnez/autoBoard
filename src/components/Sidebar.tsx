"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  TruckIcon,
  WrenchIcon,
  FireIcon,
  CogIcon,
  CalendarIcon,
  ChartBarIcon,
  Bars3Icon,
  XMarkIcon
} from "@heroicons/react/24/outline";
import AutoBoardLogo from "./AutoBoardLogo";

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: ChartBarIcon },
    { name: "Gestión de Vehículos", href: "/coches/gestion", icon: TruckIcon },
    { name: "Kilometraje", href: "/coches/kilometraje", icon: WrenchIcon },
    { name: "Repostajes", href: "/repostajes", icon: FireIcon },
    ...(process.env.NODE_ENV !== 'production' ? [
      { name: "Tipos de Mantenimiento", href: "/coches/tipos-mantenimiento", icon: CogIcon },
      { name: "Eventos", href: "/coches/eventos", icon: CalendarIcon }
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

