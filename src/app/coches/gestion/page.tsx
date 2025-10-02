"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  TruckIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche } from "@/lib/types";

export default function GestionCochesPage() {
  const [coches, setCoches] = useState<Coche[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCoche, setEditingCoche] = useState<Coche | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: string; nombre: string }>({ show: false, id: '', nombre: '' });
  const [formData, setFormData] = useState({
    nombre: "",
    marca: "",
    modelo: "",
    anio: "",
    matricula: "",
    km_inicial: "0",
    km_actual: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const { data } = await supabase
        .from("coches")
        .select("*")
        .order("nombre", { ascending: true });
  
      setCoches(data || []);
      setIsLoading(false);
    };
  
    fetchData();
  }, []);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    const nuevoCoche = {
      nombre: formData.nombre,
      marca: formData.marca || null,
      modelo: formData.modelo || null,
      anio: formData.anio ? parseInt(formData.anio) : null,
      matricula: formData.matricula || null,
      km_inicial: parseInt(formData.km_inicial),
      km_actual: formData.km_actual ? parseInt(formData.km_actual) : null
    };
  
    let error;
    if (editingCoche) {
      const { error: updateError } = await supabase
        .from("coches")
        .update(nuevoCoche)
        .eq("id", editingCoche.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("coches")
        .insert(nuevoCoche);
      error = insertError;
    }
  
    if (error) {
      alert("Error al guardar coche: " + error.message);
    } else {
      // Recargar datos en lugar de hacer reload completo
      const { data } = await supabase
        .from("coches")
        .select("*")
        .order("nombre", { ascending: true });
      setCoches(data || []);
      handleCancel();
    }
  };

  const handleEdit = (coche: Coche) => {
    setEditingCoche(coche);
    setFormData({
      nombre: coche.nombre,
      marca: coche.marca || "",
      modelo: coche.modelo || "",
      anio: coche.anio?.toString() || "",
      matricula: coche.matricula || "",
      km_inicial: coche.km_inicial.toString(),
      km_actual: coche.km_actual?.toString() || ""
    });
    setShowForm(true);
  };

  const handleDeleteClick = (coche: Coche) => {
    const info = `${coche.nombre} ${coche.marca && coche.modelo ? `(${coche.marca} ${coche.modelo})` : ''}`;
    setDeleteConfirm({
      show: true,
      id: coche.id,
      nombre: info
    });
  };

  const handleDeleteConfirm = async () => {
    const { error } = await supabase.from("coches").delete().eq("id", deleteConfirm.id);
    if (error) {
      alert("Error al eliminar vehículo: " + error.message);
    } else {
      setCoches(coches.filter(c => c.id !== deleteConfirm.id));
    }
    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleCancel = () => {
    setEditingCoche(null);
    setFormData({
      nombre: "",
      marca: "",
      modelo: "",
      anio: "",
      matricula: "",
      km_inicial: "0",
      km_actual: ""
    });
    setShowForm(false);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestión de Vehículos</h1>
              <p className="text-gray-600 mt-2">Añade, edita y gestiona tus vehículos</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <PlusIcon className="h-5 w-5" />
              Agregar Vehículo
            </button>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingCoche ? "Editar Vehículo" : "Agregar Vehículo"}
                  </h2>
                  <button
                    onClick={handleCancel}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre del Vehículo *
                    </label>
                    <input
                      type="text"
                      id="nombre"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Ej: Mi Coche Principal"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="matricula" className="block text-sm font-medium text-gray-700 mb-2">
                      Matrícula (opcional)
                    </label>
                    <input
                      type="text"
                      id="matricula"
                      value={formData.matricula}
                      onChange={(e) => setFormData({ ...formData, matricula: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Ej: 1234ABC"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="marca" className="block text-sm font-medium text-gray-700 mb-2">
                      Marca (opcional)
                    </label>
                    <input
                      type="text"
                      id="marca"
                      value={formData.marca}
                      onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Ej: Toyota"
                    />
                  </div>

                  <div>
                    <label htmlFor="modelo" className="block text-sm font-medium text-gray-700 mb-2">
                      Modelo (opcional)
                    </label>
                    <input
                      type="text"
                      id="modelo"
                      value={formData.modelo}
                      onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Ej: Corolla"
                    />
                  </div>

                  <div>
                    <label htmlFor="anio" className="block text-sm font-medium text-gray-700 mb-2">
                      Año (opcional)
                    </label>
                    <input
                      type="number"
                      id="anio"
                      value={formData.anio}
                      onChange={(e) => setFormData({ ...formData, anio: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      min="1900"
                      max="2030"
                      placeholder="Ej: 2020"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="km_inicial" className="block text-sm font-medium text-gray-700 mb-2">
                      Kilometraje Inicial *
                    </label>
                    <input
                      type="number"
                      id="km_inicial"
                      value={formData.km_inicial}
                      onChange={(e) => setFormData({ ...formData, km_inicial: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      min="0"
                      required
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label htmlFor="km_actual" className="block text-sm font-medium text-gray-700 mb-2">
                      Kilometraje Actual (opcional)
                    </label>
                    <input
                      type="number"
                      id="km_actual"
                      value={formData.km_actual}
                      onChange={(e) => setFormData({ ...formData, km_actual: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      min="0"
                      placeholder="Dejar vacío si no se conoce"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium"
                  >
                    {editingCoche ? "Actualizar Vehículo" : "Guardar Vehículo"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* List */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Lista de Vehículos</h3>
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
                Comienza agregando tu primer vehículo para empezar a gestionar tu flota.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center gap-2 mx-auto"
              >
                <PlusIcon className="h-5 w-5" />
                Agregar Vehículo
              </button>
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
                      KM Inicial
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      KM Actual
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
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
                        {formatNumber(coche.km_inicial)} km
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {coche.km_actual ? `${formatNumber(coche.km_actual)} km` : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(coche)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title="Editar"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(coche)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title="Eliminar"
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

        {/* Info Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">¿Por qué registrar tus vehículos?</h3>
          <p className="text-blue-800 mb-4">
            Registrar tus vehículos te permite mantener un control completo sobre tu flota:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Seguimiento de kilometraje:</strong> Controlar el uso de cada vehículo</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Mantenimiento preventivo:</strong> Programar revisiones según los km</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Control de costes:</strong> Gestionar gastos de mantenimiento y reparación</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Historial completo:</strong> Mantener un registro de todos los eventos</span>
            </div>
          </div>
        </div>

        {/* Diálogo de Confirmación */}
        <ConfirmDialog
          isOpen={deleteConfirm.show}
          title="Eliminar Vehículo"
          message={`¿Estás seguro de que quieres eliminar ${deleteConfirm.nombre}?\n\nSe eliminarán también todos los registros de kilometraje, repostajes y eventos asociados a este vehículo. Esta acción no se puede deshacer.`}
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
