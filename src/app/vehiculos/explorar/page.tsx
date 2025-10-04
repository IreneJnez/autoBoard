'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

type CQModel = { model_name: string };
type TrimInfo = {
  year?: string; body?: string; fuel?: string; engine?: string;
  power_hp?: string; transmission?: string; drive?: string; doors?: string; seats?: string;
};

export default function ExplorarVehiculos() {
  const [make, setMake] = useState('Citroen');
  const [year, setYear] = useState<string>('');
  const [models, setModels] = useState<CQModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [trims, setTrims] = useState<TrimInfo[]>([]);
  const [trimsLoading, setTrimsLoading] = useState(false);

  const fetchModels = async () => {
    setLoading(true);
    setSelectedModel('');
    setTrims([]);
    const url = `/api/carquery?cmd=models&make=${encodeURIComponent(make)}${year ? `&year=${year}` : ''}`;
    const res = await fetch(url);
    const data = await res.json();
    setModels(data);
    setLoading(false);
  };

  const fetchTrims = async (model: string) => {
    setSelectedModel(model);
    setTrimsLoading(true);
    const url = `/api/carquery?cmd=trims&make=${encodeURIComponent(make)}${year ? `&year=${year}` : ''}&model=${encodeURIComponent(model)}`;
    const res = await fetch(url);
    const data = await res.json();
    setTrims(data);
    setTrimsLoading(false);
  };

  useEffect(() => { fetchModels(); /* carga inicial con Citroen */ }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      <div className="w-full px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm sm:text-base"
          >
            <ArrowLeftIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="hidden sm:inline">Volver al Dashboard</span>
            <span className="sm:hidden">Volver</span>
          </Link>
        </div>
        
        <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 sm:p-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-900 mb-4 sm:mb-6">Explorar Vehículos</h1>
          
          {/* Controles de búsqueda */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8">
            <input
              className="bg-white border border-blue-300 rounded-lg px-3 sm:px-4 py-2 sm:py-3 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-blue-900 placeholder-blue-400 text-sm sm:text-base"
              placeholder="Marca (ej. Citroen, Peugeot, BMW)"
              value={make}
              onChange={(e) => setMake(e.target.value)}
            />
            <input
              className="bg-white border border-blue-300 rounded-lg px-3 sm:px-4 py-2 sm:py-3 w-full sm:w-40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-blue-900 placeholder-blue-400 text-sm sm:text-base"
              placeholder="Año (opcional)"
              value={year}
              onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0,4))}
            />
            <button
              onClick={fetchModels}
              className="px-4 sm:px-6 py-2 sm:py-3 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              disabled={loading}
            >
              {loading ? 'Buscando…' : 'Buscar'}
            </button>
          </div>

          {/* Lista de modelos */}
          {models.length > 0 && (
            <div className="mb-6 sm:mb-8">
              <h2 className="text-lg sm:text-xl font-semibold text-blue-900 mb-3 sm:mb-4">
                Modelos de {make} {year ? `(${year})` : ''}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {models.map(m => (
                  <button
                    key={m.model_name}
                    onClick={() => fetchTrims(m.model_name)}
                    className={`border rounded-xl p-3 sm:p-4 text-left hover:shadow-lg transition-all duration-200 ${
                      selectedModel === m.model_name 
                        ? 'border-blue-500 bg-blue-100 shadow-lg' 
                        : 'border-blue-200 hover:border-blue-400 bg-white hover:bg-blue-50'
                    }`}
                  >
                    <div className="font-semibold text-blue-900 text-sm sm:text-base">{m.model_name}</div>
                    <div className="text-xs sm:text-sm text-blue-600 mt-1">
                      {selectedModel === m.model_name ? 'Seleccionado' : 'Toca para ver detalles'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Detalle del modelo */}
          {selectedModel && (
            <div className="bg-blue-50 rounded-xl p-4 sm:p-6 border border-blue-200">
              <h2 className="text-xl sm:text-2xl font-bold text-blue-900 mb-3 sm:mb-4">
                {make} {selectedModel}{year ? ` (${year})` : ''}
              </h2>
              {trimsLoading ? (
                <div className="flex items-center justify-center py-6 sm:py-8">
                  <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-blue-500"></div>
                  <span className="ml-3 text-blue-600 text-sm sm:text-base">Cargando detalles…</span>
                </div>
              ) : trims.length === 0 ? (
                <div className="text-center py-6 sm:py-8">
                  <div className="text-blue-600 text-base sm:text-lg mb-2">Sin datos disponibles</div>
                  <div className="text-blue-500 text-xs sm:text-sm">
                    No se encontraron especificaciones para este modelo/año.
                  </div>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="min-w-full text-xs sm:text-sm bg-white rounded-lg shadow-sm">
                      <thead className="bg-blue-50">
                        <tr className="text-left">
                          <th className="py-3 px-4 font-semibold text-blue-700">Año</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Carrocería</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Combustible</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Motor</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Potencia (hp)</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Transmisión</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Tracción</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Puertas</th>
                          <th className="py-3 px-4 font-semibold text-blue-700">Plazas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trims.map((t, i) => (
                          <tr key={i} className="border-b border-blue-100 hover:bg-blue-50 transition-colors">
                            <td className="py-3 px-4 text-blue-900">{t.year || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.body || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.fuel || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.engine || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.power_hp || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.transmission || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.drive || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.doors || '-'}</td>
                            <td className="py-3 px-4 text-blue-900">{t.seats || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="lg:hidden space-y-3">
                    {trims.map((t, i) => (
                      <div key={i} className="bg-white rounded-lg p-4 border border-blue-200 shadow-sm">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          {t.year && (
                            <div>
                              <span className="text-blue-600 font-medium">Año:</span>
                              <span className="ml-1 text-blue-900">{t.year}</span>
                            </div>
                          )}
                          {t.body && (
                            <div>
                              <span className="text-blue-600 font-medium">Carrocería:</span>
                              <span className="ml-1 text-blue-900">{t.body}</span>
                            </div>
                          )}
                          {t.fuel && (
                            <div>
                              <span className="text-blue-600 font-medium">Combustible:</span>
                              <span className="ml-1 text-blue-900">{t.fuel}</span>
                            </div>
                          )}
                          {t.engine && (
                            <div>
                              <span className="text-blue-600 font-medium">Motor:</span>
                              <span className="ml-1 text-blue-900">{t.engine}</span>
                            </div>
                          )}
                          {t.power_hp && (
                            <div>
                              <span className="text-blue-600 font-medium">Potencia:</span>
                              <span className="ml-1 text-blue-900">{t.power_hp} hp</span>
                            </div>
                          )}
                          {t.transmission && (
                            <div>
                              <span className="text-blue-600 font-medium">Transmisión:</span>
                              <span className="ml-1 text-blue-900">{t.transmission}</span>
                            </div>
                          )}
                          {t.drive && (
                            <div>
                              <span className="text-blue-600 font-medium">Tracción:</span>
                              <span className="ml-1 text-blue-900">{t.drive}</span>
                            </div>
                          )}
                          {t.doors && (
                            <div>
                              <span className="text-blue-600 font-medium">Puertas:</span>
                              <span className="ml-1 text-blue-900">{t.doors}</span>
                            </div>
                          )}
                          {t.seats && (
                            <div>
                              <span className="text-blue-600 font-medium">Plazas:</span>
                              <span className="ml-1 text-blue-900">{t.seats}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Información adicional */}
          <div className="mt-6 sm:mt-8 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-blue-900 mb-3">¿Cómo usar el explorador?</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm text-blue-700">
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><strong>Busca por marca:</strong> Escribe el nombre de la marca del vehículo</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><strong>Filtra por año:</strong> Opcionalmente especifica el año del modelo</span>
              </div>
              <div className="flex items-start gap-2 sm:col-span-2 lg:col-span-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><strong>Explora modelos:</strong> Selecciona un modelo para ver sus especificaciones</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
