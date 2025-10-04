"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  CalendarIcon,
  FunnelIcon,
  DocumentArrowUpIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche, EventoCoche, TipoMantenimientoCoche } from "@/lib/types";
import ExcelImporter from "@/components/ExcelImporter";

export default function EventosCochePage() {
  const router = useRouter();
  const [eventos, setEventos] = useState<EventoCoche[]>([]);
  const [coches, setCoches] = useState<Coche[]>([]);
  const [tiposMantenimiento, setTiposMantenimiento] = useState<TipoMantenimientoCoche[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Redirigir en producción
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      router.replace('/');
    }
  }, [router]);
  const [showForm, setShowForm] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [editingEvento, setEditingEvento] = useState<EventoCoche | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: string; info: string }>({ show: false, id: '', info: '' });
  const [formData, setFormData] = useState({
    id_coche: "",
    tipo_evento: "mantenimiento" as "mantenimiento" | "reparacion",
    id_tipo_mantenimiento: "",
    estado: "pendiente" as "pendiente" | "realizado" | "omitido",
    fecha_programada: "",
    km_programado: "",
    fecha_realizado: "",
    km_realizado: "",
    monto: "",
    proveedor: "",
    notas: ""
  });

  // Filtros
  const [filtroCoche, setFiltroCoche] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      // Cargar datos básicos
      const { data: cochesData } = await supabase.from("coches").select("*").order("nombre");
      const { data: tiposData } = await supabase.from("tipos_mantenimiento_coche").select("*").order("nombre");
      
      setCoches(cochesData || []);
      setTiposMantenimiento(tiposData || []);
      
      // Si solo hay un coche, seleccionarlo automáticamente
      if (cochesData && cochesData.length === 1 && !formData.id_coche) {
        setFormData(prev => ({ ...prev, id_coche: cochesData[0].id }));
      }
      
      // Cargar eventos con relaciones
      await fetchEventos();
      
      setIsLoading(false);
    };
  
    fetchData();
  }, []);

  const fetchEventos = async () => {
    let query = supabase
      .from("eventos_coche")
      .select(`
        *,
        coche:coches(*),
        tipo_mantenimiento:tipos_mantenimiento_coche(*)
      `)
      .order("fecha_programada", { ascending: false });

    // Aplicar filtros
    if (filtroCoche) {
      query = query.eq("id_coche", filtroCoche);
    }
    if (filtroEstado) {
      query = query.eq("estado", filtroEstado);
    }

    const { data } = await query;
    setEventos(data || []);
  };

  // Refetch eventos cuando cambien los filtros
  useEffect(() => {
    if (!isLoading) {
      fetchEventos();
    }
  }, [filtroCoche, filtroEstado]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    const nuevoEvento = {
      id_coche: formData.id_coche,
      tipo_evento: formData.tipo_evento,
      id_tipo_mantenimiento: formData.tipo_evento === "mantenimiento" ? formData.id_tipo_mantenimiento : null,
      estado: formData.estado,
      fecha_programada: formData.fecha_programada || null,
      km_programado: formData.km_programado ? parseInt(formData.km_programado) : null,
      fecha_realizado: formData.fecha_realizado || null,
      km_realizado: formData.km_realizado ? parseInt(formData.km_realizado) : null,
      monto: formData.monto ? parseFloat(formData.monto) : null,
      proveedor: formData.proveedor || null,
      notas: formData.notas || null
    };
  
    let error;
    if (editingEvento) {
      const { error: updateError } = await supabase
        .from("eventos_coche")
        .update(nuevoEvento)
        .eq("id", editingEvento.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("eventos_coche")
        .insert(nuevoEvento);
      error = insertError;
    }
  
    if (error) {
      alert("Error al guardar evento");
    } else {
      location.reload(); // simple reload para actualizar
    }
  };

  const handleEdit = (evento: EventoCoche) => {
    setEditingEvento(evento);
    setFormData({
      id_coche: evento.id_coche,
      tipo_evento: evento.tipo_evento,
      id_tipo_mantenimiento: evento.id_tipo_mantenimiento || "",
      estado: evento.estado,
      fecha_programada: evento.fecha_programada || "",
      km_programado: evento.km_programado?.toString() || "",
      fecha_realizado: evento.fecha_realizado || "",
      km_realizado: evento.km_realizado?.toString() || "",
      monto: evento.monto?.toString() || "",
      proveedor: evento.proveedor || "",
      notas: evento.notas || ""
    });
    setShowForm(true);
  };

  const handleDeleteClick = (evento: EventoCoche) => {
    const tipo = evento.tipo_evento === 'mantenimiento' ? 'Mantenimiento' : 'Reparación';
    const descripcion = evento.tipo_evento === 'mantenimiento' 
      ? evento.tipo_mantenimiento?.nombre || '-'
      : evento.notas || '-';
    setDeleteConfirm({
      show: true,
      id: evento.id,
      info: `${tipo}: ${descripcion} - ${evento.coche?.nombre}`
    });
  };

  const handleDeleteConfirm = async () => {
    const { error } = await supabase.from("eventos_coche").delete().eq("id", deleteConfirm.id);
    if (error) {
      alert("Error al eliminar evento: " + error.message);
    } else {
      setEventos(eventos.filter(e => e.id !== deleteConfirm.id));
    }
    setDeleteConfirm({ show: false, id: '', info: '' });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, id: '', info: '' });
  };

  const handleCancel = () => {
    setEditingEvento(null);
    setFormData({
      id_coche: "",
      tipo_evento: "mantenimiento",
      id_tipo_mantenimiento: "",
      estado: "pendiente",
      fecha_programada: "",
      km_programado: "",
      fecha_realizado: "",
      km_realizado: "",
      monto: "",
      proveedor: "",
      notas: ""
    });
    setShowForm(false);
  };

  // Función para importar datos desde Excel
  const handleImportEventos = async (data: any[]) => {
    const eventosToInsert = data.map(row => ({
      id_coche: row.id_coche,
      tipo_evento: row.tipo_evento,
      id_tipo_mantenimiento: row.tipo_evento === "mantenimiento" ? row.id_tipo_mantenimiento : null,
      estado: row.estado,
      fecha_programada: row.fecha_programada || null,
      km_programado: row.km_programado ? parseInt(row.km_programado) : null,
      fecha_realizado: row.fecha_realizado || null,
      km_realizado: row.km_realizado ? parseInt(row.km_realizado) : null,
      monto: row.monto ? parseFloat(row.monto) : null,
      proveedor: row.proveedor || null,
      notas: row.notas || null
    }));

    const { error } = await supabase
      .from("eventos_coche")
      .insert(eventosToInsert);

    if (error) {
      throw new Error(`Error al importar: ${error.message}`);
    }

    // Recargar datos
    location.reload();
  };

  // Configuración de columnas para Excel
  const eventosColumns = [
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
      name: "Tipo Evento",
      key: "tipo_evento",
      required: true,
      type: "string" as const,
      validation: (value: any) => {
        return ['mantenimiento', 'reparacion'].includes(value) 
          ? null 
          : "El tipo de evento debe ser 'mantenimiento' o 'reparacion'";
      }
    },
    {
      name: "Tipo Mantenimiento ID",
      key: "id_tipo_mantenimiento",
      required: false,
      type: "string" as const,
      validation: (value: any) => {
        if (!value) return null;
        const tipoExists = tiposMantenimiento.some(t => t.id === value);
        return tipoExists ? null : "El ID del tipo de mantenimiento no existe";
      }
    },
    {
      name: "Estado",
      key: "estado",
      required: true,
      type: "string" as const,
      validation: (value: any) => {
        return ['pendiente', 'realizado', 'omitido'].includes(value)
          ? null
          : "El estado debe ser 'pendiente', 'realizado' o 'omitido'";
      }
    },
    {
      name: "Fecha Programada",
      key: "fecha_programada",
      required: false,
      type: "date" as const
    },
    {
      name: "KM Programado",
      key: "km_programado",
      required: false,
      type: "number" as const,
      validation: (value: any) => {
        return value >= 0 ? null : "El kilometraje programado debe ser mayor o igual a 0";
      }
    },
    {
      name: "Fecha Realizado",
      key: "fecha_realizado",
      required: false,
      type: "date" as const
    },
    {
      name: "KM Realizado",
      key: "km_realizado",
      required: false,
      type: "number" as const,
      validation: (value: any) => {
        return value >= 0 ? null : "El kilometraje realizado debe ser mayor o igual a 0";
      }
    },
    {
      name: "Monto",
      key: "monto",
      required: false,
      type: "number" as const,
      validation: (value: any) => {
        return value >= 0 ? null : "El monto debe ser mayor o igual a 0";
      }
    },
    {
      name: "Proveedor",
      key: "proveedor",
      required: false,
      type: "string" as const
    },
    {
      name: "Notas",
      key: "notas",
      required: false,
      type: "string" as const
    }
  ];

  // Datos de ejemplo para la plantilla
  const eventosExampleData = [
    {
      id_coche: coches.length > 0 ? coches[0].id : "ejemplo-id-coche",
      tipo_evento: "mantenimiento",
      id_tipo_mantenimiento: tiposMantenimiento.length > 0 ? tiposMantenimiento[0].id : "ejemplo-id-tipo",
      estado: "pendiente",
      fecha_programada: "2024-02-15",
      km_programado: 60000,
      fecha_realizado: null,
      km_realizado: null,
      monto: null,
      proveedor: null,
      notas: "Mantenimiento programado"
    },
    {
      id_coche: coches.length > 0 ? coches[0].id : "ejemplo-id-coche",
      tipo_evento: "reparacion",
      id_tipo_mantenimiento: null,
      estado: "realizado",
      fecha_programada: "2024-01-10",
      km_programado: 55000,
      fecha_realizado: "2024-01-12",
      km_realizado: 55200,
      monto: 150.50,
      proveedor: "Taller Central",
      notas: "Cambio de rueda pinchada"
    }
  ];

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'realizado':
        return 'bg-green-100 text-green-800';
      case 'omitido':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTipoEventoColor = (tipo: string) => {
    return tipo === 'mantenimiento' 
      ? 'bg-blue-100 text-blue-800' 
      : 'bg-orange-100 text-orange-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-4 mb-4">
            <Link
              href="/coches"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors text-sm sm:text-base"
            >
              <ArrowLeftIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="hidden sm:inline">Volver a Gestión de Coches</span>
              <span className="sm:hidden">Volver</span>
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Eventos de Coches</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Gestiona mantenimientos y reparaciones de tus vehículos</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={() => setShowImporter(!showImporter)}
                className="bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <DocumentArrowUpIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">{showImporter ? "Ocultar Importador" : "Importar Excel"}</span>
                <span className="sm:hidden">Importar</span>
              </button>
              <button
                onClick={() => setShowForm(true)}
                className="bg-teal-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                Agregar Evento
              </button>
            </div>
          </div>
        </div>

        {/* Excel Importer */}
        {showImporter && (
          <div className="mb-8">
            <ExcelImporter
              onImport={handleImportEventos}
              columns={eventosColumns}
              title="Importar Eventos"
              description="Sube un archivo Excel con los eventos de coches. Asegúrate de que las columnas coincidan con los nombres esperados."
              exampleData={eventosExampleData}
            />
          </div>
        )}

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FunnelIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
            <h3 className="text-sm sm:text-lg font-medium text-gray-900">Filtros</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label htmlFor="filtroCoche" className="block text-sm font-medium text-gray-700 mb-1">
                Filtrar por Coche
              </label>
              <select
                id="filtroCoche"
                value={filtroCoche}
                onChange={(e) => setFiltroCoche(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
              >
                <option value="">Todos los coches</option>
                {coches.map((coche) => (
                  <option key={coche.id} value={coche.id}>
                    {coche.nombre} {coche.marca && coche.modelo ? `(${coche.marca} ${coche.modelo})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filtroEstado" className="block text-sm font-medium text-gray-700 mb-1">
                Filtrar por Estado
              </label>
              <select
                id="filtroEstado"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
              >
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="realizado">Realizado</option>
                <option value="omitido">Omitido</option>
              </select>
            </div>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold mb-4">
              {editingEvento ? "Editar Evento" : "Agregar Evento"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label htmlFor="id_coche" className="block text-sm font-medium text-gray-700 mb-1">
                    Coche *
                  </label>
                  <select
                    id="id_coche"
                    value={formData.id_coche}
                    onChange={(e) => setFormData({ ...formData, id_coche: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    required
                  >
                    <option value="">Seleccionar coche</option>
                    {coches.map((coche) => (
                      <option key={coche.id} value={coche.id}>
                        {coche.nombre} {coche.marca && coche.modelo ? `(${coche.marca} ${coche.modelo})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tipo_evento" className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Evento *
                  </label>
                  <select
                    id="tipo_evento"
                    value={formData.tipo_evento}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      tipo_evento: e.target.value as "mantenimiento" | "reparacion",
                      id_tipo_mantenimiento: "" // Reset cuando cambia el tipo
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    required
                  >
                    <option value="mantenimiento">Mantenimiento</option>
                    <option value="reparacion">Reparación</option>
                  </select>
                </div>
              </div>

              {formData.tipo_evento === "mantenimiento" && (
                <div>
                  <label htmlFor="id_tipo_mantenimiento" className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Mantenimiento *
                  </label>
                  <select
                    id="id_tipo_mantenimiento"
                    value={formData.id_tipo_mantenimiento}
                    onChange={(e) => setFormData({ ...formData, id_tipo_mantenimiento: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    required
                  >
                    <option value="">Seleccionar tipo de mantenimiento</option>
                    {tiposMantenimiento.map((tipo) => (
                      <option key={tipo.id} value={tipo.id}>
                        {tipo.nombre} {tipo.sistema && `(${tipo.sistema})`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label htmlFor="estado" className="block text-sm font-medium text-gray-700 mb-1">
                    Estado *
                  </label>
                  <select
                    id="estado"
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as "pendiente" | "realizado" | "omitido" })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    required
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="realizado">Realizado</option>
                    <option value="omitido">Omitido</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="proveedor" className="block text-sm font-medium text-gray-700 mb-1">
                    Proveedor (opcional)
                  </label>
                  <input
                    type="text"
                    id="proveedor"
                    value={formData.proveedor}
                    onChange={(e) => setFormData({ ...formData, proveedor: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    placeholder="Taller, concesionario, etc."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label htmlFor="fecha_programada" className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha Programada (opcional)
                  </label>
                  <input
                    type="date"
                    id="fecha_programada"
                    value={formData.fecha_programada}
                    onChange={(e) => setFormData({ ...formData, fecha_programada: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label htmlFor="km_programado" className="block text-sm font-medium text-gray-700 mb-1">
                    KM Programado (opcional)
                  </label>
                  <input
                    type="number"
                    id="km_programado"
                    value={formData.km_programado}
                    onChange={(e) => setFormData({ ...formData, km_programado: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    min="0"
                    placeholder="Ej: 50000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label htmlFor="fecha_realizado" className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha Realizado (opcional)
                  </label>
                  <input
                    type="date"
                    id="fecha_realizado"
                    value={formData.fecha_realizado}
                    onChange={(e) => setFormData({ ...formData, fecha_realizado: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label htmlFor="km_realizado" className="block text-sm font-medium text-gray-700 mb-1">
                    KM Realizado (opcional)
                  </label>
                  <input
                    type="number"
                    id="km_realizado"
                    value={formData.km_realizado}
                    onChange={(e) => setFormData({ ...formData, km_realizado: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    min="0"
                    placeholder="Ej: 48500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="monto" className="block text-sm font-medium text-gray-700 mb-1">
                  Monto (opcional)
                </label>
                <input
                  type="number"
                  id="monto"
                  value={formData.monto}
                  onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="notas" className="block text-sm font-medium text-gray-700 mb-1">
                  Notas (opcional)
                </label>
                <textarea
                  id="notas"
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                  rows={3}
                  placeholder="Notas adicionales sobre el evento..."
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors text-sm sm:text-base"
                >
                  {editingEvento ? "Actualizar" : "Guardar"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors text-sm sm:text-base"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Lista de Eventos</h3>
          </div>
          {isLoading ? (
            <div className="p-6 text-center text-gray-500 text-sm sm:text-base">Cargando...</div>
          ) : eventos.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <CalendarIcon className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
              <h3 className="mt-2 text-sm sm:text-base font-medium text-gray-900">No hay eventos</h3>
              <p className="mt-1 text-xs sm:text-sm text-gray-500">
                Comienza agregando el primer evento de mantenimiento o reparación.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors"
                >
                  Agregar Evento
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Coche
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tipo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mantenimiento/Reparación
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fechas
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kilometraje
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Monto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {eventos.map((evento) => (
                      <tr key={evento.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div>
                            <div className="font-medium">{evento.coche?.nombre}</div>
                            {evento.coche?.marca && evento.coche?.modelo && (
                              <div className="text-xs text-gray-500">
                                {evento.coche.marca} {evento.coche.modelo}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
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
                          <div className="space-y-1">
                            {evento.fecha_programada && (
                              <div>
                                <span className="text-xs text-gray-500">Programado:</span>
                                <div>{new Date(evento.fecha_programada).toLocaleDateString('es-ES')}</div>
                              </div>
                            )}
                            {evento.fecha_realizado && (
                              <div>
                                <span className="text-xs text-gray-500">Realizado:</span>
                                <div>{new Date(evento.fecha_realizado).toLocaleDateString('es-ES')}</div>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="space-y-1">
                            {evento.km_programado && (
                              <div>
                                <span className="text-xs text-gray-500">Programado:</span>
                                <div>{formatNumber(evento.km_programado)} km</div>
                              </div>
                            )}
                            {evento.km_realizado && (
                              <div>
                                <span className="text-xs text-gray-500">Realizado:</span>
                                <div>{formatNumber(evento.km_realizado)} km</div>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {evento.monto ? formatCurrency(evento.monto) : "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(evento.estado)}`}>
                            {evento.estado === 'pendiente' ? 'Pendiente' : 
                             evento.estado === 'realizado' ? 'Realizado' : 'Omitido'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(evento)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(evento)}
                              className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden p-4 space-y-4">
                {eventos.map((evento) => (
                  <div key={evento.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-base font-semibold text-gray-900 truncate">{evento.coche?.nombre}</h4>
                        {evento.coche?.marca && evento.coche?.modelo && (
                          <p className="text-sm text-gray-600 truncate">
                            {evento.coche.marca} {evento.coche.modelo}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1 ml-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTipoEventoColor(evento.tipo_evento)}`}>
                          {evento.tipo_evento === 'mantenimiento' ? 'Mantenimiento' : 'Reparación'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Tipo:</span>
                        <span className="ml-1 text-gray-900">
                          {evento.tipo_evento === 'mantenimiento' 
                            ? evento.tipo_mantenimiento?.nombre || '-'
                            : evento.notas || '-'
                          }
                        </span>
                      </div>
                      
                      {(evento.fecha_programada || evento.fecha_realizado) && (
                        <div>
                          <span className="text-gray-500">Fechas:</span>
                          <div className="ml-1">
                            {evento.fecha_programada && (
                              <div className="text-gray-900">
                                <span className="text-xs text-gray-500">Programado: </span>
                                {new Date(evento.fecha_programada).toLocaleDateString('es-ES')}
                              </div>
                            )}
                            {evento.fecha_realizado && (
                              <div className="text-gray-900">
                                <span className="text-xs text-gray-500">Realizado: </span>
                                {new Date(evento.fecha_realizado).toLocaleDateString('es-ES')}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {(evento.km_programado || evento.km_realizado) && (
                        <div>
                          <span className="text-gray-500">Kilometraje:</span>
                          <div className="ml-1">
                            {evento.km_programado && (
                              <div className="text-gray-900">
                                <span className="text-xs text-gray-500">Programado: </span>
                                {formatNumber(evento.km_programado)} km
                              </div>
                            )}
                            {evento.km_realizado && (
                              <div className="text-gray-900">
                                <span className="text-xs text-gray-500">Realizado: </span>
                                {formatNumber(evento.km_realizado)} km
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {evento.monto && (
                        <div>
                          <span className="text-gray-500">Monto:</span>
                          <span className="ml-1 text-gray-900 font-semibold">{formatCurrency(evento.monto)}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(evento.estado)}`}>
                        {evento.estado === 'pendiente' ? 'Pendiente' : 
                         evento.estado === 'realizado' ? 'Realizado' : 'Omitido'}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEdit(evento)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100 transition-colors"
                          title="Editar"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(evento)}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-colors"
                          title="Eliminar"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Info about events */}
        <div className="mt-8 bg-teal-50 border border-teal-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-teal-900 mb-2">¿Qué son los eventos de coches?</h3>
          <p className="text-sm text-teal-800 mb-3">
            Los eventos te permiten gestionar tanto mantenimientos programados como reparaciones:
          </p>
          <ul className="text-sm text-teal-800 space-y-1">
            <li><strong>Mantenimientos:</strong> Tareas preventivas basadas en tipos predefinidos</li>
            <li><strong>Reparaciones:</strong> Arreglos específicos cuando algo se estropea</li>
            <li><strong>Seguimiento:</strong> Control de fechas programadas vs realizadas</li>
            <li><strong>Costes:</strong> Registro de gastos asociados a cada evento</li>
          </ul>
        </div>

        {/* Diálogo de Confirmación */}
        <ConfirmDialog
          isOpen={deleteConfirm.show}
          title="Eliminar Evento"
          message={`¿Estás seguro de que quieres eliminar este evento?\n\n${deleteConfirm.info}\n\nEsta acción no se puede deshacer.`}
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
