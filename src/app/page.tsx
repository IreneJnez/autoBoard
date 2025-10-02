"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  TruckIcon,
  WrenchIcon,
  CogIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  PlusIcon,
  ChartBarIcon,
  ClockIcon,
  CurrencyEuroIcon,
  BellIcon,
  FireIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche, EventoCoche } from "@/lib/types";
import AutoBoardLogo from "@/components/AutoBoardLogo";

export default function Home() {
  const [coches, setCoches] = useState<Coche[]>([]);
  const [eventosPendientes, setEventosPendientes] = useState<EventoCoche[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      // Cargar coches
      const { data: cochesData } = await supabase
        .from("coches")
        .select("*")
        .order("nombre");
      
      // Cargar eventos pendientes
      const { data: eventosData } = await supabase
        .from("eventos_coche")
        .select(`
          *,
          coche:coches(*),
          tipo_mantenimiento:tipos_mantenimiento_coche(*)
        `)
        .eq("estado", "pendiente")
        .order("fecha_programada", { ascending: true })
        .limit(5);
      
      setCoches(cochesData || []);
      setEventosPendientes(eventosData || []);
      setIsLoading(false);
    };
  
    fetchData();
  }, []);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const getTipoEventoColor = (tipo: string) => {
    return tipo === 'mantenimiento' 
      ? 'bg-blue-100 text-blue-800 border-blue-200' 
      : 'bg-orange-100 text-orange-800 border-orange-200';
  };

  const menuItems = [
    {
      title: "Gestión de Vehículos",
      description: "Añadir, editar y gestionar vehículos",
      icon: TruckIcon,
      href: "/coches/gestion",
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
      stats: `${coches.length} vehículos`
    },
    {
      title: "Kilometraje",
      description: "Registrar y gestionar kilometraje de vehículos",
      icon: WrenchIcon,
      href: "/coches/kilometraje",
      color: "bg-gradient-to-br from-blue-400 to-blue-500",
      stats: "Registro de km"
    },
    {
      title: "Repostajes",
      description: "Gestionar repostajes y consumo de combustible",
      icon: FireIcon,
      href: "/repostajes",
      color: "bg-gradient-to-br from-orange-500 to-red-600",
      stats: "Combustible"
    },
    {
      title: "Tipos de Mantenimiento",
      description: "Definir tipos de mantenimiento preventivo",
      icon: CogIcon,
      href: "/coches/tipos-mantenimiento",
      color: "bg-gradient-to-br from-blue-600 to-blue-700",
      stats: "Configuración"
    },
    {
      title: "Eventos",
      description: "Gestionar mantenimientos y reparaciones",
      icon: CalendarIcon,
      href: "/coches/eventos",
      color: "bg-gradient-to-br from-blue-300 to-blue-400",
      stats: `${eventosPendientes.length} pendientes`
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <AutoBoardLogo size="xl" />
          </div>
          <p className="text-lg text-blue-700 max-w-2xl mx-auto">
            Sistema completo de gestión de vehículos, kilometraje y mantenimientos preventivos
          </p>
        </div>

        {/* Stats Cards - Layout mejorado */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-500">
                <TruckIcon className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-600">Total Vehículos</p>
                <p className="text-xl font-bold text-blue-900">{coches.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-orange-500">
                <ExclamationTriangleIcon className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-orange-600">Eventos Pendientes</p>
                <p className="text-xl font-bold text-orange-900">{eventosPendientes.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-green-500">
                <CheckCircleIcon className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-600">Vehículos Activos</p>
                <p className="text-xl font-bold text-green-900">{coches.filter(c => c.km_actual !== null).length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-purple-500">
                <ChartBarIcon className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-purple-600">Total KM</p>
                <p className="text-xl font-bold text-purple-900">
                  {formatNumber(coches.reduce((total, c) => total + (c.km_actual || 0), 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Grid - Reorganizado */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 p-4 border border-blue-100 group transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div
                  className={`p-3 rounded-lg ${item.color} group-hover:scale-110 transition-transform duration-300`}
                >
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-3 flex-1">
                  <h3 className="text-sm font-semibold text-blue-900 group-hover:text-blue-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-blue-600 mt-1">{item.stats}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions - Simplificado */}
        <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Acciones Rápidas</h3>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <Link
              href="/coches/gestion"
              className="flex items-center p-3 rounded-lg border border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
            >
              <PlusIcon className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900 group-hover:text-blue-700">Agregar Vehículo</span>
            </Link>
            <Link
              href="/coches/kilometraje"
              className="flex items-center p-3 rounded-lg border border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
            >
              <WrenchIcon className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900 group-hover:text-blue-700">Registrar KM</span>
            </Link>
            <Link
              href="/repostajes"
              className="flex items-center p-3 rounded-lg border border-orange-200 hover:border-orange-300 hover:bg-orange-50 transition-colors group"
            >
              <FireIcon className="h-4 w-4 text-orange-600 mr-2" />
              <span className="text-sm font-medium text-orange-900 group-hover:text-orange-700">Repostajes</span>
            </Link>
            <Link
              href="/coches/eventos"
              className="flex items-center p-3 rounded-lg border border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
            >
              <CalendarIcon className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900 group-hover:text-blue-700">Ver Eventos</span>
            </Link>
            <Link
              href="/vehiculos/explorar"
              className="flex items-center p-3 rounded-lg border border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
            >
              <ChartBarIcon className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900 group-hover:text-blue-700">Explorar Vehículos</span>
            </Link>
            <Link
              href="/autos/automatizaciones"
              className="flex items-center p-3 rounded-lg border border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
            >
              <BellIcon className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900 group-hover:text-blue-700">Automatizaciones</span>
            </Link>
          </div>
        </div>

        {/* Contenido Principal - Layout de 2 columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Vehículos */}
          <div className="bg-white rounded-lg shadow-md border border-blue-100">
            <div className="px-4 py-3 border-b border-blue-100 bg-blue-50 rounded-t-lg">
              <h3 className="text-lg font-semibold text-blue-900">Vehículos Registrados</h3>
            </div>
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-blue-600">Cargando vehículos...</p>
              </div>
            ) : coches.length === 0 ? (
              <div className="p-8 text-center">
                <TruckIcon className="mx-auto h-12 w-12 text-blue-300 mb-4" />
                <h3 className="text-lg font-medium text-blue-900 mb-2">No hay vehículos registrados</h3>
                <p className="text-blue-600 mb-4">
                  Comienza agregando tu primer vehículo para empezar a gestionar tu flota.
                </p>
                <Link
                  href="/coches/gestion"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Agregar Primer Vehículo
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-blue-100">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        Vehículo
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        Marca/Modelo
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        KM Actual
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        Estado
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-blue-50">
                    {coches.slice(0, 5).map((coche) => (
                      <tr key={coche.id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-blue-900">{coche.nombre}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-blue-700">
                          {coche.marca && coche.modelo ? `${coche.marca} ${coche.modelo}` : "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-blue-700">
                          {coche.km_actual ? `${formatNumber(coche.km_actual)} km` : "-"}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${
                            coche.km_actual ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'
                          }`}>
                            {coche.km_actual ? 'Activo' : 'Sin datos'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {coches.length > 5 && (
                  <div className="px-4 py-3 bg-blue-50 border-t border-blue-100">
                    <Link
                      href="/coches/gestion"
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Ver todos los vehículos ({coches.length})
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Eventos Pendientes */}
          <div className="bg-white rounded-lg shadow-md border border-blue-100">
            <div className="px-4 py-3 border-b border-blue-100 bg-blue-50 rounded-t-lg">
              <h3 className="text-lg font-semibold text-blue-900">Próximos Eventos</h3>
            </div>
            {eventosPendientes.length === 0 ? (
              <div className="p-8 text-center">
                <CalendarIcon className="mx-auto h-12 w-12 text-blue-300 mb-4" />
                <h3 className="text-lg font-medium text-blue-900 mb-2">No hay eventos pendientes</h3>
                <p className="text-blue-600">
                  ¡Excelente! Todos los mantenimientos están al día.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-blue-100">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        Vehículo
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        Tipo
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        Fecha
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-blue-50">
                    {eventosPendientes.slice(0, 5).map((evento) => (
                      <tr key={evento.id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-blue-900">{evento.coche?.nombre}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getTipoEventoColor(evento.tipo_evento)}`}>
                            {evento.tipo_evento === 'mantenimiento' ? 'Mantenimiento' : 'Reparación'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-blue-700">
                          {evento.fecha_programada ? formatDate(evento.fecha_programada) : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {eventosPendientes.length > 5 && (
                  <div className="px-4 py-3 bg-blue-50 border-t border-blue-100">
                    <Link
                      href="/coches/eventos"
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Ver todos los eventos ({eventosPendientes.length})
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Info Section - Simplificado */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
          <div className="text-center">
            <h3 className="text-xl font-bold text-blue-900 mb-3">¿Por qué AutoBoard?</h3>
            <p className="text-blue-700 mb-4 max-w-2xl mx-auto">
              AutoBoard es tu solución completa para la gestión de vehículos. Mantén un control total 
              sobre tu flota con seguimiento de kilometraje, mantenimientos preventivos y gestión de eventos.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <TruckIcon className="h-5 w-5 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-1">Gestión Completa</h4>
                <p className="text-sm text-blue-700">Control total de vehículos y mantenimientos</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <CheckCircleIcon className="h-5 w-5 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-1">Mantenimiento Preventivo</h4>
                <p className="text-sm text-blue-700">Programa revisiones automáticamente</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <ChartBarIcon className="h-5 w-5 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-1">Seguimiento Detallado</h4>
                <p className="text-sm text-blue-700">Historial completo de eventos y costes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
