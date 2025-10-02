"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { 
  DocumentArrowUpIcon, 
  EyeIcon, 
  CheckIcon, 
  XMarkIcon,
  ExclamationTriangleIcon
} from "@heroicons/react/24/outline";

interface ExcelImporterProps {
  onImport: (data: any[]) => Promise<void>;
  columns: {
    name: string;
    key: string;
    required?: boolean;
    type?: 'string' | 'number' | 'date' | 'boolean';
    validation?: (value: any) => string | null;
  }[];
  title: string;
  description: string;
  exampleData?: any[];
}

export default function ExcelImporter({ 
  onImport, 
  columns, 
  title, 
  description, 
  exampleData 
}: ExcelImporterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateData = (data: any[]): string[] => {
    const errors: string[] = [];
    
    data.forEach((row, index) => {
      columns.forEach(column => {
        const value = row[column.key];
        
        // Validar campos requeridos
        if (column.required && (!value || value === '')) {
          errors.push(`Fila ${index + 1}: El campo "${column.name}" es obligatorio`);
        }
        
        // Validar tipos de datos
        if (value && column.type) {
          switch (column.type) {
            case 'number':
              if (isNaN(Number(value))) {
                errors.push(`Fila ${index + 1}: El campo "${column.name}" debe ser un número`);
              }
              break;
            case 'date':
              if (isNaN(Date.parse(value))) {
                errors.push(`Fila ${index + 1}: El campo "${column.name}" debe ser una fecha válida`);
              }
              break;
            case 'boolean':
              if (!['true', 'false', '1', '0', 'sí', 'no', 'si'].includes(String(value).toLowerCase())) {
                errors.push(`Fila ${index + 1}: El campo "${column.name}" debe ser Sí/No`);
              }
              break;
          }
        }
        
        // Validación personalizada
        if (value && column.validation) {
          const validationError = column.validation(value);
          if (validationError) {
            errors.push(`Fila ${index + 1}: ${validationError}`);
          }
        }
      });
    });
    
    return errors;
  };

  const processExcelFile = (file: File) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length < 2) {
          setErrors(['El archivo debe tener al menos una fila de encabezados y una fila de datos']);
          return;
        }
        
        // Obtener encabezados (primera fila)
        const headers = jsonData[0] as string[];
        
        // Mapear encabezados a las columnas esperadas
        const headerMap: { [key: string]: string } = {};
        columns.forEach(col => {
          const headerIndex = headers.findIndex(h => 
            h && h.toLowerCase().includes(col.name.toLowerCase())
          );
          if (headerIndex !== -1) {
            headerMap[headers[headerIndex]] = col.key;
          }
        });
        
        // Procesar datos
        const processedData = jsonData.slice(1).map((row: any) => {
          const processedRow: any = {};
          headers.forEach((header, index) => {
            if (headerMap[header]) {
              let value = row[index];
              
              // Convertir tipos de datos
              const column = columns.find(col => col.key === headerMap[header]);
              if (column && value) {
                switch (column.type) {
                  case 'number':
                    value = Number(value);
                    break;
                  case 'date':
                    if (typeof value === 'string') {
                      // Intentar parsear diferentes formatos de fecha
                      const date = new Date(value);
                      if (!isNaN(date.getTime())) {
                        value = date.toISOString().split('T')[0];
                      }
                    }
                    break;
                  case 'boolean':
                    value = ['true', '1', 'sí', 'si'].includes(String(value).toLowerCase());
                    break;
                }
              }
              
              processedRow[headerMap[header]] = value;
            }
          });
          return processedRow;
        }).filter(row => Object.keys(row).length > 0); // Filtrar filas vacías
        
        setPreviewData(processedData);
        const validationErrors = validateData(processedData);
        setErrors(validationErrors);
        setShowPreview(true);
        
      } catch (error) {
        setErrors(['Error al procesar el archivo Excel']);
        console.error('Error processing Excel file:', error);
      }
    };
    
    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
          file.type === 'application/vnd.ms-excel') {
        processExcelFile(file);
      } else {
        setErrors(['Por favor selecciona un archivo Excel (.xlsx o .xls)']);
      }
    }
  };

  const handleImport = async () => {
    if (errors.length > 0) {
      alert('Por favor corrige los errores antes de importar');
      return;
    }
    
    setImporting(true);
    try {
      await onImport(previewData);
      setPreviewData([]);
      setErrors([]);
      setShowPreview(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      alert('Datos importados correctamente');
    } catch (error) {
      alert('Error al importar los datos: ' + error);
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    if (!exampleData || exampleData.length === 0) return;
    
    const headers = columns.map(col => col.name);
    const data = [headers, ...exampleData.map(row => 
      columns.map(col => row[col.key] || '')
    )];
    
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    
    XLSX.writeFile(wb, `${title}_template.xlsx`);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <DocumentArrowUpIcon className="h-6 w-6 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">{description}</p>
      
      {/* Columnas esperadas */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Columnas esperadas:</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {columns.map(column => (
            <div key={column.key} className="flex items-center gap-1">
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                {column.name}
              </span>
              {column.required && (
                <span className="text-xs text-red-500">*</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Botón descargar template */}
      {exampleData && exampleData.length > 0 && (
        <div className="mb-4">
          <button
            onClick={downloadTemplate}
            className="text-sm text-blue-600 hover:text-blue-800 underline"
          >
            📥 Descargar plantilla de ejemplo
          </button>
        </div>
      )}

      {/* Upload */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto"
          disabled={isLoading}
        >
          <DocumentArrowUpIcon className="h-5 w-5" />
          Seleccionar archivo Excel
        </button>
        <p className="text-sm text-gray-500 mt-2">
          Formatos soportados: .xlsx, .xls
        </p>
      </div>

      {/* Errores */}
      {errors.length > 0 && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
            <h4 className="text-sm font-medium text-red-800">Errores encontrados:</h4>
          </div>
          <ul className="text-sm text-red-700 space-y-1">
            {errors.map((error, index) => (
              <li key={index}>• {error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Preview */}
      {showPreview && previewData.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <EyeIcon className="h-5 w-5 text-gray-600" />
              <h4 className="text-sm font-medium text-gray-900">
                Vista previa ({previewData.length} registros)
              </h4>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleImport}
                disabled={errors.length > 0 || importing}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {importing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Importando...
                  </>
                ) : (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    Importar Datos
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setPreviewData([]);
                  setErrors([]);
                  setShowPreview(false);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors flex items-center gap-2"
              >
                <XMarkIcon className="h-4 w-4" />
                Cancelar
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {columns.map(column => (
                    <th key={column.key} className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      {column.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {previewData.slice(0, 5).map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    {columns.map(column => (
                      <td key={column.key} className="px-3 py-2 text-sm text-gray-900">
                        {row[column.key] !== undefined && row[column.key] !== null 
                          ? String(row[column.key]) 
                          : '-'
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {previewData.length > 5 && (
              <p className="text-xs text-gray-500 mt-2 text-center">
                Mostrando 5 de {previewData.length} registros
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
