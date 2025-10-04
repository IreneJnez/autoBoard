'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeftIcon,
  BellIcon,
  ChartBarIcon,
  CameraIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  ClockIcon,
  WrenchIcon,
  PlusIcon,
  MinusIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

export default function AutomatizacionesPage() {
  const [selectedCar, setSelectedCar] = useState('Mi Coche Principal');
  const [currentKm, setCurrentKm] = useState(125000);
  const [manualKm, setManualKm] = useState('');
  const [recallData, setRecallData] = useState({
    make: '',
    model: '',
    year: ''
  });
  const [recallResults, setRecallResults] = useState<any[]>([]);
  const [recallLoading, setRecallLoading] = useState(false);
  const [firstRegistration, setFirstRegistration] = useState('2020-01-15');

  // Datos mock para recordatorios inteligentes
  const mantenimientos = [
    {
      nombre: 'Cambio de aceite',
      intervalo: '15,000 km o 12 meses',
      ultimo: '2024-01-15',
      proximo: '2024-07-15',
      estado: 'pendiente'
    },
    {
      nombre: 'Correa de distribución',
      intervalo: '100,000 km o 5 años',
      ultimo: '2020-06-20',
      proximo: '2025-06-20',
      estado: 'ok'
    },
    {
      nombre: 'Líquido de frenos',
      intervalo: '40,000 km o 2 años',
      ultimo: '2023-03-10',
      proximo: '2024-09-10',
      estado: 'pendiente'
    },
    {
      nombre: 'Filtro de aire',
      intervalo: '20,000 km o 12 meses',
      ultimo: '2024-02-01',
      proximo: '2024-08-01',
      estado: 'pendiente'
    },
    {
      nombre: 'Bujías',
      intervalo: '60,000 km o 4 años',
      ultimo: '2021-11-15',
      proximo: '2025-11-15',
      estado: 'ok'
    }
  ];

  // Datos mock para estimación de km futuros
  const historicoKm = [
    { fecha: '2024-01-01', km: 120000 },
    { fecha: '2024-02-01', km: 121500 },
    { fecha: '2024-03-01', km: 123000 },
    { fecha: '2024-04-01', km: 124500 },
    { fecha: '2024-05-01', km: 125000 }
  ];

  const kmDiarios = 50; // Calculado del histórico
  const proximaFecha = '2024-12-01';
  const kmEstimados = 140000;

  // Función para calcular próxima ITV
  const calcularProximaITV = (fechaMatriculacion: string) => {
    const fecha = new Date(fechaMatriculacion);
    const hoy = new Date();
    const añosTranscurridos = hoy.getFullYear() - fecha.getFullYear();
    
    let proximaITV;
    if (añosTranscurridos < 4) {
      proximaITV = new Date(fecha.getFullYear() + 4, fecha.getMonth(), fecha.getDate());
    } else if (añosTranscurridos < 10) {
      const ultimaITV = new Date(fecha.getFullYear() + 4 + Math.floor((añosTranscurridos - 4) / 2) * 2, fecha.getMonth(), fecha.getDate());
      proximaITV = new Date(ultimaITV.getFullYear() + 2, ultimaITV.getMonth(), ultimaITV.getDate());
    } else {
      const ultimaITV = new Date(fecha.getFullYear() + 10 + (añosTranscurridos - 10), fecha.getMonth(), fecha.getDate());
      proximaITV = new Date(ultimaITV.getFullYear() + 1, ultimaITV.getMonth(), ultimaITV.getDate());
    }
    
    return proximaITV.toISOString().split('T')[0];
  };

  const proximaITV = calcularProximaITV(firstRegistration);

  // Función para buscar recalls (mock)
  const buscarRecalls = async () => {
    setRecallLoading(true);
    // Simular llamada a API
    setTimeout(() => {
      const mockResults = [
        {
          id: '1',
          fecha: '2024-03-15',
          descripcion: 'Posible fallo en el sistema de frenos',
          severidad: 'Alta',
          estado: 'Abierta'
        },
        {
          id: '2',
          fecha: '2024-02-20',
          descripcion: 'Revisión del sistema de dirección',
          severidad: 'Media',
          estado: 'Cerrada'
        }
      ];
      setRecallResults(mockResults);
      setRecallLoading(false);
    }, 2000);
  };

  const actualizarKm = (incremento: number) => {
    setCurrentKm(prev => prev + incremento);
  };

  const guardarKmManual = () => {
    if (manualKm && !isNaN(Number(manualKm))) {
      setCurrentKm(Number(manualKm));
      setManualKm('');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const getEstadoColor = (estado: string) => {
    return estado === 'pendiente' ? 'text-orange-600 bg-orange-100 border-orange-200' : 'text-green-600 bg-green-100 border-green-200';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      <div className="w-full px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors text-sm sm:text-base"
            >
              <ArrowLeftIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="hidden sm:inline">Volver al Dashboard</span>
              <span className="sm:hidden">Volver</span>
            </Link>
          </div>
          <div className="text-center">
            <h1 className="text-2xl sm:text-4xl font-bold text-blue-900 mb-3 sm:mb-4">Automatizaciones</h1>
            <p className="text-base sm:text-xl text-blue-700 max-w-3xl mx-auto px-4">
              Funciones inteligentes para mantener tu vehículo en perfecto estado
            </p>
          </div>
        </div>

        {/* Grid de automatizaciones */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          
          {/* 1. Recordatorios Inteligentes */}
          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 sm:p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-2 sm:p-3 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <BellIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-blue-900">Recordatorios Inteligentes</h2>
                <p className="text-xs sm:text-sm text-blue-600">Mantenimientos programados automáticamente</p>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {mantenimientos.map((mant, index) => (
                <div key={index} className="border border-blue-200 rounded-lg p-3 sm:p-4 hover:bg-blue-50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-blue-900 text-sm sm:text-base">{mant.nombre}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getEstadoColor(mant.estado)}`}>
                      {mant.estado === 'pendiente' ? 'Próximo' : 'OK'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm text-blue-700">
                    <div>
                      <span className="font-medium">Intervalo:</span> {mant.intervalo}
                    </div>
                    <div>
                      <span className="font-medium">Próximo:</span> {formatDate(mant.proximo)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Estimación de Kilómetros Futuros */}
          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 sm:p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-2 sm:p-3 rounded-lg bg-gradient-to-br from-blue-400 to-blue-500">
                <ChartBarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-blue-900">Estimación de KM Futuros</h2>
                <p className="text-xs sm:text-sm text-blue-600">Predicción basada en uso histórico</p>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div className="bg-blue-50 rounded-lg p-3 sm:p-4">
                <h3 className="font-semibold text-blue-900 mb-2 sm:mb-3 text-sm sm:text-base">Histórico de Kilómetros</h3>
                <div className="space-y-2">
                  {historicoKm.map((registro, index) => (
                    <div key={index} className="flex justify-between text-xs sm:text-sm">
                      <span className="text-blue-700">{formatDate(registro.fecha)}</span>
                      <span className="font-medium text-blue-900">{registro.km.toLocaleString()} km</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-100 border border-blue-200 rounded-lg p-3 sm:p-4">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Predicción</h3>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700">KM diarios promedio:</span>
                    <span className="font-medium text-blue-900">{kmDiarios} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Fecha objetivo:</span>
                    <span className="font-medium text-blue-900">{formatDate(proximaFecha)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-blue-900">
                    <span>KM estimados:</span>
                    <span>{kmEstimados.toLocaleString()} km</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Lectura de Odómetro */}
          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 sm:p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-2 sm:p-3 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700">
                <CameraIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-blue-900">Lectura de Odómetro</h2>
                <p className="text-xs sm:text-sm text-blue-600">Actualiza el kilometraje de tu vehículo</p>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div className="bg-blue-50 rounded-lg p-3 sm:p-4">
                <h3 className="font-semibold text-blue-900 mb-2 sm:mb-3 text-sm sm:text-base">KM Actual</h3>
                <div className="text-xl sm:text-2xl font-bold text-blue-900 mb-3 sm:mb-4">
                  {currentKm.toLocaleString()} km
                </div>
              </div>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Subir Foto</h3>
                  <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 sm:p-6 text-center hover:border-blue-400 transition-colors">
                    <CameraIcon className="h-6 w-6 sm:h-8 sm:w-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-xs sm:text-sm text-blue-700">
                      Toca para subir foto del cuadro de mandos
                    </p>
                    <p className="text-xs text-blue-500 mt-1">
                      Se aplicará OCR para leer automáticamente los números
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Entrada Manual</h3>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="number"
                      value={manualKm}
                      onChange={(e) => setManualKm(e.target.value)}
                      placeholder="Introduce KM actual"
                      className="flex-1 px-3 py-2 bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-blue-900 placeholder-blue-400 text-sm sm:text-base"
                    />
                    <button
                      onClick={guardarKmManual}
                      className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 text-sm sm:text-base"
                    >
                      Guardar
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Actualización Rápida</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => actualizarKm(-100)}
                      className="px-3 sm:px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      <MinusIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => actualizarKm(100)}
                      className="flex-1 px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 text-sm sm:text-base"
                    >
                      +100 km
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Alertas de Recalls */}
          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 sm:p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-2 sm:p-3 rounded-lg bg-gradient-to-br from-red-500 to-red-600">
                <ExclamationTriangleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-blue-900">Alertas de Recalls</h2>
                <p className="text-xs sm:text-sm text-blue-600">Campañas oficiales de seguridad</p>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                <input
                  type="text"
                  placeholder="Marca"
                  value={recallData.make}
                  onChange={(e) => setRecallData({...recallData, make: e.target.value})}
                  className="px-3 py-2 bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-blue-900 placeholder-blue-400 text-sm sm:text-base"
                />
                <input
                  type="text"
                  placeholder="Modelo"
                  value={recallData.model}
                  onChange={(e) => setRecallData({...recallData, model: e.target.value})}
                  className="px-3 py-2 bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-blue-900 placeholder-blue-400 text-sm sm:text-base"
                />
                <input
                  type="number"
                  placeholder="Año"
                  value={recallData.year}
                  onChange={(e) => setRecallData({...recallData, year: e.target.value})}
                  className="px-3 py-2 bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-blue-900 placeholder-blue-400 text-sm sm:text-base"
                />
              </div>

              <button
                onClick={buscarRecalls}
                disabled={recallLoading}
                className="w-full px-3 sm:px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                {recallLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Buscando...
                  </>
                ) : (
                  <>
                    <MagnifyingGlassIcon className="h-4 w-4" />
                    Buscar Recalls
                  </>
                )}
              </button>

              {recallResults.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-blue-900 text-sm sm:text-base">Resultados:</h3>
                  {recallResults.map((recall, index) => (
                    <div key={index} className="border border-blue-200 rounded-lg p-3 hover:bg-blue-50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-blue-900 text-sm sm:text-base">{recall.descripcion}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          recall.severidad === 'Alta' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                        }`}>
                          {recall.severidad}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-blue-700">
                        <div>Fecha: {formatDate(recall.fecha)}</div>
                        <div>Estado: {recall.estado}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 5. ITV y Caducidades Legales */}
          <div className="bg-white rounded-lg shadow-md border border-blue-100 p-4 sm:p-6 lg:col-span-2 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-2 sm:p-3 rounded-lg bg-gradient-to-br from-blue-300 to-blue-400">
                <CalendarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-blue-900">ITV y Caducidades Legales</h2>
                <p className="text-xs sm:text-sm text-blue-600">Control de inspecciones técnicas obligatorias</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-sm font-medium text-blue-700 mb-2">
                    Fecha de Primera Matriculación
                  </label>
                  <input
                    type="date"
                    value={firstRegistration}
                    onChange={(e) => setFirstRegistration(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-blue-900 text-sm sm:text-base"
                  />
                </div>

                <div className="bg-blue-100 border border-blue-200 rounded-lg p-3 sm:p-4">
                  <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Próxima ITV</h3>
                  <div className="text-xl sm:text-2xl font-bold text-blue-900 mb-2">
                    {formatDate(proximaITV)}
                  </div>
                  <div className="text-xs sm:text-sm text-blue-700">
                    Calculada automáticamente según normativa española
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-3 sm:p-4">
                <h3 className="font-semibold text-blue-900 mb-2 sm:mb-3 text-sm sm:text-base">Normativa ITV en España</h3>
                <div className="space-y-2 text-xs sm:text-sm text-blue-700">
                  <div className="flex justify-between">
                    <span>Primera ITV:</span>
                    <span className="font-medium text-blue-900">4 años</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hasta 10 años:</span>
                    <span className="font-medium text-blue-900">Cada 2 años</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Más de 10 años:</span>
                    <span className="font-medium text-blue-900">Anual</span>
                  </div>
                </div>
                
                <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-yellow-100 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <ClockIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="text-xs sm:text-sm font-medium">Recordatorio automático</span>
                  </div>
                  <p className="text-xs text-yellow-700 mt-1">
                    Te avisaremos 30 días antes de que toque la ITV
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="mt-8 sm:mt-12 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4 sm:p-8">
          <div className="text-center">
            <h3 className="text-xl sm:text-2xl font-bold text-blue-900 mb-3 sm:mb-4">¿Por qué automatizar?</h3>
            <p className="text-blue-700 mb-4 sm:mb-6 max-w-3xl mx-auto text-sm sm:text-base">
              Las automatizaciones te ayudan a mantener tu vehículo en perfecto estado sin tener que recordar fechas o cálculos complejos.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="text-center">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Mantenimiento Preventivo</h4>
                <p className="text-xs sm:text-sm text-blue-700">Evita averías costosas con recordatorios automáticos</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <ChartBarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Predicciones Inteligentes</h4>
                <p className="text-xs sm:text-sm text-blue-700">Anticipa necesidades basándote en tu uso real</p>
              </div>
              <div className="text-center sm:col-span-2 lg:col-span-1">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <BellIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h4 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Alertas en Tiempo Real</h4>
                <p className="text-xs sm:text-sm text-blue-700">Recibe notificaciones de recalls y caducidades</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
