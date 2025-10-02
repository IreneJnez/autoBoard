"use client";

import { useState, useEffect } from "react";
import { 
  MagnifyingGlassIcon, 
  TruckIcon,
  InformationCircleIcon,
  PlusIcon
} from "@heroicons/react/24/outline";

interface CarInfo {
  id: string;
  make: string;
  model: string;
  year?: number;
  type?: string;
  fuel_type?: string;
  transmission?: string;
  engine?: string;
  doors?: number;
  seats?: number;
  image?: string;
}

interface CarSearchProps {
  onSelectCar: (car: CarInfo) => void;
  onClose: () => void;
}

export default function CarSearch({ onSelectCar, onClose }: CarSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<CarInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCar, setSelectedCar] = useState<CarInfo | null>(null);

  // Función para buscar coches usando múltiples APIs
  const searchCars = async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let allCars: CarInfo[] = [];

      // 1. Buscar en la API de NHTSA (mercado americano)
      try {
        const nhtsaResponse = await fetch(
          `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/${encodeURIComponent(query)}?format=json`
        );

        if (nhtsaResponse.ok) {
          const nhtsaData = await nhtsaResponse.json();
          
          if (nhtsaData.Results && nhtsaData.Results.length > 0) {
            const nhtsaCars: CarInfo[] = nhtsaData.Results.slice(0, 10).map((item: any, index: number) => ({
              id: `nhtsa_${item.Make_ID}_${item.Model_ID}_${index}`,
              make: item.Make_Name,
              model: item.Model_Name,
              type: "Vehicle",
              fuel_type: "Unknown",
              transmission: "Unknown",
              engine: "Unknown",
              doors: 4,
              seats: 5
            }));
            allCars = [...allCars, ...nhtsaCars];
          }
        }
      } catch (err) {
        console.log("Error con API NHTSA:", err);
      }

      // 2. Buscar en la API de CarQuery (más completa para marcas europeas)
      try {
        const carQueryResponse = await fetch(
          `https://www.carqueryapi.com/api/0.3/?callback=?&cmd=getModels&make=${encodeURIComponent(query)}`
        );

        if (carQueryResponse.ok) {
          const carQueryText = await carQueryResponse.text();
          // Limpiar el JSONP response
          const jsonStr = carQueryText.replace(/^\?\(/, '').replace(/\);$/, '');
          const carQueryData = JSON.parse(jsonStr);
          
          if (carQueryData.Models && carQueryData.Models.length > 0) {
            const carQueryCars: CarInfo[] = carQueryData.Models.slice(0, 10).map((item: any, index: number) => ({
              id: `carquery_${item.model_id}_${index}`,
              make: query,
              model: item.model_name,
              type: "Vehicle",
              fuel_type: "Unknown",
              transmission: "Unknown",
              engine: "Unknown",
              doors: 4,
              seats: 5
            }));
            allCars = [...allCars, ...carQueryCars];
          }
        }
      } catch (err) {
        console.log("Error con API CarQuery:", err);
      }

      // 3. Base de datos local de marcas europeas populares
      const europeanBrands: { [key: string]: string[] } = {
        'citroen': ['C3', 'C4', 'C5', 'Berlingo', 'C-Elysee', 'C4 Cactus', 'C4 Picasso', 'C5 Aircross'],
        'citroën': ['C3', 'C4', 'C5', 'Berlingo', 'C-Elysee', 'C4 Cactus', 'C4 Picasso', 'C5 Aircross'],
        'peugeot': ['208', '308', '508', '2008', '3008', '5008', 'Partner', 'Expert'],
        'renault': ['Clio', 'Megane', 'Captur', 'Kadjar', 'Koleos', 'Talisman', 'Espace', 'Kangoo'],
        'volkswagen': ['Golf', 'Polo', 'Passat', 'Tiguan', 'Touareg', 'T-Cross', 'T-Roc', 'Arteon'],
        'bmw': ['Serie 1', 'Serie 3', 'Serie 5', 'X1', 'X3', 'X5', 'Serie 2', 'Serie 4'],
        'mercedes': ['Clase A', 'Clase C', 'Clase E', 'GLA', 'GLC', 'GLE', 'Clase B', 'Clase S'],
        'audi': ['A3', 'A4', 'A6', 'Q3', 'Q5', 'Q7', 'A1', 'A5'],
        'seat': ['Ibiza', 'Leon', 'Arona', 'Ateca', 'Tarraco', 'Mii', 'Toledo'],
        'skoda': ['Fabia', 'Octavia', 'Superb', 'Kamiq', 'Karoq', 'Kodiaq', 'Scala', 'Enyaq'],
        'ford': ['Fiesta', 'Focus', 'Mondeo', 'Kuga', 'Puma', 'EcoSport', 'Galaxy', 'S-Max'],
        'opel': ['Corsa', 'Astra', 'Insignia', 'Mokka', 'Crossland', 'Grandland', 'Combo', 'Vivaro'],
        'fiat': ['500', 'Panda', 'Tipo', '500X', '500L', 'Doblo', 'Scudo', 'Ducato'],
        'alfa romeo': ['Giulietta', 'Giulia', 'Stelvio', 'Tonale', 'MiTo', '4C'],
        'lancia': ['Ypsilon', 'Delta', 'Thema', 'Voyager'],
        'dacia': ['Sandero', 'Logan', 'Duster', 'Spring', 'Jogger'],
        'hyundai': ['i10', 'i20', 'i30', 'Tucson', 'Santa Fe', 'Kona', 'Bayon', 'IONIQ'],
        'kia': ['Picanto', 'Rio', 'Ceed', 'Sportage', 'Sorento', 'Stonic', 'Niro', 'EV6'],
        'toyota': ['Aygo', 'Yaris', 'Corolla', 'C-HR', 'RAV4', 'Prius', 'Camry', 'Hilux'],
        'nissan': ['Micra', 'Juke', 'Qashqai', 'X-Trail', 'Leaf', 'Ariya', 'Note', 'Pulsar'],
        'honda': ['Jazz', 'Civic', 'CR-V', 'HR-V', 'e:Ny1', 'CR-Z', 'Insight'],
        'mazda': ['2', '3', '6', 'CX-3', 'CX-30', 'CX-5', 'MX-30', 'MX-5'],
        'suzuki': ['Swift', 'Vitara', 'S-Cross', 'Ignis', 'Across', 'Jimny'],
        'mitsubishi': ['Space Star', 'ASX', 'Eclipse Cross', 'Outlander', 'L200'],
        'subaru': ['Impreza', 'XV', 'Forester', 'Outback', 'BRZ', 'Levorg'],
        'volvo': ['XC40', 'XC60', 'XC90', 'S60', 'S90', 'V60', 'V90', 'C40'],
        'jaguar': ['XE', 'XF', 'F-Pace', 'E-Pace', 'I-Pace', 'F-Type'],
        'land rover': ['Range Rover', 'Range Rover Sport', 'Range Rover Evoque', 'Discovery', 'Defender'],
        'mini': ['Cooper', 'Countryman', 'Clubman', 'Electric', 'Cabrio'],
        'smart': ['Fortwo', 'Forfour', 'EQ Fortwo', 'EQ Forfour']
      };

      const normalizedQuery = query.toLowerCase().trim();
      if (europeanBrands[normalizedQuery]) {
        const europeanCars: CarInfo[] = europeanBrands[normalizedQuery].map((model, index) => ({
          id: `european_${normalizedQuery}_${index}`,
          make: query.charAt(0).toUpperCase() + query.slice(1),
          model: model,
          type: "Vehicle",
          fuel_type: "Unknown",
          transmission: "Unknown",
          engine: "Unknown",
          doors: 4,
          seats: 5
        }));
        allCars = [...allCars, ...europeanCars];
      }

      // Eliminar duplicados y limitar resultados
      const uniqueCars = allCars.filter((car, index, self) => 
        index === self.findIndex(c => c.make === car.make && c.model === car.model)
      ).slice(0, 20);

      setSearchResults(uniqueCars);
      
    } catch (err) {
      console.error("Error searching cars:", err);
      setError("Error al buscar coches. Inténtalo de nuevo.");
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Buscar cuando cambie el término de búsqueda (con debounce)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm.trim()) {
        searchCars(searchTerm);
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleSelectCar = (car: CarInfo) => {
    setSelectedCar(car);
  };

  const handleConfirmSelection = () => {
    if (selectedCar) {
      onSelectCar(selectedCar);
      onClose();
    }
  };

  // Función para obtener información detallada de un coche específico
  const getCarDetails = async (make: string, model: string) => {
    try {
      // Intentar obtener información detallada de la API de NHTSA
      const response = await fetch(
        `https://vpic.nhtsa.dot.gov/api/vehicles/GetVehicleVariableList?format=json`
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log("Información detallada disponible:", data);
      }
    } catch (err) {
      console.log("No se pudo obtener información detallada");
    }
  };

     return (
     <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
       <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
                 {/* Header */}
         <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
                     <div className="flex items-center gap-3">
             <TruckIcon className="h-8 w-8 text-blue-600" />
             <div>
              <h2 className="text-2xl font-bold text-gray-900">Buscar Coche</h2>
              <p className="text-sm text-gray-600">Encuentra información de tu vehículo</p>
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

                 {/* Search Input */}
         <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                         <input
               type="text"
               placeholder="Busca por marca (ej: Citroën, Peugeot, BMW, Volkswagen...)"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
             />
          </div>
          {error && (
            <div className="mt-2 text-sm text-red-600 flex items-center gap-1">
              <InformationCircleIcon className="h-4 w-4" />
              {error}
            </div>
          )}
        </div>

                 {/* Results */}
         <div className="flex-1 overflow-y-auto min-h-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Buscando coches...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Resultados ({searchResults.length})
              </h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
                {searchResults.map((car) => (
                  <div
                    key={car.id}
                    onClick={() => handleSelectCar(car)}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedCar?.id === car.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">
                          {car.make} {car.model}
                        </h4>
                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          {car.year && <p>Año: {car.year}</p>}
                          {car.type && <p>Tipo: {car.type}</p>}
                          {car.fuel_type && car.fuel_type !== "Unknown" && (
                            <p>Combustible: {car.fuel_type}</p>
                          )}
                          {car.transmission && car.transmission !== "Unknown" && (
                            <p>Transmisión: {car.transmission}</p>
                          )}
                        </div>
                      </div>
                      {selectedCar?.id === car.id && (
                        <div className="ml-2">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
                     ) : searchTerm && !isLoading ? (
             <div className="p-8 text-center">
               <TruckIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
               <p className="text-gray-600">No se encontraron coches para "{searchTerm}"</p>
                             <p className="text-sm text-gray-500 mt-2">
                 Intenta buscar por marca (ej: Citroën, Peugeot, BMW, Volkswagen)
               </p>
            </div>
                     ) : (
             <div className="p-8 text-center">
               <TruckIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
               <p className="text-gray-600">Busca un coche para comenzar</p>
              <p className="text-sm text-gray-500 mt-2">
                Escribe el nombre de la marca del vehículo
              </p>
            </div>
          )}
        </div>

                 {/* Footer */}
         <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {selectedCar ? (
                <span>
                  Seleccionado: <strong>{selectedCar.make} {selectedCar.model}</strong>
                </span>
              ) : (
                "Selecciona un coche para continuar"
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
                onClick={handleConfirmSelection}
                disabled={!selectedCar}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <PlusIcon className="h-4 w-4" />
                Seleccionar Coche
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
