"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  TruckIcon,
  WrenchIcon,
  FireIcon,
  CurrencyEuroIcon,
  ChartBarIcon,
  CalendarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  PlusIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche, EventoCoche, CocheKilometraje, Repostaje } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function Dashboard() {
  const { user } = useAuth();
  const { userId } = useCurrentUser();
  const [coches, setCoches] = useState<Coche[]>([]);
  const [eventosPendientes, setEventosPendientes] = useState<EventoCoche[]>([]);
  const [kilometrajes, setKilometrajes] = useState<CocheKilometraje[]>([]);
  const [repostajes, setRepostajes] = useState<Repostaje[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'kilometraje' | 'gastos' | 'consumo'>('kilometraje');
  const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState<string>("");
  const [paginaVehiculos, setPaginaVehiculos] = useState(0);
  const vehiculosPorPagina = 5;

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return; // No cargar datos si no hay usuario
      
      setIsLoading(true);
      
      try {
        // Cargar coches del usuario actual
        const { data: cochesData } = await supabase
          .from("coches")
          .select("*")
          .eq("user_id", userId)
          .order("nombre");
        
        setCoches(cochesData || []);
        
        // Cargar kilometrajes del usuario actual
        const { data: kilometrajesData } = await supabase
          .from("coche_kilometrajes")
          .select("*")
          .eq("user_id", userId)
          .order("fecha", { ascending: true });
        
        setKilometrajes(kilometrajesData || []);
        
        // Cargar repostajes del usuario actual
        const { data: repostajesData } = await supabase
          .from("repostajes")
          .select("*")
          .eq("user_id", userId)
          .order("fecha", { ascending: true });
        
        setRepostajes(repostajesData || []);
        
        // Seleccionar el primer vehículo por defecto
        if (cochesData && cochesData.length > 0) {
          setVehiculoSeleccionado(cochesData[0].id);
        }
        
        // Cargar eventos pendientes solo en desarrollo
        if (process.env.NODE_ENV !== 'production') {
        const { data: eventosData } = await supabase
          .from("eventos_coche")
          .select(`
            *,
            coche:coches(*),
            tipo_mantenimiento:tipos_mantenimiento_coche(*)
          `)
          .eq("user_id", userId)
          .eq("estado", "pendiente")
          .order("fecha_programada", { ascending: true })
            .limit(10);
        
        setEventosPendientes(eventosData || []);
        }
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchData();
  }, [userId]);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num);
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  // Calcular promedio de km por vehículo
  const promedioKmPorVehiculo = coches.length > 0
    ? Math.round(coches.reduce((sum, c) => sum + (c.km_actual || 0), 0) / coches.length)
    : 0;

  const handleMarcarResuelto = async (eventoId: string) => {
    const { error } = await supabase
      .from("eventos_coche")
      .update({ estado: 'realizado', fecha_realizado: new Date().toISOString().split('T')[0] })
      .eq("id", eventoId);

    if (!error) {
      setEventosPendientes(eventosPendientes.filter(e => e.id !== eventoId));
    }
  };

  // ========== FUNCIONES PARA GRÁFICOS ==========

  // Filtrar datos por vehículo seleccionado
  const kilometrajesFiltrados = vehiculoSeleccionado
    ? kilometrajes.filter(k => k.id_coche === vehiculoSeleccionado)
    : kilometrajes;

  const repostajesFiltrados = vehiculoSeleccionado
    ? repostajes.filter(r => r.id_coche === vehiculoSeleccionado)
    : repostajes;

  // Datos para gráfico de evolución de kilometraje
  const getEvolucionKilometraje = () => {
    if (kilometrajesFiltrados.length === 0) return [];
    
    return kilometrajesFiltrados.map(k => ({
      fecha: k.fecha,
      km: k.km,
      fechaCorta: new Date(k.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
    }));
  };

  // Datos para gráfico de gastos mensuales
  const getGastosMensuales = () => {
    const gastosPorMes: { [key: string]: number } = {};
    
    repostajesFiltrados.forEach(r => {
      const fecha = new Date(r.fecha);
      const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
      gastosPorMes[mesKey] = (gastosPorMes[mesKey] || 0) + r.costo_real;
    });
    
    return Object.entries(gastosPorMes)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([mes, gasto]) => {
        const [year, month] = mes.split('-');
        const fecha = new Date(parseInt(year), parseInt(month) - 1);
        return {
          mes,
          gasto,
          mesNombre: fecha.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' })
        };
      });
  };

  // Datos para gráfico de consumo promedio
  const getConsumoPorPeriodo = () => {
    const repostajesConLitros = repostajesFiltrados.filter(r => r.litros && r.litros > 0);
    const consumoPorMes: { [key: string]: { litros: number; km: number } } = {};
    
    // Agrupar por mes
    repostajesConLitros.forEach(r => {
      const fecha = new Date(r.fecha);
      const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
      
      if (!consumoPorMes[mesKey]) {
        consumoPorMes[mesKey] = { litros: 0, km: 0 };
      }
      consumoPorMes[mesKey].litros += r.litros!;
    });
    
    // Calcular km por mes usando kilometrajes
    Object.keys(consumoPorMes).forEach(mes => {
      const [year, month] = mes.split('-');
      const inicioMes = new Date(parseInt(year), parseInt(month) - 1, 1);
      const finMes = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      
      const kmsMes = kilometrajesFiltrados.filter(k => {
        const fecha = new Date(k.fecha);
        return fecha >= inicioMes && fecha <= finMes;
      });
      
      if (kmsMes.length >= 2) {
        const kmMin = Math.min(...kmsMes.map(k => k.km));
        const kmMax = Math.max(...kmsMes.map(k => k.km));
        consumoPorMes[mes].km = kmMax - kmMin;
      }
    });
    
    return Object.entries(consumoPorMes)
      .filter(([_, data]) => data.km > 0 && data.litros > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([mes, data]) => {
        const [year, month] = mes.split('-');
        const fecha = new Date(parseInt(year), parseInt(month) - 1);
        const consumo = (data.litros / data.km) * 100; // L/100km
        return {
          mes,
          consumo,
          mesNombre: fecha.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' })
        };
      });
  };

  // ========== COMPONENTES DE GRÁFICOS ==========

  const LineChart = ({ data }: { data: { fecha: string; km: number; fechaCorta: string }[] }) => {
    if (data.length === 0) return null;

    const padding = 40;
    const width = 600;
    const height = 224;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const valores = data.map(d => d.km);
    const minValor = Math.min(...valores);
    const maxValor = Math.max(...valores);
    const rangoValor = maxValor - minValor || 1;

    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1 || 1)) * chartWidth;
      const y = padding + chartHeight - ((d.km - minValor) / rangoValor) * chartHeight;
      return { x, y, ...d };
    });

    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    // Líneas de referencia horizontales
    const numLineas = 5;
    const lineasHorizontales = Array.from({ length: numLineas }, (_, i) => {
      const valor = minValor + (rangoValor * i) / (numLineas - 1);
      const y = padding + chartHeight - ((valor - minValor) / rangoValor) * chartHeight;
      return { valor, y };
    });

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Líneas de referencia */}
        {lineasHorizontales.map((linea, i) => (
          <g key={i}>
            <line x1={padding} y1={linea.y} x2={width - padding} y2={linea.y} stroke="#e5e7eb" strokeWidth="1" />
            <text x={padding - 10} y={linea.y} textAnchor="end" fontSize="11" fill="#6b7280" dominantBaseline="middle">
              {formatNumber(Math.round(linea.valor))}
            </text>
          </g>
        ))}

        {/* Área bajo la línea */}
        <path
          d={`${pathData} L ${points[points.length - 1].x} ${padding + chartHeight} L ${padding} ${padding + chartHeight} Z`}
          fill="url(#areaGradient)" opacity="0.15"
        />

        {/* Línea principal */}
        <path d={pathData} fill="none" stroke="url(#lineGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Puntos interactivos */}
        {points.map((p, i) => (
          <g key={i} className="cursor-pointer">
            <circle cx={p.x} cy={p.y} r="6" fill="white" stroke="#3b82f6" strokeWidth="3" className="hover:r-8 transition-all" />
            <title>{formatNumber(p.km)} km - {new Date(p.fecha).toLocaleDateString('es-ES')}</title>
            {(data.length <= 12 || i % Math.ceil(data.length / 12) === 0) && (
              <text x={p.x} y={height - padding + 20} textAnchor="middle" fontSize="11" fill="#6b7280">
                {p.fechaCorta}
              </text>
            )}
          </g>
        ))}

        {/* Etiquetas de eje */}
        <text x={padding / 2} y={padding - 20} fontSize="12" fill="#374151" fontWeight="600">Kilometraje</text>
        <text x={width / 2} y={height - 5} textAnchor="middle" fontSize="12" fill="#374151" fontWeight="600">Fecha</text>

        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  const BarChart = ({ data }: { data: { mes: string; gasto: number; mesNombre: string }[] }) => {
    if (data.length === 0) return null;

    const padding = 40;
    const width = 600;
    const height = 224;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const maxGasto = Math.max(...data.map(d => d.gasto));
    const barWidth = Math.min((chartWidth / data.length) - 10, 60);

    // Líneas de referencia
    const numLineas = 5;
    const lineasHorizontales = Array.from({ length: numLineas }, (_, i) => {
      const valor = (maxGasto * i) / (numLineas - 1);
      const y = padding + chartHeight - (chartHeight * i) / (numLineas - 1);
      return { valor, y };
    });

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Líneas de referencia */}
        {lineasHorizontales.map((linea, i) => (
          <g key={i}>
            <line x1={padding} y1={linea.y} x2={width - padding} y2={linea.y} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4,4" />
            <text x={padding - 10} y={linea.y} textAnchor="end" fontSize="11" fill="#6b7280" dominantBaseline="middle">
              {linea.valor.toFixed(0)}€
            </text>
          </g>
        ))}

        {/* Barras */}
        {data.map((d, i) => {
          const barHeight = (d.gasto / maxGasto) * chartHeight;
          const x = padding + (chartWidth / data.length) * i + ((chartWidth / data.length) - barWidth) / 2;
          const y = padding + chartHeight - barHeight;
          return (
            <g key={i} className="cursor-pointer hover:opacity-80 transition-opacity">
              <rect x={x} y={y} width={barWidth} height={barHeight} fill="url(#barGradient)" rx="6" />
              <title>{formatCurrency(d.gasto)} - {d.mesNombre}</title>
              <text x={x + barWidth / 2} y={height - padding + 20} textAnchor="middle" fontSize="11" fill="#6b7280">
                {d.mesNombre}
              </text>
              <text x={x + barWidth / 2} y={y - 8} textAnchor="middle" fontSize="12" fill="#374151" fontWeight="700">
                {d.gasto.toFixed(0)}€
              </text>
            </g>
          );
        })}

        {/* Etiquetas de eje */}
        <text x={padding / 2} y={padding - 20} fontSize="12" fill="#374151" fontWeight="600">Gasto (€)</text>
        <text x={width / 2} y={height - 5} textAnchor="middle" fontSize="12" fill="#374151" fontWeight="600">Mes</text>

        <defs>
          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f97316" /><stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  const ConsumoChart = ({ data }: { data: { mes: string; consumo: number; mesNombre: string }[] }) => {
    if (data.length === 0) return null;

    const padding = 40;
    const width = 600;
    const height = 224;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const maxConsumo = Math.max(...data.map(d => d.consumo));
    const minConsumo = Math.min(...data.map(d => d.consumo));
    const rangoConsumo = maxConsumo - minConsumo || 1;
    
    // Ajustar escala para mejor visualización
    const padding_scale = rangoConsumo * 0.1;
    const maxEscala = maxConsumo + padding_scale;
    const minEscala = Math.max(0, minConsumo - padding_scale);
    const rangoEscala = maxEscala - minEscala;
    
    const barWidth = Math.min((chartWidth / data.length) - 10, 60);

    // Líneas de referencia
    const numLineas = 5;
    const lineasHorizontales = Array.from({ length: numLineas }, (_, i) => {
      const valor = minEscala + (rangoEscala * i) / (numLineas - 1);
      const y = padding + chartHeight - ((valor - minEscala) / rangoEscala) * chartHeight;
      return { valor, y };
    });

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Líneas de referencia */}
        {lineasHorizontales.map((linea, i) => (
          <g key={i}>
            <line x1={padding} y1={linea.y} x2={width - padding} y2={linea.y} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4,4" />
            <text x={padding - 10} y={linea.y} textAnchor="end" fontSize="11" fill="#6b7280" dominantBaseline="middle">
              {linea.valor.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Barras */}
        {data.map((d, i) => {
          const barHeight = ((d.consumo - minEscala) / rangoEscala) * chartHeight;
          const x = padding + (chartWidth / data.length) * i + ((chartWidth / data.length) - barWidth) / 2;
          const y = padding + chartHeight - barHeight;
          return (
            <g key={i} className="cursor-pointer hover:opacity-80 transition-opacity">
              <rect x={x} y={y} width={barWidth} height={Math.max(barHeight, 2)} fill="url(#consumoGradient)" rx="6" />
              <title>{d.consumo.toFixed(2)} L/100km - {d.mesNombre}</title>
              <text x={x + barWidth / 2} y={height - padding + 20} textAnchor="middle" fontSize="11" fill="#6b7280">
                {d.mesNombre}
              </text>
              <text x={x + barWidth / 2} y={y - 8} textAnchor="middle" fontSize="12" fill="#374151" fontWeight="700">
                {d.consumo.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Etiquetas de eje */}
        <text x={padding / 2} y={padding - 20} fontSize="12" fill="#374151" fontWeight="600">L/100km</text>
        <text x={width / 2} y={height - 5} textAnchor="middle" fontSize="12" fill="#374151" fontWeight="600">Mes</text>

        <defs>
          <linearGradient id="consumoGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  const getEventoEstado = (evento: EventoCoche) => {
    if (!evento.fecha_programada) return { texto: 'Sin fecha', color: 'bg-gray-100 text-gray-700' };
    
    const hoy = new Date();
    const fechaProgramada = new Date(evento.fecha_programada);
    const diff = Math.ceil((fechaProgramada.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));

    if (diff < 0) return { texto: 'Vencido', color: 'bg-red-100 text-red-700 border-red-300' };
    if (diff <= 7) return { texto: 'Urgente', color: 'bg-orange-100 text-orange-700 border-orange-300' };
    if (diff <= 30) return { texto: 'Próximo', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' };
    return { texto: 'Programado', color: 'bg-blue-100 text-blue-700 border-blue-300' };
  };

  const totalPaginasVehiculos = Math.ceil(coches.length / vehiculosPorPagina);
  
  const cambiarPaginaVehiculos = (direccion: 'prev' | 'next') => {
    if (direccion === 'prev') {
      setPaginaVehiculos(prev => Math.max(0, prev - 1));
    } else {
      setPaginaVehiculos(prev => Math.min(totalPaginasVehiculos - 1, prev + 1));
    }
  };

  const vehiculosPaginados = coches.slice(
    paginaVehiculos * vehiculosPorPagina,
    (paginaVehiculos + 1) * vehiculosPorPagina
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="w-full px-2 sm:px-4 py-3 space-y-4">
        {/* Header con información del usuario */}
        <div className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-xs text-gray-600">
                Bienvenido, <span className="font-semibold text-blue-600">{user?.user_metadata?.full_name || user?.email}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {user?.user_metadata?.avatar_url && (
                <img 
                  src={user.user_metadata.avatar_url} 
                  alt="Avatar" 
                  className="h-8 w-8 rounded-full"
                />
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards - Responsive grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
          {/* Total Vehículos */}
          <div className="bg-white rounded-lg shadow border border-gray-100 p-3 sm:p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <TruckIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-600 font-medium">Vehículos</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900">{coches.length}</p>
              </div>
            </div>
          </div>

          {/* Promedio KM */}
          <div className="bg-white rounded-lg shadow border border-gray-100 p-3 sm:p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600">
                <WrenchIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-600 font-medium">Promedio KM</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900">{formatNumber(promedioKmPorVehiculo)}</p>
              </div>
            </div>
          </div>

          {/* Total KM */}
          <div className="bg-white rounded-lg shadow border border-gray-100 p-3 sm:p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600">
                <ChartBarIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-600 font-medium">Total KM</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900">
                  {formatNumber(coches.reduce((sum, c) => sum + (c.km_actual || 0), 0))}
                </p>
              </div>
            </div>
          </div>

          {/* Vehículos Activos */}
          <div className="bg-white rounded-lg shadow border border-gray-100 p-3 sm:p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600">
                <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-600 font-medium">Activos</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900">
                  {coches.filter(c => c.km_actual !== null).length}
                </p>
              </div>
            </div>
          </div>

          {/* Eventos Pendientes */}
          <div className="bg-white rounded-lg shadow border border-gray-100 p-3 sm:p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-600">
                <CalendarIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-600 font-medium">Eventos</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900">
                  {process.env.NODE_ENV !== 'production' ? eventosPendientes.length : 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="bg-white rounded-lg shadow border border-gray-100 p-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
            <Link
              href="/coches/gestion"
              className="flex items-center justify-center gap-2 p-3 rounded-lg border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-all"
            >
              <PlusIcon className="h-4 w-4 text-blue-600 flex-shrink-0" />
              <span className="text-sm font-semibold text-gray-900 text-center">Agregar Vehículo</span>
            </Link>
            <Link
              href="/coches/kilometraje"
              className="flex items-center justify-center gap-2 p-3 rounded-lg border-2 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all"
            >
              <WrenchIcon className="h-4 w-4 text-indigo-600 flex-shrink-0" />
              <span className="text-sm font-semibold text-gray-900 text-center">Registrar Kilometraje</span>
            </Link>
            <Link
              href="/repostajes/agregar"
              className="flex items-center justify-center gap-2 p-3 rounded-lg border-2 border-orange-200 hover:border-orange-400 hover:bg-orange-50 transition-all"
            >
              <FireIcon className="h-4 w-4 text-orange-600 flex-shrink-0" />
              <span className="text-sm font-semibold text-gray-900 text-center">Agregar Repostaje</span>
            </Link>
          </div>
        </div>

        {/* Análisis y Estadísticas - 3 Gráficos */}
        <div className="bg-white rounded-lg shadow border border-gray-100">
          <div className="px-3 sm:px-4 py-3 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900">Análisis y Estadísticas</h2>
            {coches.length > 0 && (
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600 font-medium">Vehículo:</label>
                <select
                  value={vehiculoSeleccionado}
                  onChange={(e) => setVehiculoSeleccionado(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 min-w-0"
                >
                  {coches.map((coche) => (
                    <option key={coche.id} value={coche.id}>
                      {coche.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          
          <div className="p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Gráfico 1: Evolución Kilometraje */}
            <div className="border border-gray-200 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">📊 Evolución Kilometraje</h3>
              {getEvolucionKilometraje().length > 0 ? (
                <div className="h-48 sm:h-56">
                  <LineChart data={getEvolucionKilometraje()} />
                </div>
              ) : (
                <div className="h-48 sm:h-56 flex items-center justify-center">
                  <p className="text-sm text-gray-400">Sin datos</p>
                </div>
              )}
            </div>

            {/* Gráfico 2: Gastos Mensuales */}
            <div className="border border-gray-200 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">💰 Gastos Mensuales</h3>
              {getGastosMensuales().length > 0 ? (
                <div className="h-48 sm:h-56">
                  <BarChart data={getGastosMensuales()} />
                </div>
              ) : (
                <div className="h-48 sm:h-56 flex items-center justify-center">
                  <p className="text-sm text-gray-400">Sin datos</p>
                </div>
              )}
            </div>

            {/* Gráfico 3: Consumo Promedio */}
            <div className="border border-gray-200 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">⛽ Consumo Promedio</h3>
              {getConsumoPorPeriodo().length > 0 ? (
                <div className="h-48 sm:h-56">
                  <ConsumoChart data={getConsumoPorPeriodo()} />
                </div>
              ) : (
                <div className="h-48 sm:h-56 flex items-center justify-center">
                  <p className="text-sm text-gray-400">Sin datos</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Vehículos Registrados - Paginación con Flechas */}
        <div className="bg-white rounded-lg shadow border border-gray-100">
          <div className="px-3 sm:px-4 py-3 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900">
              Vehículos Registrados 
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({coches.length} total)
              </span>
            </h2>
            <div className="flex items-center justify-between sm:justify-end gap-3">
              {totalPaginasVehiculos > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => cambiarPaginaVehiculos('prev')}
                    disabled={paginaVehiculos === 0}
                    className={`p-1.5 rounded transition-colors ${
                      paginaVehiculos === 0
                        ? 'text-gray-300 cursor-not-allowed'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    aria-label="Anterior"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <span className="text-sm text-gray-600 font-medium min-w-[60px] text-center">
                    {paginaVehiculos + 1} / {totalPaginasVehiculos}
                  </span>
                  <button
                    onClick={() => cambiarPaginaVehiculos('next')}
                    disabled={paginaVehiculos === totalPaginasVehiculos - 1}
                    className={`p-1.5 rounded transition-colors ${
                      paginaVehiculos === totalPaginasVehiculos - 1
                        ? 'text-gray-300 cursor-not-allowed'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    aria-label="Siguiente"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              )}
              <Link
                href="/coches/gestion"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Gestionar →
              </Link>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-sm text-gray-600">Cargando vehículos...</p>
              </div>
            </div>
          ) : coches.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center px-4">
                <TruckIcon className="mx-auto h-16 w-16 text-gray-300 mb-3" />
                <h3 className="text-base font-medium text-gray-900 mb-2">No hay vehículos registrados</h3>
                <p className="text-sm text-gray-500 mb-4">Comienza agregando tu primer vehículo</p>
                <Link
                  href="/coches/gestion"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all inline-flex items-center gap-2"
                >
                  <PlusIcon className="h-4 w-4" />
                  Agregar Primer Vehículo
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-3 sm:p-4">
              <div className={`w-full grid gap-3 sm:gap-4 ${
                vehiculosPaginados.length === 1 ? 'grid-cols-1 max-w-md mx-auto' :
                vehiculosPaginados.length === 2 ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto' :
                vehiculosPaginados.length === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto' :
                vehiculosPaginados.length === 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' :
                'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
              }`}>
                {vehiculosPaginados.map((coche) => (
                  <div
                    key={coche.id}
                    className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 p-3 sm:p-4 hover:shadow-xl hover:border-blue-400 transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">{coche.nombre}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">{coche.matricula}</p>
                      </div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0 ml-2 ${
                        coche.km_actual ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {coche.km_actual ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    
                    <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                      {coche.marca && coche.modelo && (
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                          <TruckIcon className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 text-blue-600" />
                          <span className="truncate">{coche.marca} {coche.modelo}</span>
                        </div>
                      )}
                      {coche.anio && (
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                          <CalendarIcon className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 text-indigo-600" />
                          <span>Año {coche.anio}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                        <ChartBarIcon className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 text-purple-600" />
                        <span className="truncate font-semibold">{coche.km_actual ? `${formatNumber(coche.km_actual)} km` : 'Sin datos'}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <Link
                        href="/coches/kilometraje"
                        className="flex-1 px-3 py-2 bg-white text-blue-600 border-2 border-blue-300 rounded-lg text-xs sm:text-sm font-semibold hover:bg-blue-50 hover:border-blue-400 transition-all text-center"
                      >
                        Registrar KM
                      </Link>
                      <Link
                        href="/repostajes/agregar"
                        className="flex-1 px-3 py-2 bg-white text-orange-600 border-2 border-orange-300 rounded-lg text-xs sm:text-sm font-semibold hover:bg-orange-50 hover:border-orange-400 transition-all text-center"
                      >
                        Repostar
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
