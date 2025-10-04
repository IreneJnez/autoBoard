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
  CogIcon,
  DocumentArrowUpIcon,
  WrenchScrewdriverIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { TipoMantenimientoCoche } from "@/lib/types";
import ExcelImporter from "@/components/ExcelImporter";
import MaintenanceLoader from "@/components/MaintenanceLoader";

export default function TiposMantenimientoPage() {
  const router = useRouter();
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
  const [showMaintenanceLoader, setShowMaintenanceLoader] = useState(false);
  const [editingTipo, setEditingTipo] = useState<TipoMantenimientoCoche | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: string; nombre: string }>({ show: false, id: '', nombre: '' });
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    intervalo_km: "",
    intervalo_meses: "",
    sistema: "",
    orientativo: false
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const { data } = await supabase
        .from("tipos_mantenimiento_coche")
        .select("*")
        .order("nombre", { ascending: true });
  
      setTiposMantenimiento(data || []);
      setIsLoading(false);
    };
  
    fetchData();
  }, []);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    const nuevoTipo = {
      nombre: formData.nombre,
      descripcion: formData.descripcion || null,
      intervalo_km: formData.intervalo_km ? parseInt(formData.intervalo_km) : null,
      intervalo_meses: formData.intervalo_meses ? parseInt(formData.intervalo_meses) : null,
      sistema: formData.sistema || null,
      orientativo: formData.orientativo
    };
  
    let error;
    if (editingTipo) {
      const { error: updateError } = await supabase
        .from("tipos_mantenimiento_coche")
        .update(nuevoTipo)
        .eq("id", editingTipo.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("tipos_mantenimiento_coche")
        .insert(nuevoTipo);
      error = insertError;
    }
  
    if (error) {
      alert("Error al guardar tipo de mantenimiento");
    } else {
      location.reload(); // simple reload para actualizar
    }
  };

  const handleMaintenanceAdded = () => {
    location.reload(); // Recargar para mostrar los nuevos mantenimientos
  };

  const handleEdit = (tipo: TipoMantenimientoCoche) => {
    setEditingTipo(tipo);
    setFormData({
      nombre: tipo.nombre,
      descripcion: tipo.descripcion || "",
      intervalo_km: tipo.intervalo_km?.toString() || "",
      intervalo_meses: tipo.intervalo_meses?.toString() || "",
      sistema: tipo.sistema || "",
      orientativo: tipo.orientativo
    });
    setShowForm(true);
  };

  const handleDeleteClick = (tipo: TipoMantenimientoCoche) => {
    setDeleteConfirm({
      show: true,
      id: tipo.id,
      nombre: tipo.nombre
    });
  };

  const handleDeleteConfirm = async () => {
    const { error } = await supabase.from("tipos_mantenimiento_coche").delete().eq("id", deleteConfirm.id);
    if (error) {
      alert("Error al eliminar tipo de mantenimiento: " + error.message);
    } else {
      setTiposMantenimiento(tiposMantenimiento.filter(t => t.id !== deleteConfirm.id));
    }
    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleCancel = () => {
    setEditingTipo(null);
    setFormData({
      nombre: "",
      descripcion: "",
      intervalo_km: "",
      intervalo_meses: "",
      sistema: "",
      orientativo: false
    });
    setShowForm(false);
  };

  // Función para importar datos desde Excel
  const handleImportTiposMantenimiento = async (data: any[]) => {
    const tiposToInsert = data.map(row => ({
      nombre: row.nombre,
      descripcion: row.descripcion || null,
      intervalo_km: row.intervalo_km ? parseInt(row.intervalo_km) : null,
      intervalo_meses: row.intervalo_meses ? parseInt(row.intervalo_meses) : null,
      sistema: row.sistema || null,
      orientativo: row.orientativo || false
    }));

    const { error } = await supabase
      .from("tipos_mantenimiento_coche")
      .insert(tiposToInsert);

    if (error) {
      throw new Error(`Error al importar: ${error.message}`);
    }

    // Recargar datos
    location.reload();
  };

  // Configuración de columnas para Excel
  const tiposMantenimientoColumns = [
    {
      name: "Nombre",
      key: "nombre",
      required: true,
      type: "string" as const
    },
    {
      name: "Descripción",
      key: "descripcion",
      required: false,
      type: "string" as const
    },
    {
      name: "Intervalo KM",
      key: "intervalo_km",
      required: false,
      type: "number" as const,
      validation: (value: any) => {
        return value >= 0 ? null : "El intervalo en km debe ser mayor o igual a 0";
      }
    },
    {
      name: "Intervalo Meses",
      key: "intervalo_meses",
      required: false,
      type: "number" as const,
      validation: (value: any) => {
        return value >= 0 ? null : "El intervalo en meses debe ser mayor o igual a 0";
      }
    },
    {
      name: "Sistema",
      key: "sistema",
      required: false,
      type: "string" as const
    },
    {
      name: "Orientativo",
      key: "orientativo",
      required: false,
      type: "boolean" as const
    }
  ];

  // Datos de ejemplo para la plantilla
  const tiposMantenimientoExampleData = [
    {
      nombre: "Cambio de aceite",
      descripcion: "Cambio de aceite y filtro del motor",
      intervalo_km: 10000,
      intervalo_meses: 12,
      sistema: "Motor",
      orientativo: false
    },
    {
      nombre: "Cambio de frenos",
      descripcion: "Revisión y cambio de pastillas de freno",
      intervalo_km: 50000,
      intervalo_meses: 24,
      sistema: "Frenos",
      orientativo: true
    }
  ];

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num);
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
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Tipos de Mantenimiento</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Gestiona los tipos de mantenimiento para tus vehículos</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={() => setShowMaintenanceLoader(true)}
                className="bg-purple-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <WrenchScrewdriverIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">Cargar Recomendados</span>
                <span className="sm:hidden">Cargar</span>
              </button>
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
                Agregar Tipo
              </button>
            </div>
          </div>
        </div>

        {/* Excel Importer */}
        {showImporter && (
          <div className="mb-8">
            <ExcelImporter
              onImport={handleImportTiposMantenimiento}
              columns={tiposMantenimientoColumns}
              title="Importar Tipos de Mantenimiento"
              description="Sube un archivo Excel con los tipos de mantenimiento. Asegúrate de que las columnas coincidan con los nombres esperados."
              exampleData={tiposMantenimientoExampleData}
            />
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold mb-4">
              {editingTipo ? "Editar Tipo de Mantenimiento" : "Agregar Tipo de Mantenimiento"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    placeholder="Ej: Cambio de aceite"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="sistema" className="block text-sm font-medium text-gray-700 mb-1">
                    Sistema (opcional)
                  </label>
                  <input
                    type="text"
                    id="sistema"
                    value={formData.sistema}
                    onChange={(e) => setFormData({ ...formData, sistema: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    placeholder="Ej: Motor, Frenos, etc."
                  />
                </div>
              </div>

              <div>
                <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción (opcional)
                </label>
                <textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                  rows={3}
                  placeholder="Descripción detallada del mantenimiento..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label htmlFor="intervalo_km" className="block text-sm font-medium text-gray-700 mb-1">
                    Intervalo en km (opcional)
                  </label>
                  <input
                    type="number"
                    id="intervalo_km"
                    value={formData.intervalo_km}
                    onChange={(e) => setFormData({ ...formData, intervalo_km: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    min="0"
                    placeholder="Ej: 10000"
                  />
                </div>

                <div>
                  <label htmlFor="intervalo_meses" className="block text-sm font-medium text-gray-700 mb-1">
                    Intervalo en meses (opcional)
                  </label>
                  <input
                    type="number"
                    id="intervalo_meses"
                    value={formData.intervalo_meses}
                    onChange={(e) => setFormData({ ...formData, intervalo_meses: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm sm:text-base"
                    min="0"
                    placeholder="Ej: 12"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="orientativo"
                  checked={formData.orientativo}
                  onChange={(e) => setFormData({ ...formData, orientativo: e.target.checked })}
                  className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                />
                <label htmlFor="orientativo" className="ml-2 block text-xs sm:text-sm text-gray-900">
                  Es orientativo (no obligatorio)
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors text-sm sm:text-base"
                >
                  {editingTipo ? "Actualizar" : "Guardar"}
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
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Lista de Tipos de Mantenimiento</h3>
          </div>
          {isLoading ? (
            <div className="p-6 text-center text-gray-500 text-sm sm:text-base">Cargando...</div>
          ) : tiposMantenimiento.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <CogIcon className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
              <h3 className="mt-2 text-sm sm:text-base font-medium text-gray-900">No hay tipos de mantenimiento</h3>
              <p className="mt-1 text-xs sm:text-sm text-gray-500">
                Comienza agregando el primer tipo de mantenimiento.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors"
                >
                  Agregar Tipo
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
                        Nombre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Descripción
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sistema
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Intervalo KM
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Intervalo Meses
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Orientativo
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {tiposMantenimiento.map((tipo) => (
                      <tr key={tipo.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {tipo.nombre}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {tipo.descripcion || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {tipo.sistema || "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {tipo.intervalo_km ? `${formatNumber(tipo.intervalo_km)} km` : "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {tipo.intervalo_meses ? `${tipo.intervalo_meses} meses` : "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            tipo.orientativo 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {tipo.orientativo ? 'Sí' : 'No'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(tipo)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(tipo)}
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
                {tiposMantenimiento.map((tipo) => (
                  <div key={tipo.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-base font-semibold text-gray-900 truncate">{tipo.nombre}</h4>
                        {tipo.sistema && (
                          <p className="text-sm text-gray-600 truncate">{tipo.sistema}</p>
                        )}
                      </div>
                      <div className="flex gap-1 ml-2">
                        <button
                          onClick={() => handleEdit(tipo)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100 transition-colors"
                          title="Editar"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(tipo)}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-colors"
                          title="Eliminar"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    {tipo.descripcion && (
                      <p className="text-sm text-gray-700 mb-3 line-clamp-2">{tipo.descripcion}</p>
                    )}
                    
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500">Intervalo KM:</span>
                        <span className="ml-1 text-gray-900">{tipo.intervalo_km ? `${formatNumber(tipo.intervalo_km)} km` : "-"}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Intervalo Meses:</span>
                        <span className="ml-1 text-gray-900">{tipo.intervalo_meses ? `${tipo.intervalo_meses} meses` : "-"}</span>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        tipo.orientativo 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {tipo.orientativo ? 'Orientativo' : 'Obligatorio'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Info about maintenance types */}
        <div className="mt-8 bg-teal-50 border border-teal-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-teal-900 mb-2">¿Qué son los tipos de mantenimiento?</h3>
          <p className="text-sm text-teal-800 mb-3">
            Los tipos de mantenimiento te permiten definir las tareas de mantenimiento que necesitan tus vehículos:
          </p>
          <ul className="text-sm text-teal-800 space-y-1">
            <li><strong>Mantenimiento preventivo:</strong> Cambio de aceite, filtros, etc.</li>
            <li><strong>Revisiones periódicas:</strong> ITV, inspecciones técnicas</li>
            <li><strong>Reparaciones:</strong> Arreglos específicos del vehículo</li>
            <li><strong>Planificación:</strong> Programar mantenimientos futuros</li>
          </ul>
        </div>
      </div>

      {/* Diálogo de Confirmación */}
      <ConfirmDialog
        isOpen={deleteConfirm.show}
        title="Eliminar Tipo de Mantenimiento"
        message={`¿Estás seguro de que quieres eliminar el tipo de mantenimiento "${deleteConfirm.nombre}"?\n\nSe eliminarán también todos los eventos de mantenimiento asociados. Esta acción no se puede deshacer.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        type="danger"
      />

      {/* Maintenance Loader Modal */}
      {showMaintenanceLoader && (
        <MaintenanceLoader
          onClose={() => setShowMaintenanceLoader(false)}
          onMaintenanceAdded={handleMaintenanceAdded}
        />
      )}
    </div>
  );
}
