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

export default function Home() {
  const [coches, setCoches] = useState<Coche[]>([]);
  const [eventosPendientes, setEventosPendientes] = useState<EventoCoche[]>([]);
  const [kilometrajes, setKilometrajes] = useState<CocheKilometraje[]>([]);
  const [repostajes, setRepostajes] = useState<Repostaje[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'kilometraje' | 'gastos' | 'consumo'>('kilometraje');
  const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState<string>("");

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      // Cargar coches
      const { data: cochesData } = await supabase
        .from("coches")
        .select("*")
        .order("nombre");
      
      setCoches(cochesData || []);
      
      // Cargar kilometrajes
      const { data: kilometrajesData } = await supabase
        .from("coche_kilometrajes")
        .select("*")
        .order("fecha", { ascending: true });
      
      setKilometrajes(kilometrajesData || []);
      
      // Cargar repostajes
      const { data: repostajesData } = await supabase
        .from("repostajes")
        .select("*")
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
        .eq("estado", "pendiente")
        .order("fecha_programada", { ascending: true })
          .limit(10);
        
        setEventosPendientes(eventosData || []);
      }
      
      setIsLoading(false);
    };
  
    fetchData();
  }, []);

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

    const padding = 60;
    const width = 800;
    const height = 350;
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

    const padding = 60;
    const width = 800;
    const height = 350;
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

    const padding = 60;
    const width = 800;
    const height = 350;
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Panel de control y resumen de tu flota</p>
        </div>

        {/* Stats Cards */}
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 ${
          process.env.NODE_ENV !== 'production' ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
        }`}>
          {/* Total Vehículos */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <TruckIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <p className="text-xs font-medium text-gray-600 uppercase">Total Vehículos</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{coches.length}</p>
          </div>

          {/* Promedio KM */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600">
                <WrenchIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <p className="text-xs font-medium text-gray-600 uppercase">Promedio KM</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(promedioKmPorVehiculo)}</p>
          </div>

          {/* Total KM */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600">
                <ChartBarIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <p className="text-xs font-medium text-gray-600 uppercase">Total KM</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {formatNumber(coches.reduce((sum, c) => sum + (c.km_actual || 0), 0))}
            </p>
          </div>

          {/* Vehículos Activos */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600">
                <CheckCircleIcon className="h-5 w-5 text-white" />
              </div>
            </div>
            <p className="text-xs font-medium text-gray-600 uppercase">Activos</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {coches.filter(c => c.km_actual !== null).length}
            </p>
          </div>

          {/* Eventos Pendientes - Solo en desarrollo */}
          {process.env.NODE_ENV !== 'production' && (
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-600">
                  <CalendarIcon className="h-5 w-5 text-white" />
              </div>
              </div>
              <p className="text-xs font-medium text-gray-600 uppercase">Eventos Pendientes</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{eventosPendientes.length}</p>
            </div>
          )}
        </div>

        {/* Timeline de Próximos Eventos - Solo en desarrollo */}
        {process.env.NODE_ENV !== 'production' && eventosPendientes.length > 0 && (
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <ClockIcon className="h-6 w-6 text-blue-600" />
                Próximos Mantenimientos y Eventos
              </h2>
            <Link
                href="/coches/eventos"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Ver todos →
              </Link>
            </div>

            <div className="space-y-3">
              {eventosPendientes.slice(0, 5).map((evento) => {
                const estado = getEventoEstado(evento);
                return (
                  <div
                    key={evento.id}
                    className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                  >
                    {/* Indicador de estado */}
                    <div className="flex-shrink-0">
                      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${estado.color}`}>
                        {estado.texto}
                      </span>
                    </div>

                    {/* Info del evento */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">
                          {evento.coche?.nombre}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          evento.tipo_evento === 'mantenimiento' 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {evento.tipo_evento === 'mantenimiento' ? 'Mantenimiento' : 'Reparación'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {evento.tipo_evento === 'mantenimiento' 
                          ? evento.tipo_mantenimiento?.nombre 
                          : evento.notas
                        }
                      </p>
                    </div>

                    {/* Fecha programada */}
                    <div className="flex-shrink-0 text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {evento.fecha_programada ? formatDate(evento.fecha_programada) : '-'}
                      </div>
                      {evento.km_programado && (
                        <div className="text-xs text-gray-500">
                          {formatNumber(evento.km_programado)} km
                        </div>
                      )}
                    </div>

                    {/* Acciones rápidas */}
                    <div className="flex-shrink-0 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleMarcarResuelto(evento.id)}
                        className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Marcar resuelto
                      </button>
                      <Link
                        href="/coches/eventos"
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Ver detalle
                      </Link>
                    </div>
                </div>
                );
              })}
                </div>

            {eventosPendientes.length === 0 && (
              <div className="text-center py-8">
                <CheckCircleIcon className="mx-auto h-12 w-12 text-green-500 mb-3" />
                <p className="text-gray-600">¡Excelente! No hay eventos pendientes</p>
              </div>
            )}
        </div>
        )}

        {/* Acciones Rápidas */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/coches/gestion"
              className="flex items-center p-4 rounded-lg border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-all group"
            >
              <div className="p-2 rounded-lg bg-blue-100 group-hover:bg-blue-200 transition-colors mr-3">
                <PlusIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">Agregar Vehículo</div>
                <div className="text-xs text-gray-500">Registra un nuevo vehículo</div>
              </div>
            </Link>
            <Link
              href="/coches/kilometraje"
              className="flex items-center p-4 rounded-lg border-2 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
            >
              <div className="p-2 rounded-lg bg-indigo-100 group-hover:bg-indigo-200 transition-colors mr-3">
                <WrenchIcon className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">Registrar Kilometraje</div>
                <div className="text-xs text-gray-500">Actualiza el odómetro</div>
              </div>
            </Link>
            <Link
              href="/repostajes/agregar"
              className="flex items-center p-4 rounded-lg border-2 border-orange-200 hover:border-orange-400 hover:bg-orange-50 transition-all group"
            >
              <div className="p-2 rounded-lg bg-orange-100 group-hover:bg-orange-200 transition-colors mr-3">
                <FireIcon className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">Agregar Repostaje</div>
                <div className="text-xs text-gray-500">Registra combustible</div>
              </div>
            </Link>
          </div>
        </div>

        {/* Gráficos con Tabs */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 mb-8">
          {/* Header con selector de vehículo */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Análisis y Estadísticas</h2>
              {coches.length > 0 && (
                <div className="flex items-center gap-3">
                  <label htmlFor="vehiculo-grafico" className="text-sm font-medium text-gray-700">
                    Vehículo:
                  </label>
                  <select
                    id="vehiculo-grafico"
                    value={vehiculoSeleccionado}
                    onChange={(e) => setVehiculoSeleccionado(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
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
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex gap-1 p-2">
              <button
                onClick={() => setActiveTab('kilometraje')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'kilometraje'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                📊 Evolución Kilometraje
              </button>
              <button
                onClick={() => setActiveTab('gastos')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'gastos'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                💰 Gastos Mensuales
              </button>
              <button
                onClick={() => setActiveTab('consumo')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'consumo'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                ⛽ Consumo Promedio
              </button>
            </div>
          </div>

          {/* Contenido de tabs */}
          <div className="p-6">
            {activeTab === 'kilometraje' && (
              <>
                {getEvolucionKilometraje().length > 0 ? (
                  <>
                    <div className="w-full h-80">
                      <LineChart data={getEvolucionKilometraje()} />
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4">
                      <div className="bg-blue-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-blue-600 font-medium">Registros</div>
                        <div className="text-lg font-bold text-blue-900">{getEvolucionKilometraje().length}</div>
                      </div>
                      <div className="bg-indigo-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-indigo-600 font-medium">Primer Registro</div>
                        <div className="text-lg font-bold text-indigo-900">
                          {formatNumber(getEvolucionKilometraje()[0].km)} km
                        </div>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-purple-600 font-medium">Último Registro</div>
                        <div className="text-lg font-bold text-purple-900">
                          {formatNumber(getEvolucionKilometraje()[getEvolucionKilometraje().length - 1].km)} km
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <ChartBarIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                    <p className="text-gray-600">No hay registros de kilometraje</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {vehiculoSeleccionado 
                        ? 'Este vehículo no tiene registros de kilometraje'
                        : 'Selecciona un vehículo con registros'}
                    </p>
                  </div>
                )}
              </>
            )}
            {activeTab === 'gastos' && (
              <>
                {getGastosMensuales().length > 0 ? (
                  <>
                    <div className="w-full h-80">
                      <BarChart data={getGastosMensuales()} />
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4">
                      <div className="bg-orange-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-orange-600 font-medium">Total Gastado</div>
                        <div className="text-lg font-bold text-orange-900">
                          {formatCurrency(getGastosMensuales().reduce((sum, m) => sum + m.gasto, 0))}
                        </div>
                      </div>
                      <div className="bg-red-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-red-600 font-medium">Promedio Mensual</div>
                        <div className="text-lg font-bold text-red-900">
                          {formatCurrency(getGastosMensuales().reduce((sum, m) => sum + m.gasto, 0) / getGastosMensuales().length)}
                        </div>
                      </div>
                      <div className="bg-amber-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-amber-600 font-medium">Meses Registrados</div>
                        <div className="text-lg font-bold text-amber-900">{getGastosMensuales().length}</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <CurrencyEuroIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                    <p className="text-gray-600">No hay registros de gastos</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {vehiculoSeleccionado 
                        ? 'Este vehículo no tiene repostajes registrados'
                        : 'Selecciona un vehículo con repostajes'}
                    </p>
                  </div>
                )}
              </>
            )}
            {activeTab === 'consumo' && (
              <>
                {getConsumoPorPeriodo().length > 0 ? (
                  <>
                    <div className="w-full h-80">
                      <ConsumoChart data={getConsumoPorPeriodo()} />
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4">
                      <div className="bg-green-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-green-600 font-medium">Consumo Promedio</div>
                        <div className="text-lg font-bold text-green-900">
                          {(getConsumoPorPeriodo().reduce((sum, m) => sum + m.consumo, 0) / getConsumoPorPeriodo().length).toFixed(1)} L/100km
                        </div>
                      </div>
                      <div className="bg-emerald-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-emerald-600 font-medium">Consumo Mínimo</div>
                        <div className="text-lg font-bold text-emerald-900">
                          {Math.min(...getConsumoPorPeriodo().map(m => m.consumo)).toFixed(1)} L/100km
                        </div>
                      </div>
                      <div className="bg-teal-50 rounded-lg p-3 text-center">
                        <div className="text-xs text-teal-600 font-medium">Consumo Máximo</div>
                        <div className="text-lg font-bold text-teal-900">
                          {Math.max(...getConsumoPorPeriodo().map(m => m.consumo)).toFixed(1)} L/100km
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <FireIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                    <p className="text-gray-600">No hay datos de consumo</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {vehiculoSeleccionado 
                        ? 'Se necesitan registros de kilometraje y repostajes con litros'
                        : 'Selecciona un vehículo con datos completos'}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Vehículos Registrados */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Vehículos Registrados</h2>
            <Link
              href="/coches/gestion"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Gestionar →
            </Link>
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
                Comienza agregando tu primer vehículo para empezar a usar AutoBoard.
                </p>
                <Link
                  href="/coches/gestion"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 inline-flex items-center gap-2"
                >
                <PlusIcon className="h-5 w-5" />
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
      </div>
    </div>
  );
}
