"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ArrowLeftIcon,
  WrenchIcon,
  CogIcon,
  CalendarIcon,
  TruckIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  PlusIcon,
  ChartBarIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche, EventoCoche } from "@/lib/types";
import CarSearch from "@/components/CarSearch";
import AutoBoardLogo from "@/components/AutoBoardLogo";

export default function CochesPage() {
  const [coches, setCoches] = useState<Coche[]>([]);
  const [eventosPendientes, setEventosPendientes] = useState<EventoCoche[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCarSearch, setShowCarSearch] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      try {
        console.log("🔍 Iniciando carga de datos...");
        
        // Cargar coches
        const { data: cochesData, error: cochesError } = await supabase
          .from("coches")
          .select("*")
          .order("nombre");
        
        console.log("📊 Datos de coches:", cochesData);
        console.log("❌ Error en coches:", cochesError);
        
        // Cargar eventos pendientes
        const { data: eventosData, error: eventosError } = await supabase
          .from("eventos_coche")
          .select(`
            *,
            coche:coches(*),
            tipo_mantenimiento:tipos_mantenimiento_coche(*)
          `)
          .eq("estado", "pendiente")
          .order("fecha_programada", { ascending: true })
          .limit(5);
        
        console.log("📅 Datos de eventos:", eventosData);
        console.log("❌ Error en eventos:", eventosError);
        
        setCoches(cochesData || []);
        setEventosPendientes(eventosData || []);
        
        if (cochesError) {
          console.error("Error al cargar coches:", cochesError);
          alert(`Error al cargar coches: ${cochesError.message}`);
        }
        
        if (eventosError) {
          console.error("Error al cargar eventos:", eventosError);
        }
        
      } catch (error) {
        console.error("Error general:", error);
        alert("Error al cargar los datos: " + error);
      } finally {
        setIsLoading(false);
      }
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
      ? 'bg-blue-100 text-blue-800' 
      : 'bg-orange-100 text-orange-800';
  };

  // Función para verificar la conexión a Supabase
  const verificarConexion = async () => {
    try {
      console.log("🔍 Verificando conexión a Supabase...");
      const { data, error } = await supabase
        .from("coches")
        .select("count", { count: "exact", head: true });
      
      console.log("📊 Conteo de coches:", data);
      console.log("❌ Error en conteo:", error);
      
      if (error) {
        console.error("Error de conexión:", error);
        alert(`Error de conexión a Supabase: ${error.message}`);
        return false;
      }
      
      console.log("✅ Conexión exitosa a Supabase");
      return true;
    } catch (err) {
      console.error("Error de conexión:", err);
      alert("Error de conexión: " + err);
      return false;
    }
  };

  // Función para crear datos de prueba
  const crearDatosPrueba = async () => {
    try {
      const cochePrueba = {
        nombre: "Coche de Prueba",
        marca: "Toyota",
        modelo: "Corolla",
        anio: 2020,
        matricula: "1234ABC",
        km_inicial: 0,
        km_actual: 50000,
        creado_en: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from("coches")
        .insert([cochePrueba])
        .select();

      if (error) {
        console.error("Error al crear coche de prueba:", error);
        alert("Error al crear coche de prueba: " + error.message);
        return;
      }

      if (data && data.length > 0) {
        console.log("✅ Coche de prueba creado:", data[0]);
        alert("¡Coche de prueba creado exitosamente!");
        // Recargar datos
        window.location.reload();
      }
    } catch (err) {
      console.error("Error:", err);
      alert("Error al crear coche de prueba");
    }
  };

  // Función para guardar un nuevo coche
  const guardarCoche = async (cocheData: any) => {
    try {
      const { data, error } = await supabase
        .from("coches")
        .insert([cocheData])
        .select();

      if (error) {
        console.error("Error al guardar el coche:", error);
        alert("Error al guardar el coche: " + error.message);
        return;
      }

      if (data && data.length > 0) {
        // Actualizar la lista de coches
        setCoches(prevCoches => [...prevCoches, data[0]]);
        alert(`¡Coche ${cocheData.nombre} guardado exitosamente!`);
      }
    } catch (err) {
      console.error("Error:", err);
      alert("Error al guardar el coche");
    }
  };

  const menuItems = [
    {
      title: "Gestión de Vehículos",
      description: "Añadir, editar y gestionar vehículos",
      icon: TruckIcon,
      href: "/coches/gestion",
      color: "bg-gradient-to-r from-blue-500 to-blue-600",
      stats: `${coches.length} vehículos`
    },
    {
      title: "Kilometraje",
      description: "Registrar y gestionar kilometraje de vehículos",
      icon: WrenchIcon,
      href: "/coches/kilometraje",
      color: "bg-gradient-to-r from-amber-500 to-orange-500",
      stats: "Registro de km"
    },
    {
      title: "Tipos de Mantenimiento",
      description: "Definir tipos de mantenimiento preventivo",
      icon: CogIcon,
      href: "/coches/tipos-mantenimiento",
      color: "bg-gradient-to-r from-purple-500 to-pink-500",
      stats: "Configuración"
    },
    {
      title: "Eventos",
      description: "Gestionar mantenimientos y reparaciones",
      icon: CalendarIcon,
      href: "/coches/eventos",
      color: "bg-gradient-to-r from-indigo-500 to-purple-500",
      stats: `${eventosPendientes.length} pendientes`
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              Volver al Dashboard
            </Link>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <AutoBoardLogo size="lg" showText={false} />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Gestión de Coches</h1>
                <p className="text-gray-600 mt-2">Administra tus vehículos, kilometraje y mantenimientos</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {process.env.NODE_ENV !== 'production' && (
                <>
                  <button
                    onClick={verificarConexion}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center gap-2 text-sm"
                  >
                    🔍 Verificar Conexión
                  </button>
                  <button
                    onClick={crearDatosPrueba}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 flex items-center gap-2 text-sm"
                  >
                    🧪 Crear Datos Prueba
                  </button>
                </>
              )}
              <button
                onClick={() => setShowCarSearch(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
              >
                <TruckIcon className="h-5 w-5" />
                Buscar Coche
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600">
                <TruckIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Vehículos</p>
                <p className="text-2xl font-bold text-gray-900">{coches.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-gradient-to-r from-yellow-500 to-orange-500">
                <ExclamationTriangleIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Eventos Pendientes</p>
                <p className="text-2xl font-bold text-gray-900">{eventosPendientes.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500">
                <CheckCircleIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Vehículos Activos</p>
                <p className="text-2xl font-bold text-gray-900">{coches.filter(c => c.km_actual !== null).length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500">
                <ChartBarIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total KM</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(coches.reduce((total, c) => total + (c.km_actual || 0), 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 group transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div
                  className={`p-3 rounded-lg ${item.color} group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                >
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                  <p className="text-xs text-blue-600 font-medium mt-2">{item.stats}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/coches/gestion"
              className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
            >
              <PlusIcon className="h-5 w-5 text-blue-600 mr-3" />
              <span className="font-medium text-gray-900 group-hover:text-blue-600">Agregar Vehículo</span>
            </Link>
            <Link
              href="/coches/kilometraje"
              className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-amber-300 hover:bg-amber-50 transition-colors group"
            >
              <WrenchIcon className="h-5 w-5 text-amber-600 mr-3" />
              <span className="font-medium text-gray-900 group-hover:text-amber-600">Registrar KM</span>
            </Link>
            <Link
              href="/coches/eventos"
              className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors group"
            >
              <CalendarIcon className="h-5 w-5 text-indigo-600 mr-3" />
              <span className="font-medium text-gray-900 group-hover:text-indigo-600">Ver Eventos</span>
            </Link>
          </div>
        </div>

        {/* Vehículos */}
        <div className="bg-white rounded-xl shadow-lg mb-8 border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Vehículos Registrados</h3>
          </div>
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Cargando vehículos...</p>
            </div>
          ) : coches.length === 0 ? (
            <div className="p-12 text-center">
              <TruckIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay vehículos registrados</h3>
              <p className="text-gray-500 mb-6">
                Primero necesitas registrar tus vehículos en la base de datos.
              </p>
              <Link
                href="/coches/gestion"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Agregar Primer Vehículo
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vehículo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Marca/Modelo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Año
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Matrícula
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      KM Actual
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {coches.map((coche) => (
                    <tr key={coche.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-gray-900">{coche.nombre}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {coche.marca && coche.modelo ? `${coche.marca} ${coche.modelo}` : "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {coche.anio || "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {coche.matricula || "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {coche.km_actual ? `${formatNumber(coche.km_actual)} km` : "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          coche.km_actual ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {coche.km_actual ? 'Activo' : 'Sin datos'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Eventos Pendientes */}
        {eventosPendientes.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Próximos Eventos Pendientes</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vehículo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Descripción
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha Programada
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      KM Programado
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {eventosPendientes.map((evento) => (
                    <tr key={evento.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-gray-900">{evento.coche?.nombre}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTipoEventoColor(evento.tipo_evento)}`}>
                          {evento.tipo_evento === 'mantenimiento' ? 'Mantenimiento' : 'Reparación'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {evento.tipo_evento === 'mantenimiento' 
                          ? evento.tipo_mantenimiento?.nombre || '-'
                          : evento.notas || '-'
                        }
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {evento.fecha_programada ? formatDate(evento.fecha_programada) : "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {evento.km_programado ? `${formatNumber(evento.km_programado)} km` : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <Link
                href="/coches/eventos"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center"
              >
                Ver todos los eventos
                <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-blue-900 mb-4">¿Cómo gestionar tus vehículos?</h3>
            <p className="text-blue-800 mb-6 max-w-3xl mx-auto">
              El módulo de coches te permite mantener un control completo de tus vehículos con todas las herramientas necesarias.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TruckIcon className="h-6 w-6 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-2">Gestión de Vehículos</h4>
                <p className="text-sm text-blue-800">Registra y gestiona todos tus vehículos</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <WrenchIcon className="h-6 w-6 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-2">Kilometraje</h4>
                <p className="text-sm text-blue-800">Registra el kilometraje de cada vehículo</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CogIcon className="h-6 w-6 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-2">Tipos de Mantenimiento</h4>
                <p className="text-sm text-blue-800">Define qué mantenimientos necesita cada vehículo</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CalendarIcon className="h-6 w-6 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-2">Eventos</h4>
                <p className="text-sm text-blue-800">Programa y gestiona mantenimientos y reparaciones</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Car Search Modal */}
      {showCarSearch && (
        <CarSearch
          onSelectCar={(carInfo) => {
            console.log("Coche seleccionado:", carInfo);
            // Crear un nuevo coche con la información básica
            const nuevoCoche = {
              nombre: `${carInfo.make} ${carInfo.model}`,
              marca: carInfo.make,
              modelo: carInfo.model,
              anio: new Date().getFullYear(),
              km_inicial: 0,
              km_actual: 0,
              matricula: "",
              creado_en: new Date().toISOString()
            };
            
            // Guardar en la base de datos
            guardarCoche(nuevoCoche);
            setShowCarSearch(false);
          }}
          onClose={() => setShowCarSearch(false)}
        />
      )}
    </div>
  );
}
