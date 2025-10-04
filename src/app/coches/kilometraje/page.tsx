"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  WrenchIcon,
  DocumentArrowUpIcon,
  ChartBarIcon,
  CalendarIcon,
  TruckIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche, CocheKilometraje } from "@/lib/types";
import ExcelImporter from "@/components/ExcelImporter";

export default function KilometrajeCochePage() {
  const [kilometrajes, setKilometrajes] = useState<CocheKilometraje[]>([]);
  const [coches, setCoches] = useState<Coche[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [editingKilometraje, setEditingKilometraje] = useState<CocheKilometraje | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: string; nombre: string }>({ show: false, id: '', nombre: '' });
  const [filtros, setFiltros] = useState({
    id_coche: "",
    fecha_desde: "",
    fecha_hasta: ""
  });
  const [formData, setFormData] = useState({
    id_coche: "",
    fecha: new Date().toISOString().split('T')[0],
    km: "",
    nota: ""
  });
  const [ultimoKm, setUltimoKm] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const { data: cochesData } = await supabase.from("coches").select("*").order("nombre");
      const { data: kilometrajesData } = await supabase
        .from("coche_kilometrajes")
        .select("*, coche:coches(*)")
        .order("fecha", { ascending: false })
        .order("km", { ascending: false });
  
      setCoches(cochesData || []);
      setKilometrajes(kilometrajesData || []);
      
      setIsLoading(false);
    };
  
    fetchData();
  }, []);

  useEffect(() => {
    const fetchUltimoKm = async () => {
      if (formData.id_coche) {
        const { data } = await supabase
          .from("coche_kilometrajes")
          .select("km")
          .eq("id_coche", formData.id_coche)
          .order("fecha", { ascending: false })
          .order("km", { ascending: false })
          .limit(1)
          .single();
        
        setUltimoKm(data?.km || null);
      } else {
        setUltimoKm(null);
      }
    };

    fetchUltimoKm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.id_coche]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    const nuevoKilometraje = {
      id_coche: formData.id_coche,
      fecha: formData.fecha,
      km: parseInt(formData.km),
      nota: formData.nota || null
    };
  
    let error;
    if (editingKilometraje) {
      const { error: updateError } = await supabase
        .from("coche_kilometrajes")
        .update(nuevoKilometraje)
        .eq("id", editingKilometraje.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("coche_kilometrajes")
        .insert(nuevoKilometraje);
      error = insertError;
    }
  
    if (error) {
      alert("Error al guardar kilometraje: " + error.message);
    } else {
      // Recargar datos
      const { data: kilometrajesData } = await supabase
        .from("coche_kilometrajes")
        .select("*, coche:coches(*)")
        .order("fecha", { ascending: false })
        .order("km", { ascending: false });
      setKilometrajes(kilometrajesData || []);
      handleCancel();
    }
  };

  const handleEdit = (kilometraje: CocheKilometraje) => {
    setEditingKilometraje(kilometraje);
    setFormData({
      id_coche: kilometraje.id_coche,
      fecha: kilometraje.fecha,
      km: kilometraje.km.toString(),
      nota: kilometraje.nota || ""
    });
    setShowForm(true);
  };

  const handleDeleteClick = (kilometraje: CocheKilometraje) => {
    setDeleteConfirm({
      show: true,
      id: kilometraje.id,
      nombre: `${kilometraje.km} km - ${new Date(kilometraje.fecha).toLocaleDateString('es-ES')}`
    });
  };

  const handleDeleteConfirm = async () => {
    const { error } = await supabase.from("coche_kilometrajes").delete().eq("id", deleteConfirm.id);
    if (error) {
      alert("Error al eliminar kilometraje: " + error.message);
    } else {
      setKilometrajes(kilometrajes.filter(k => k.id !== deleteConfirm.id));
    }
    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleCancel = () => {
    setEditingKilometraje(null);
    setFormData({
      id_coche: "",
      fecha: new Date().toISOString().split('T')[0],
      km: "",
      nota: ""
    });
    setShowForm(false);
  };

  // Función para importar datos desde Excel
  const handleImportKilometraje = async (data: any[]) => {
    const kilometrajesToInsert = data.map(row => ({
      id_coche: row.id_coche,
      fecha: row.fecha,
      km: row.km,
      nota: row.nota || null
    }));

    const { error } = await supabase
      .from("coche_kilometrajes")
      .insert(kilometrajesToInsert);

    if (error) {
      throw new Error(`Error al importar: ${error.message}`);
    }

    // Recargar datos
    const { data: kilometrajesData } = await supabase
      .from("coche_kilometrajes")
      .select("*, coche:coches(*)")
      .order("fecha", { ascending: false })
      .order("km", { ascending: false });
    setKilometrajes(kilometrajesData || []);
  };

  // Configuración de columnas para Excel
  const kilometrajeColumns = [
    {
      name: "Coche ID",
      key: "id_coche",
      required: true,
      type: "string" as const,
      validation: (value: any) => {
        const cocheExists = coches.some(c => c.id === value);
        return cocheExists ? null : "El ID del coche no existe en la base de datos";
      }
    },
    {
      name: "Fecha",
      key: "fecha",
      required: true,
      type: "date" as const
    },
    {
      name: "Kilometraje",
      key: "km",
      required: true,
      type: "number" as const,
      validation: (value: any) => {
        return value > 0 ? null : "El kilometraje debe ser mayor a 0";
      }
    },
    {
      name: "Nota",
      key: "nota",
      required: false,
      type: "string" as const
    }
  ];

  // Datos de ejemplo para la plantilla
  const kilometrajeExampleData = [
    {
      id_coche: coches.length > 0 ? coches[0].id : "ejemplo-id-coche",
      fecha: "2024-01-15",
      km: 50000,
      nota: "Revisión mensual"
    },
    {
      id_coche: coches.length > 1 ? coches[1].id : "ejemplo-id-coche-2",
      fecha: "2024-01-20",
      km: 75000,
      nota: "Antes del viaje"
    }
  ];

  // ========== FILTROS ==========
  
  const kilometrajesFiltrados = useMemo(() => {
    return kilometrajes.filter(km => {
      if (filtros.id_coche && km.id_coche !== filtros.id_coche) return false;
      if (filtros.fecha_desde && km.fecha < filtros.fecha_desde) return false;
      if (filtros.fecha_hasta && km.fecha > filtros.fecha_hasta) return false;
      return true;
    });
  }, [kilometrajes, filtros]);

  const hayFiltrosActivos = useMemo(() => {
    return !!(filtros.id_coche || filtros.fecha_desde || filtros.fecha_hasta);
  }, [filtros]);

  const limpiarFiltros = () => {
    setFiltros({ id_coche: "", fecha_desde: "", fecha_hasta: "" });
  };

  // ========== CÁLCULOS Y MÉTRICAS ==========

  // Calcular indicadores por coche
  const getIndicadoresPorCoche = (idCoche: string) => {
    const kmsCoche = kilometrajes
      .filter(k => k.id_coche === idCoche)
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

    if (kmsCoche.length < 2) return null;

    const primerRegistro = kmsCoche[0];
    const ultimoRegistro = kmsCoche[kmsCoche.length - 1];
    
    const kmRecorridos = ultimoRegistro.km - primerRegistro.km;
    const diasTranscurridos = Math.ceil(
      (new Date(ultimoRegistro.fecha).getTime() - new Date(primerRegistro.fecha).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    const kmPorDia = kmRecorridos / diasTranscurridos;
    const kmPorMes = kmPorDia * 30;
    const kmPorAño = kmPorDia * 365;

    return {
      kmRecorridos,
      diasTranscurridos,
      kmPorMes,
      kmPorAño,
      ultimoKm: ultimoRegistro.km,
      fechaUltimo: ultimoRegistro.fecha
    };
  };

  // Obtener datos para el gráfico
  const getEvolucionKilometraje = () => {
    const ordenados = [...kilometrajesFiltrados].sort((a, b) => 
      new Date(a.fecha).getTime() - new Date(b.fecha).getTime()
    );
    
    return ordenados.map(k => ({
      fecha: k.fecha,
      km: k.km,
      cocheNombre: k.coche?.nombre || '',
      fechaCorta: new Date(k.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
    }));
  };

  // Calcular predicción futura
  const getPrediccion = (idCoche: string, mesesFuturos: number = 6) => {
    const indicadores = getIndicadoresPorCoche(idCoche);
    if (!indicadores) return null;

    const kmPredichos = indicadores.ultimoKm + (indicadores.kmPorMes * mesesFuturos);
    const fechaPrediccion = new Date();
    fechaPrediccion.setMonth(fechaPrediccion.getMonth() + mesesFuturos);

    return {
      kmPredichos,
      fechaPrediccion,
      kmPorMes: indicadores.kmPorMes
    };
  };

  // Calcular km recorridos desde el anterior
  const getKmRecorridos = (kilometraje: CocheKilometraje, index: number) => {
    // Buscar el registro anterior del mismo coche
    const registrosCoche = kilometrajesFiltrados
      .filter(k => k.id_coche === kilometraje.id_coche)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
    
    const indexCoche = registrosCoche.findIndex(k => k.id === kilometraje.id);
    
    if (indexCoche < registrosCoche.length - 1) {
      const anterior = registrosCoche[indexCoche + 1];
      return kilometraje.km - anterior.km;
    }
    
    return null;
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num);
  };

  // ========== COMPONENTE DE GRÁFICO ==========
  
  const LineChart = ({ data }: { data: { fecha: string; km: number; cocheNombre: string; fechaCorta: string }[] }) => {
    if (data.length === 0) return null;

    const padding = 40;
    const width = 800;
    const height = 300;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const kms = data.map(d => d.km);
    const minKm = Math.min(...kms);
    const maxKm = Math.max(...kms);
    const rangoKm = maxKm - minKm || 1;

    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1 || 1)) * chartWidth;
      const y = padding + chartHeight - ((d.km - minKm) / rangoKm) * chartHeight;
      return { x, y, ...d };
    });

    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    const numLineas = 5;
    const lineasHorizontales = Array.from({ length: numLineas }, (_, i) => {
      const valor = minKm + (rangoKm * i) / (numLineas - 1);
      const y = padding + chartHeight - ((valor - minKm) / rangoKm) * chartHeight;
      return { valor, y };
    });

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Líneas de referencia */}
        {lineasHorizontales.map((linea, i) => (
          <g key={i}>
            <line x1={padding} y1={linea.y} x2={width - padding} y2={linea.y} stroke="#e5e7eb" strokeWidth="1" />
            <text x={padding - 5} y={linea.y} textAnchor="end" fontSize="10" fill="#6b7280" dominantBaseline="middle">
              {Math.round(linea.valor).toLocaleString()} km
            </text>
          </g>
        ))}

        {/* Línea del gráfico */}
        <path d={pathData} fill="none" stroke="url(#kmGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Área bajo la línea */}
        <path
          d={`${pathData} L ${points[points.length - 1].x} ${padding + chartHeight} L ${padding} ${padding + chartHeight} Z`}
          fill="url(#kmAreaGradient)"
          opacity="0.2"
        />

        {/* Puntos */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="white" stroke="#3b82f6" strokeWidth="2" />
            {(data.length <= 10 || i % Math.ceil(data.length / 10) === 0) && (
              <text x={p.x} y={height - padding + 15} textAnchor="middle" fontSize="10" fill="#6b7280">
                {p.fechaCorta}
              </text>
            )}
          </g>
        ))}

        {/* Gradientes */}
        <defs>
          <linearGradient id="kmGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id="kmAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Kilometraje</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Registra y analiza el kilometraje de tus vehículos</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={() => setShowImporter(!showImporter)}
                className="bg-gray-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 shadow text-sm sm:text-base"
              >
                <DocumentArrowUpIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">{showImporter ? "Ocultar Importador" : "Importar Excel"}</span>
                <span className="sm:hidden">Importar</span>
              </button>
              <button
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl text-sm sm:text-base"
              >
                <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                Agregar Kilometraje
              </button>
            </div>
          </div>
        </div>

        {/* Excel Importer */}
        {showImporter && (
          <div className="mb-8">
            <ExcelImporter
              onImport={handleImportKilometraje}
              columns={kilometrajeColumns}
              title="Importar Kilometraje"
              description="Sube un archivo Excel con los datos de kilometraje. Asegúrate de que las columnas coincidan con los nombres esperados."
              exampleData={kilometrajeExampleData}
            />
          </div>
        )}

        {/* Indicadores por Coche */}
        {kilometrajes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {coches.map(coche => {
              const indicadores = getIndicadoresPorCoche(coche.id);
              if (!indicadores) return null;

              return (
                <div key={coche.id} className="bg-white rounded-lg shadow border border-gray-100 p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <TruckIcon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{coche.nombre}</h3>
                      <p className="text-xs text-gray-500">
                        {coche.marca} {coche.modelo}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Último registro:</span>
                      <span className="font-semibold text-gray-900">{formatNumber(indicadores.ultimoKm)} km</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Promedio mensual:</span>
                      <span className="font-semibold text-blue-600">{formatNumber(Math.round(indicadores.kmPorMes))} km/mes</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Promedio anual:</span>
                      <span className="font-semibold text-indigo-600">{formatNumber(Math.round(indicadores.kmPorAño))} km/año</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Km recorridos:</span>
                      <span className="font-semibold text-green-600">{formatNumber(indicadores.kmRecorridos)} km</span>
                    </div>
                  </div>

                  {/* Predicción a 6 meses */}
                  {(() => {
                    const prediccion = getPrediccion(coche.id, 6);
                    return prediccion && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="text-xs text-gray-600 mb-1">Predicción a 6 meses:</div>
                        <div className="text-lg font-bold text-purple-600">
                          {formatNumber(Math.round(prediccion.kmPredichos))} km
                        </div>
                        <div className="text-xs text-gray-500">
                          {prediccion.fechaPrediccion.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })}
          </div>
        )}

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
              {editingKilometraje ? "Editar Kilometraje" : "Agregar Kilometraje"}
            </h2>
                  <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
                    <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </div>
              </div>
            
            {/* Último km registrado */}
              {ultimoKm && !editingKilometraje && (
                <div className="mx-4 sm:mx-6 mt-4 sm:mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 text-blue-800">
                  <WrenchIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="font-medium text-sm sm:text-base">Último km registrado: {formatNumber(ultimoKm)} km</span>
                </div>
              </div>
            )}

              <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                    <label htmlFor="id_coche" className="block text-sm font-medium text-gray-700 mb-2">
                      Vehículo *
                  </label>
                  <select
                    id="id_coche"
                    value={formData.id_coche}
                    onChange={(e) => setFormData({ ...formData, id_coche: e.target.value })}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                    required
                  >
                      <option value="">Seleccionar vehículo</option>
                    {coches.map((coche) => (
                      <option key={coche.id} value={coche.id}>
                        {coche.nombre} {coche.marca && coche.modelo ? `(${coche.marca} ${coche.modelo})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                    <label htmlFor="fecha" className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    id="fecha"
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                    <label htmlFor="km" className="block text-sm font-medium text-gray-700 mb-2">
                    Kilometraje *
                  </label>
                  <input
                    type="number"
                    id="km"
                    value={formData.km}
                    onChange={(e) => setFormData({ ...formData, km: e.target.value })}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                    min="0"
                      placeholder="150000"
                    required
                  />
                </div>

                <div>
                    <label htmlFor="nota" className="block text-sm font-medium text-gray-700 mb-2">
                    Nota (opcional)
                  </label>
                  <input
                    type="text"
                    id="nota"
                    value={formData.nota}
                    onChange={(e) => setFormData({ ...formData, nota: e.target.value })}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                      placeholder="Ej: Viaje a Madrid, Revisión..."
                  />
                </div>
              </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base"
                  >
                    Cancelar
                  </button>
                <button
                  type="submit"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium text-sm sm:text-base"
                >
                  {editingKilometraje ? "Actualizar" : "Guardar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Filtros */}
        {kilometrajes.length > 0 && (
          <div className="bg-white rounded-lg shadow border border-gray-100 p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="flex items-center gap-2 mb-4">
              <FunnelIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
              <h3 className="text-sm sm:text-base font-semibold text-gray-900">Filtros</h3>
              {hayFiltrosActivos && (
                <button onClick={limpiarFiltros} className="ml-auto text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium">
                  Limpiar filtros
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <label htmlFor="filtro_coche" className="block text-sm font-medium text-gray-700 mb-2">
                  Vehículo
                </label>
                <select
                  id="filtro_coche"
                  value={filtros.id_coche}
                  onChange={(e) => setFiltros({ ...filtros, id_coche: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                >
                  <option value="">Todos los vehículos</option>
                  {coches.map((coche) => (
                    <option key={coche.id} value={coche.id}>
                      {coche.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filtro_fecha_desde" className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha Desde
                </label>
                <input
                  type="date"
                  id="filtro_fecha_desde"
                  value={filtros.fecha_desde}
                  onChange={(e) => setFiltros({ ...filtros, fecha_desde: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                />
              </div>

              <div>
                <label htmlFor="filtro_fecha_hasta" className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha Hasta
                </label>
                <input
                  type="date"
                  id="filtro_fecha_hasta"
                  value={filtros.fecha_hasta}
                  onChange={(e) => setFiltros({ ...filtros, fecha_hasta: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                />
              </div>
            </div>

            {hayFiltrosActivos && (
              <div className="mt-4 text-sm text-gray-600">
                Mostrando {kilometrajesFiltrados.length} de {kilometrajes.length} registros
              </div>
            )}
          </div>
        )}

        {/* Gráfico de Evolución */}
        {getEvolucionKilometraje().length > 0 && (
          <div className="bg-white rounded-lg shadow border border-gray-100 p-6 mb-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ChartBarIcon className="h-5 w-5 text-blue-600" />
              Evolución del Kilometraje
            </h3>
            <div className="w-full h-80">
              <LineChart data={getEvolucionKilometraje()} />
            </div>
          </div>
        )}

        {/* List */}
        <div className="bg-white rounded-lg shadow border border-gray-100">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Historial de Kilometraje</h3>
            {kilometrajes.length > 0 && (
              <span className="text-xs sm:text-sm text-gray-500">
                {hayFiltrosActivos 
                  ? `${kilometrajesFiltrados.length} de ${kilometrajes.length} ${kilometrajes.length === 1 ? 'registro' : 'registros'}`
                  : `${kilometrajes.length} ${kilometrajes.length === 1 ? 'registro' : 'registros'} total${kilometrajes.length !== 1 ? 'es' : ''}`
                }
              </span>
            )}
          </div>
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Cargando kilometrajes...</p>
            </div>
          ) : kilometrajes.length === 0 ? (
            <div className="p-12 text-center">
              <WrenchIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay registros de kilometraje</h3>
              <p className="text-gray-500 mb-6">
                Comienza agregando el primer registro de kilometraje.
              </p>
                <button
                  onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 inline-flex items-center gap-2"
                >
                <PlusIcon className="h-5 w-5" />
                  Agregar Kilometraje
                </button>
              </div>
          ) : kilometrajesFiltrados.length === 0 ? (
            <div className="p-12 text-center">
              <FunnelIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron resultados</h3>
              <p className="text-gray-500 mb-6">No hay registros que coincidan con los filtros seleccionados.</p>
              <button
                onClick={limpiarFiltros}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 inline-flex items-center gap-2"
              >
                <XMarkIcon className="h-5 w-5" />
                Limpiar Filtros
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vehículo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kilometraje
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Km Recorridos
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nota
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {kilometrajesFiltrados.map((kilometraje, index) => {
                      const kmRecorridos = getKmRecorridos(kilometraje, index);
                      return (
                        <tr key={kilometraje.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-900">
                            <div className="font-medium">{kilometraje.coche?.nombre}</div>
                            {kilometraje.coche?.marca && kilometraje.coche?.modelo && (
                              <div className="text-xs text-gray-500">
                                {kilometraje.coche.marca} {kilometraje.coche.modelo}
                              </div>
                            )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(kilometraje.fecha).toLocaleDateString('es-ES')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatNumber(kilometraje.km)} km
                        </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {kmRecorridos !== null ? (
                              <span className={`font-semibold ${kmRecorridos > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                {kmRecorridos > 0 ? '+' : ''}{formatNumber(kmRecorridos)} km
                              </span>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {kilometraje.nota || "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(kilometraje)}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                                title="Editar"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                              <button
                                onClick={() => handleDeleteClick(kilometraje)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title="Eliminar"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden p-4 space-y-4">
                {kilometrajesFiltrados.map((kilometraje, index) => {
                  const kmRecorridos = getKmRecorridos(kilometraje, index);
                  return (
                    <div key={kilometraje.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-base font-semibold text-gray-900 truncate">{kilometraje.coche?.nombre}</h4>
                          {kilometraje.coche?.marca && kilometraje.coche?.modelo && (
                            <p className="text-sm text-gray-600 truncate">
                              {kilometraje.coche.marca} {kilometraje.coche.modelo}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 ml-2">
                          <button
                            onClick={() => handleEdit(kilometraje)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100 transition-colors"
                            title="Editar"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(kilometraje)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-colors"
                            title="Eliminar"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">Fecha:</span>
                          <span className="ml-1 text-gray-900">{new Date(kilometraje.fecha).toLocaleDateString('es-ES')}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Kilometraje:</span>
                          <span className="ml-1 text-gray-900 font-semibold">{formatNumber(kilometraje.km)} km</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Km Recorridos:</span>
                          <span className={`ml-1 font-semibold ${kmRecorridos !== null && kmRecorridos > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                            {kmRecorridos !== null ? `${kmRecorridos > 0 ? '+' : ''}${formatNumber(kmRecorridos)} km` : '-'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Nota:</span>
                          <span className="ml-1 text-gray-900 truncate">{kilometraje.nota || "-"}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Diálogo de Confirmación */}
        <ConfirmDialog
          isOpen={deleteConfirm.show}
          title="Eliminar Registro de Kilometraje"
          message={`¿Estás seguro de que quieres eliminar el registro de ${deleteConfirm.nombre}? Esta acción no se puede deshacer.`}
          confirmText="Sí, eliminar"
          cancelText="Cancelar"
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          type="danger"
        />
      </div>
    </div>
  );
}
