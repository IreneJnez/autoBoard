"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, CheckIcon, PlusIcon } from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche } from "@/lib/types";

export default function AgregarRepostajePage() {
  const router = useRouter();
  const [coches, setCoches] = useState<Coche[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    id_coche: "",
    fecha: new Date().toISOString().split('T')[0],
    km_actual: "",
    litros: "",
    precio_litro: "",
    costo_sin_descuento: "",
    descuento: "0",
    costo_real: "",
    pagado_por_mi: "",
    pagado_por_otros: "0",
    gasolinera: "",
    nota: ""
  });

  useEffect(() => {
    const fetchCoches = async () => {
      setIsLoading(true);
      const { data: cochesData, error } = await supabase
        .from("coches")
        .select("*")
        .order("nombre");

      if (error) {
        console.error("Error al cargar coches:", error);
        alert("Error al cargar los vehículos: " + error.message);
      } else {
        setCoches(cochesData || []);
        // Si solo hay un coche, seleccionarlo automáticamente
        if (cochesData && cochesData.length === 1) {
          setFormData(prev => ({ ...prev, id_coche: cochesData[0].id }));
        }
      }
      setIsLoading(false);
    };

    fetchCoches();
  }, []);

  const resetForm = () => {
    setFormData({
      id_coche: coches.length === 1 ? coches[0].id : "",
      fecha: new Date().toISOString().split('T')[0],
      km_actual: "",
      litros: "",
      precio_litro: "",
      costo_sin_descuento: "",
      descuento: "0",
      costo_real: "",
      pagado_por_mi: "",
      pagado_por_otros: "0",
      gasolinera: "",
      nota: ""
    });
  };

  const handleSubmit = async (e: React.FormEvent, continuar: boolean = false) => {
    e.preventDefault();
    setIsSaving(true);

    const nuevoRepostaje = {
      id_coche: formData.id_coche,
      fecha: formData.fecha,
      km_actual: parseFloat(formData.km_actual),
      litros: formData.litros ? parseFloat(formData.litros) : null,
      precio_litro: formData.precio_litro ? parseFloat(formData.precio_litro) : null,
      costo_sin_descuento: parseFloat(formData.costo_sin_descuento),
      descuento: parseFloat(formData.descuento),
      costo_real: parseFloat(formData.costo_real),
      pagado_por_mi: parseFloat(formData.pagado_por_mi),
      pagado_por_otros: parseFloat(formData.pagado_por_otros),
      gasolinera: formData.gasolinera || null,
      nota: formData.nota || null
    };

    const { error: repostajeError } = await supabase
      .from("repostajes")
      .insert(nuevoRepostaje);

    if (repostajeError) {
      setIsSaving(false);
      alert("Error al guardar repostaje: " + repostajeError.message);
      return;
    }

    // Insertar también en kilometraje automáticamente
    const nuevoKilometraje = {
      id_coche: formData.id_coche,
      fecha: formData.fecha,
      km: parseFloat(formData.km_actual),
      nota: `Repostaje ${formData.gasolinera ? `en ${formData.gasolinera}` : ''} ${formData.litros ? `(${formData.litros}L)` : ''}`.trim()
    };

    const { error: kmError } = await supabase
      .from("coche_kilometrajes")
      .insert(nuevoKilometraje);

    setIsSaving(false);

    if (kmError) {
      console.error("Error al registrar kilometraje:", kmError);
      // No mostramos error al usuario, el repostaje sí se guardó
    }

    if (continuar) {
      // Limpiar formulario y mantener en la misma página
      resetForm();
      // Mostrar mensaje de éxito temporal
      const mensaje = document.createElement('div');
      mensaje.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in';
      mensaje.textContent = '✓ Repostaje y kilometraje guardados correctamente';
      document.body.appendChild(mensaje);
      setTimeout(() => {
        mensaje.remove();
      }, 3000);
    } else {
      // Volver a la lista
      router.push('/repostajes');
    }
  };

  // Auto-calcular precio por litro cuando cambian litros o costo_real
  useEffect(() => {
    if (formData.litros && formData.costo_real) {
      const litros = parseFloat(formData.litros);
      const costoReal = parseFloat(formData.costo_real);
      if (litros > 0 && costoReal > 0) {
        const precioLitro = costoReal / litros;
        setFormData(prev => ({ ...prev, precio_litro: precioLitro.toFixed(3) }));
      }
    } else {
      // Limpiar precio_litro si no hay litros
      setFormData(prev => ({ ...prev, precio_litro: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.litros, formData.costo_real]);

  // Auto-calcular costo_real cuando cambian costo_sin_descuento o descuento
  useEffect(() => {
    if (formData.costo_sin_descuento) {
      const costoSinDesc = parseFloat(formData.costo_sin_descuento);
      const descuento = parseFloat(formData.descuento) || 0;
      const costoReal = costoSinDesc - descuento;
      setFormData(prev => ({ ...prev, costo_real: costoReal.toFixed(2) }));
    }
  }, [formData.costo_sin_descuento, formData.descuento]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-4xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Agregar Repostaje</h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Registra un nuevo repostaje de combustible</p>
          </div>
          <Link
            href="/repostajes"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2 w-fit"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Volver a lista</span>
            <span className="sm:hidden">Volver</span>
          </Link>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow border border-gray-100">
          <form onSubmit={(e) => handleSubmit(e, false)} className="p-4 sm:p-6 space-y-4">
            {/* Info automática */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4 mb-4">
              <p className="text-xs sm:text-sm text-blue-800">
                <strong>ℹ️ Nota:</strong> Al guardar el repostaje, se registrará automáticamente el kilometraje en la sección de Kilometraje.
              </p>
            </div>

            {/* Coche y Fecha */}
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

            {/* Km y Gasolinera */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label htmlFor="km_actual" className="block text-sm font-medium text-gray-700 mb-2">
                  Kilometraje Actual *
                </label>
                <input
                  type="number"
                  id="km_actual"
                  value={formData.km_actual}
                  onChange={(e) => setFormData({ ...formData, km_actual: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                  step="1"
                  min="0"
                  placeholder="150000"
                  required
                />
              </div>

              <div>
                <label htmlFor="gasolinera" className="block text-sm font-medium text-gray-700 mb-2">
                  Gasolinera
                </label>
                <input
                  type="text"
                  id="gasolinera"
                  value={formData.gasolinera}
                  onChange={(e) => setFormData({ ...formData, gasolinera: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                  placeholder="Ej: Repsol, Cepsa..."
                />
              </div>
            </div>

            {/* Litros y Precio */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label htmlFor="litros" className="block text-sm font-medium text-gray-700 mb-2">
                  Litros (opcional)
                </label>
                <input
                  type="number"
                  id="litros"
                  value={formData.litros}
                  onChange={(e) => setFormData({ ...formData, litros: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                  step="0.01"
                  min="0"
                  placeholder="40.50 (dejar vacío si no aplica)"
                />
                <p className="text-xs text-gray-500 mt-1">Si lo dejas vacío, no se calculará consumo</p>
              </div>

              <div>
                <label htmlFor="precio_litro" className="block text-sm font-medium text-gray-700 mb-2">
                  Precio por Litro (€/L)
                </label>
                <input
                  type="number"
                  id="precio_litro"
                  value={formData.precio_litro}
                  onChange={(e) => setFormData({ ...formData, precio_litro: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-gray-50 text-sm sm:text-base"
                  step="0.001"
                  min="0"
                  placeholder="Se calcula automáticamente"
                  readOnly
                  title="Se calcula automáticamente: Costo Real / Litros"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.litros ? 'Se calcula automáticamente' : 'Requiere litros'}
                </p>
              </div>
            </div>

            {/* Costos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <label htmlFor="costo_sin_descuento" className="block text-sm font-medium text-gray-700 mb-2">
                  Costo sin Descuento (€) *
                </label>
                <input
                  type="number"
                  id="costo_sin_descuento"
                  value={formData.costo_sin_descuento}
                  onChange={(e) => setFormData({ ...formData, costo_sin_descuento: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                  step="0.01"
                  min="0"
                  placeholder="65.00"
                  required
                />
              </div>

              <div>
                <label htmlFor="descuento" className="block text-sm font-medium text-gray-700 mb-2">
                  Descuento (€)
                </label>
                <input
                  type="number"
                  id="descuento"
                  value={formData.descuento}
                  onChange={(e) => setFormData({ ...formData, descuento: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="costo_real" className="block text-sm font-medium text-gray-700 mb-2">
                  Costo Real (€) *
                </label>
                <input
                  type="number"
                  id="costo_real"
                  value={formData.costo_real}
                  onChange={(e) => setFormData({ ...formData, costo_real: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-gray-50 text-sm sm:text-base"
                  step="0.01"
                  min="0"
                  placeholder="65.00"
                  required
                  readOnly
                  title="Se calcula automáticamente: Costo sin Descuento - Descuento"
                />
                <p className="text-xs text-gray-500 mt-1">Se calcula automáticamente</p>
              </div>
            </div>

            {/* Pagos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label htmlFor="pagado_por_mi" className="block text-sm font-medium text-gray-700 mb-2">
                  Pagado por Mí (€) *
                </label>
                <input
                  type="number"
                  id="pagado_por_mi"
                  value={formData.pagado_por_mi}
                  onChange={(e) => setFormData({ ...formData, pagado_por_mi: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                  step="0.01"
                  min="0"
                  placeholder="65.00"
                  required
                />
              </div>

              <div>
                <label htmlFor="pagado_por_otros" className="block text-sm font-medium text-gray-700 mb-2">
                  Pagado por Otros (€)
                </label>
                <input
                  type="number"
                  id="pagado_por_otros"
                  value={formData.pagado_por_otros}
                  onChange={(e) => setFormData({ ...formData, pagado_por_otros: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Nota */}
            <div>
              <label htmlFor="nota" className="block text-sm font-medium text-gray-700 mb-2">
                Nota
              </label>
              <textarea
                id="nota"
                value={formData.nota}
                onChange={(e) => setFormData({ ...formData, nota: e.target.value })}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base"
                rows={3}
                placeholder="Observaciones adicionales..."
              />
            </div>

            {/* Botones */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200">
              <Link
                href="/repostajes"
                className="px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-center text-sm sm:text-base"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={isSaving}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                <CheckIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                {isSaving ? 'Guardando...' : 'Guardar'}
              </button>
              <button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                disabled={isSaving}
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">{isSaving ? 'Guardando...' : 'Guardar y Agregar Otro'}</span>
                <span className="sm:hidden">{isSaving ? 'Guardando...' : 'Guardar + Otro'}</span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}

