"use client";

import { useState, useEffect } from "react";
import { 
  WrenchScrewdriverIcon,
  InformationCircleIcon,
  PlusIcon,
  CheckCircleIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Coche } from "@/lib/types";

interface MaintenanceLoaderProps {
  onClose: () => void;
  onMaintenanceAdded: () => void;
}

export default function MaintenanceLoader({ onClose, onMaintenanceAdded }: MaintenanceLoaderProps) {
  const [coches, setCoches] = useState<Coche[]>([]);
  const [selectedCoche, setSelectedCoche] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [maintenanceTypes, setMaintenanceTypes] = useState<any[]>([]);
  const [selectedMaintenances, setSelectedMaintenances] = useState<string[]>([]);

  // Cargar coches al abrir el modal
  useEffect(() => {
    const loadCoches = async () => {
      const { data } = await supabase
        .from("coches")
        .select("*")
        .order("nombre");
      setCoches(data || []);
    };
    loadCoches();
  }, []);

  // Base de datos de mantenimientos recomendados por marca
  const getRecommendedMaintenance = (marca: string) => {
    const maintenanceDatabase: { [key: string]: any[] } = {
      'citroen': [
        { nombre: 'Cambio de aceite y filtro', descripcion: 'Aceite de motor y filtro de aceite', intervalo_km: 15000, intervalo_meses: 12, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de aire', descripcion: 'Filtro de aire del motor', intervalo_km: 30000, intervalo_meses: 24, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de combustible', descripcion: 'Filtro de combustible', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Combustible' },
        { nombre: 'Cambio de correa de distribución', descripcion: 'Correa de distribución y tensor', intervalo_km: 120000, intervalo_meses: 96, sistema: 'Motor' },
        { nombre: 'Cambio de líquido refrigerante', descripcion: 'Líquido refrigerante del motor', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Refrigeración' },
        { nombre: 'Cambio de pastillas de freno', descripcion: 'Pastillas de freno delanteras', intervalo_km: 40000, intervalo_meses: 36, sistema: 'Frenos' },
        { nombre: 'Cambio de discos de freno', descripcion: 'Discos de freno delanteros', intervalo_km: 80000, intervalo_meses: 72, sistema: 'Frenos' },
        { nombre: 'Cambio de neumáticos', descripcion: 'Neumáticos completos', intervalo_km: 50000, intervalo_meses: 48, sistema: 'Neumáticos' },
        { nombre: 'Revisión de frenos', descripcion: 'Revisión completa del sistema de frenos', intervalo_km: 20000, intervalo_meses: 18, sistema: 'Frenos' },
        { nombre: 'Cambio de bujías', descripcion: 'Bujías de encendido', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Encendido' }
      ],
      'peugeot': [
        { nombre: 'Cambio de aceite y filtro', descripcion: 'Aceite de motor y filtro de aceite', intervalo_km: 15000, intervalo_meses: 12, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de aire', descripcion: 'Filtro de aire del motor', intervalo_km: 30000, intervalo_meses: 24, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de habitáculo', descripcion: 'Filtro de aire del habitáculo', intervalo_km: 20000, intervalo_meses: 18, sistema: 'Climatización' },
        { nombre: 'Cambio de correa de distribución', descripcion: 'Correa de distribución y tensor', intervalo_km: 120000, intervalo_meses: 96, sistema: 'Motor' },
        { nombre: 'Cambio de líquido refrigerante', descripcion: 'Líquido refrigerante del motor', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Refrigeración' },
        { nombre: 'Cambio de pastillas de freno', descripcion: 'Pastillas de freno delanteras', intervalo_km: 40000, intervalo_meses: 36, sistema: 'Frenos' },
        { nombre: 'Cambio de discos de freno', descripcion: 'Discos de freno delanteros', intervalo_km: 80000, intervalo_meses: 72, sistema: 'Frenos' },
        { nombre: 'Cambio de neumáticos', descripcion: 'Neumáticos completos', intervalo_km: 50000, intervalo_meses: 48, sistema: 'Neumáticos' },
        { nombre: 'Revisión de frenos', descripcion: 'Revisión completa del sistema de frenos', intervalo_km: 20000, intervalo_meses: 18, sistema: 'Frenos' },
        { nombre: 'Cambio de bujías', descripcion: 'Bujías de encendido', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Encendido' }
      ],
      'volkswagen': [
        { nombre: 'Cambio de aceite y filtro', descripcion: 'Aceite de motor y filtro de aceite', intervalo_km: 15000, intervalo_meses: 12, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de aire', descripcion: 'Filtro de aire del motor', intervalo_km: 30000, intervalo_meses: 24, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de habitáculo', descripcion: 'Filtro de aire del habitáculo', intervalo_km: 20000, intervalo_meses: 18, sistema: 'Climatización' },
        { nombre: 'Cambio de correa de distribución', descripcion: 'Correa de distribución y tensor', intervalo_km: 120000, intervalo_meses: 96, sistema: 'Motor' },
        { nombre: 'Cambio de líquido refrigerante', descripcion: 'Líquido refrigerante del motor', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Refrigeración' },
        { nombre: 'Cambio de pastillas de freno', descripcion: 'Pastillas de freno delanteras', intervalo_km: 40000, intervalo_meses: 36, sistema: 'Frenos' },
        { nombre: 'Cambio de discos de freno', descripcion: 'Discos de freno delanteros', intervalo_km: 80000, intervalo_meses: 72, sistema: 'Frenos' },
        { nombre: 'Cambio de neumáticos', descripcion: 'Neumáticos completos', intervalo_km: 50000, intervalo_meses: 48, sistema: 'Neumáticos' },
        { nombre: 'Revisión de frenos', descripcion: 'Revisión completa del sistema de frenos', intervalo_km: 20000, intervalo_meses: 18, sistema: 'Frenos' },
        { nombre: 'Cambio de bujías', descripcion: 'Bujías de encendido', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Encendido' }
      ],
      'bmw': [
        { nombre: 'Cambio de aceite y filtro', descripcion: 'Aceite de motor y filtro de aceite', intervalo_km: 15000, intervalo_meses: 12, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de aire', descripcion: 'Filtro de aire del motor', intervalo_km: 30000, intervalo_meses: 24, sistema: 'Motor' },
        { nombre: 'Cambio de filtro de habitáculo', descripcion: 'Filtro de aire del habitáculo', intervalo_km: 20000, intervalo_meses: 18, sistema: 'Climatización' },
        { nombre: 'Cambio de correa de distribución', descripcion: 'Correa de distribución y tensor', intervalo_km: 120000, intervalo_meses: 96, sistema: 'Motor' },
        { nombre: 'Cambio de líquido refrigerante', descripcion: 'Líquido refrigerante del motor', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Refrigeración' },
        { nombre: 'Cambio de pastillas de freno', descripcion: 'Pastillas de freno delanteras', intervalo_km: 40000, intervalo_meses: 36, sistema: 'Frenos' },
        { nombre: 'Cambio de discos de freno', descripcion: 'Discos de freno delanteros', intervalo_km: 80000, intervalo_meses: 72, sistema: 'Frenos' },
        { nombre: 'Cambio de neumáticos', descripcion: 'Neumáticos completos', intervalo_km: 50000, intervalo_meses: 48, sistema: 'Neumáticos' },
        { nombre: 'Revisión de frenos', descripcion: 'Revisión completa del sistema de frenos', intervalo_km: 20000, intervalo_meses: 18, sistema: 'Frenos' },
        { nombre: 'Cambio de bujías', descripcion: 'Bujías de encendido', intervalo_km: 60000, intervalo_meses: 48, sistema: 'Encendido' }
      ]
    };

    const normalizedMarca = marca.toLowerCase().trim();
    return maintenanceDatabase[normalizedMarca] || maintenanceDatabase['volkswagen'];
  };

  const handleCocheChange = (cocheId: string) => {
    setSelectedCoche(cocheId);
    if (cocheId) {
      const coche = coches.find(c => c.id === cocheId);
      if (coche && coche.marca) {
        const maintenances = getRecommendedMaintenance(coche.marca);
        setMaintenanceTypes(maintenances);
        setSelectedMaintenances([]);
      }
    } else {
      setMaintenanceTypes([]);
      setSelectedMaintenances([]);
    }
  };

  const handleMaintenanceToggle = (maintenanceName: string) => {
    setSelectedMaintenances(prev => 
      prev.includes(maintenanceName)
        ? prev.filter(name => name !== maintenanceName)
        : [...prev, maintenanceName]
    );
  };

  const handleSelectAll = () => {
    setSelectedMaintenances(maintenanceTypes.map(m => m.nombre));
  };

  const handleDeselectAll = () => {
    setSelectedMaintenances([]);
  };

  const handleSaveMaintenances = async () => {
    if (!selectedCoche || selectedMaintenances.length === 0) {
      alert("Por favor selecciona un coche y al menos un tipo de mantenimiento");
      return;
    }

    setIsLoading(true);

    try {
      const maintenancesToSave = maintenanceTypes.filter(m => 
        selectedMaintenances.includes(m.nombre)
      );

      const { error } = await supabase
        .from("tipos_mantenimiento_coche")
        .insert(maintenancesToSave.map(m => ({
          nombre: m.nombre,
          descripcion: m.descripcion,
          intervalo_km: m.intervalo_km,
          intervalo_meses: m.intervalo_meses,
          sistema: m.sistema,
          orientativo: true
        })));

      if (error) {
        alert("Error al guardar los tipos de mantenimiento: " + error.message);
      } else {
        alert(`¡Se han guardado ${maintenancesToSave.length} tipos de mantenimiento exitosamente!`);
        onMaintenanceAdded();
        onClose();
      }
    } catch (err) {
      alert("Error al guardar los tipos de mantenimiento");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <WrenchScrewdriverIcon className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Cargar Mantenimientos Recomendados</h2>
              <p className="text-sm text-gray-600">Selecciona un coche para cargar sus mantenimientos recomendados</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto min-h-0 p-6">
          {/* Coche Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar Coche
            </label>
            <select
              value={selectedCoche}
              onChange={(e) => handleCocheChange(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Selecciona un coche...</option>
              {coches.map((coche) => (
                <option key={coche.id} value={coche.id}>
                  {coche.nombre} {coche.marca && `(${coche.marca})`}
                </option>
              ))}
            </select>
          </div>

          {/* Maintenance Types */}
          {maintenanceTypes.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Mantenimientos Recomendados ({maintenanceTypes.length})
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={handleSelectAll}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                  >
                    Seleccionar Todos
                  </button>
                  <button
                    onClick={handleDeselectAll}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                  >
                    Deseleccionar Todos
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {maintenanceTypes.map((maintenance, index) => (
                  <div
                    key={index}
                    onClick={() => handleMaintenanceToggle(maintenance.nombre)}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedMaintenances.includes(maintenance.nombre)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">
                          {maintenance.nombre}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {maintenance.descripcion}
                        </p>
                        <div className="mt-2 space-y-1 text-sm text-gray-500">
                          <p>Sistema: {maintenance.sistema}</p>
                          <p>Intervalo: {maintenance.intervalo_km?.toLocaleString()} km / {maintenance.intervalo_meses} meses</p>
                        </div>
                      </div>
                      {selectedMaintenances.includes(maintenance.nombre) && (
                        <div className="ml-2">
                          <CheckCircleIcon className="h-6 w-6 text-blue-500" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info */}
          {!selectedCoche && (
            <div className="text-center py-8">
              <InformationCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Selecciona un coche para ver sus mantenimientos recomendados</p>
            </div>
          )}

          {selectedCoche && maintenanceTypes.length === 0 && (
            <div className="text-center py-8">
              <InformationCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No hay mantenimientos recomendados para esta marca</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {selectedMaintenances.length > 0 ? (
                <span>
                  Seleccionados: <strong>{selectedMaintenances.length} mantenimientos</strong>
                </span>
              ) : (
                "Selecciona los mantenimientos que quieres agregar"
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveMaintenances}
                disabled={!selectedCoche || selectedMaintenances.length === 0 || isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <PlusIcon className="h-4 w-4" />
                )}
                Guardar Mantenimientos ({selectedMaintenances.length})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
