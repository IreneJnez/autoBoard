"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  WrenchIcon,
  DocumentArrowUpIcon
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
      
      // Si solo hay un coche, seleccionarlo automáticamente
      if (cochesData && cochesData.length === 1 && !formData.id_coche) {
        setFormData(prev => ({ ...prev, id_coche: cochesData[0].id }));
      }
      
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
      alert("Error al guardar kilometraje");
    } else {
      location.reload(); // simple reload para actualizar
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

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar este registro de kilometraje?")) {
      const { error } = await supabase.from("coche_kilometrajes").delete().eq("id", id);
      if (error) {
        alert("Error al eliminar kilometraje");
      } else {
        location.reload();
      }
    }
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
    location.reload();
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

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href="/coches"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              Volver a Gestión de Coches
            </Link>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Kilometraje de Coches</h1>
              <p className="text-gray-600 mt-2">Gestiona el kilometraje de tus vehículos</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowImporter(!showImporter)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <DocumentArrowUpIcon className="h-5 w-5" />
                {showImporter ? "Ocultar Importador" : "Importar Excel"}
              </button>
              <button
                onClick={() => setShowForm(true)}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-2"
              >
                <PlusIcon className="h-5 w-5" />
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

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingKilometraje ? "Editar Kilometraje" : "Agregar Kilometraje"}
            </h2>
            
            {/* Último km registrado */}
            {ultimoKm && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex items-center gap-2 text-blue-800">
                  <WrenchIcon className="h-5 w-5" />
                  <span className="font-medium">Último km registrado: {formatNumber(ultimoKm)} km</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="id_coche" className="block text-sm font-medium text-gray-700 mb-1">
                    Coche *
                  </label>
                  <select
                    id="id_coche"
                    value={formData.id_coche}
                    onChange={(e) => setFormData({ ...formData, id_coche: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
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
                  <label htmlFor="fecha" className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    id="fecha"
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="km" className="block text-sm font-medium text-gray-700 mb-1">
                    Kilometraje *
                  </label>
                  <input
                    type="number"
                    id="km"
                    value={formData.km}
                    onChange={(e) => setFormData({ ...formData, km: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                    min="0"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="nota" className="block text-sm font-medium text-gray-700 mb-1">
                    Nota (opcional)
                  </label>
                  <input
                    type="text"
                    id="nota"
                    value={formData.nota}
                    onChange={(e) => setFormData({ ...formData, nota: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Nota sobre el kilometraje..."
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors"
                >
                  {editingKilometraje ? "Actualizar" : "Guardar"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Lista de Kilometrajes</h3>
          </div>
          {isLoading ? (
            <div className="p-6 text-center text-gray-500">Cargando...</div>
          ) : kilometrajes.length === 0 ? (
            <div className="p-12 text-center">
              <WrenchIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay registros de kilometraje</h3>
              <p className="mt-1 text-sm text-gray-500">
                Comienza agregando el primer registro de kilometraje.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors"
                >
                  Agregar Kilometraje
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Coche
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kilometraje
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
                  {kilometrajes.map((kilometraje) => (
                    <tr key={kilometraje.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div>
                          <div className="font-medium">{kilometraje.coche?.nombre}</div>
                          {kilometraje.coche?.marca && kilometraje.coche?.modelo && (
                            <div className="text-xs text-gray-500">
                              {kilometraje.coche.marca} {kilometraje.coche.modelo}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(kilometraje.fecha).toLocaleDateString('es-ES')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatNumber(kilometraje.km)} km
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {kilometraje.nota || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(kilometraje)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(kilometraje.id)}
                            className="text-red-600 hover:text-red-900"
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
          )}
        </div>

        {/* Info about mileage */}
        <div className="mt-8 bg-teal-50 border border-teal-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-teal-900 mb-2">¿Por qué registrar el kilometraje?</h3>
          <p className="text-sm text-teal-800 mb-3">
            Registrar el kilometraje de tus vehículos te ayuda a:
          </p>
          <ul className="text-sm text-teal-800 space-y-1">
            <li><strong>Mantenimiento preventivo:</strong> Programar revisiones según los km</li>
            <li><strong>Control de gastos:</strong> Calcular el coste por km</li>
            <li><strong>Valoración del vehículo:</strong> Mantener un historial completo</li>
            <li><strong>Planificación:</strong> Anticipar gastos de mantenimiento</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
