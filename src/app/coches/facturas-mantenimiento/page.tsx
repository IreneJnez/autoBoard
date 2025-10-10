"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  TrashIcon,
  DocumentArrowUpIcon,
  DocumentTextIcon,
  CalendarIcon,
  BanknotesIcon,
  ChatBubbleLeftIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { FacturaMantenimiento } from "@/lib/types";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function FacturasMantenimientoPage() {
  const { userId } = useCurrentUser();
  const [facturas, setFacturas] = useState<FacturaMantenimiento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [viewingFactura, setViewingFactura] = useState<FacturaMantenimiento | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: string; nombre: string }>({ 
    show: false, 
    id: '', 
    nombre: '' 
  });
  const [formData, setFormData] = useState({
    nombre: "",
    monto: "",
    comentario: "",
    archivo: null as File | null
  });

  // Cargar facturas del usuario
  useEffect(() => {
    const fetchFacturas = async () => {
      if (!userId) return;

      setIsLoading(true);
      const { data, error } = await supabase
        .from("facturas_mantenimiento")
        .select("*")
        .eq("user_id", userId)
        .order("fecha_subida", { ascending: false });

      if (error) {
        console.error("Error al cargar facturas:", error);
        alert("Error al cargar facturas: " + error.message);
      } else {
        setFacturas(data || []);
      }
      setIsLoading(false);
    };

    fetchFacturas();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.archivo) {
      alert("Por favor selecciona un archivo");
      return;
    }

    if (!userId) {
      alert("Usuario no autenticado");
      return;
    }

    setIsUploading(true);

    try {
      // DEBUG: Verificar userId
      console.log('🔍 DEBUG - userId:', userId);
      
      // Verificar sesión actual
      const { data: { session } } = await supabase.auth.getSession();
      console.log('🔍 DEBUG - session.user.id:', session?.user?.id);
      console.log('🔍 DEBUG - ¿Coinciden?', userId === session?.user?.id);

      // 1. Subir archivo al bucket
      const fileExt = formData.archivo.name.split('.').pop();
      const fileName = `${Date.now()}_${formData.nombre.replace(/[^a-z0-9]/gi, '_')}.${fileExt}`;
      const filePath = `${userId}/${fileName}`;  // ← SIN nombre del bucket en el path

      console.log('📤 DEBUG - Subiendo a:', filePath);

      const { error: uploadError } = await supabase.storage
        .from('facturas_mantenimiento')
        .upload(filePath, formData.archivo);

      if (uploadError) {
        console.error('❌ Error en upload:', uploadError);
        throw new Error("Error al subir archivo: " + uploadError.message);
      }

      console.log('✅ Archivo subido correctamente');

      // 2. Obtener URL pública del archivo
      const { data: urlData } = supabase.storage
        .from('facturas_mantenimiento')
        .getPublicUrl(filePath);

      console.log('🔗 URL pública:', urlData.publicUrl);

      // 3. Insertar registro en la tabla
      const dataToInsert = {
        user_id: userId,
        nombre: formData.nombre,
        archivo_url: urlData.publicUrl,
        monto: formData.monto ? parseFloat(formData.monto) : null,
        comentario: formData.comentario || null
      };

      console.log('💾 DEBUG - Datos a insertar:', dataToInsert);

      const { data: insertData, error: insertError } = await supabase
        .from("facturas_mantenimiento")
        .insert(dataToInsert)
        .select();

      if (insertError) {
        console.error('❌ Error en insert:', insertError);
        console.error('❌ Detalles del error:', JSON.stringify(insertError, null, 2));
        throw new Error("Error al guardar factura: " + insertError.message);
      }

      console.log('✅ Registro insertado:', insertData);

      // 4. Recargar facturas
      const { data: facturasData } = await supabase
        .from("facturas_mantenimiento")
        .select("*")
        .eq("user_id", userId)
        .order("fecha_subida", { ascending: false });

      setFacturas(facturasData || []);

      // 5. Limpiar formulario
      setFormData({
        nombre: "",
        monto: "",
        comentario: "",
        archivo: null
      });
      
      // Limpiar input file
      const fileInput = document.getElementById('archivo') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      setShowForm(false);
      alert("✓ Factura subida correctamente");

    } catch (error: any) {
      console.error("Error al subir factura:", error);
      alert(error.message || "Error al subir factura");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteClick = (factura: FacturaMantenimiento) => {
    setDeleteConfirm({
      show: true,
      id: factura.id,
      nombre: factura.nombre
    });
  };

  const handleDeleteConfirm = async () => {
    if (!userId) return;

    const factura = facturas.find(f => f.id === deleteConfirm.id);
    if (!factura) return;

    try {
      // 1. Extraer path del archivo desde la URL
      const url = new URL(factura.archivo_url);
      const pathMatch = url.pathname.match(/\/storage\/v1\/object\/public\/facturas_mantenimiento\/(.+)/);
      
      if (pathMatch) {
        const filePath = pathMatch[1];
        
        // 2. Eliminar archivo del storage
        const { error: storageError } = await supabase.storage
          .from('facturas_mantenimiento')
          .remove([filePath]);

        if (storageError) {
          console.error("Error al eliminar archivo:", storageError);
        }
      }

      // 3. Eliminar registro de la tabla
      const { error: deleteError } = await supabase
        .from("facturas_mantenimiento")
        .delete()
        .eq("id", deleteConfirm.id)
        .eq("user_id", userId);

      if (deleteError) {
        throw new Error("Error al eliminar factura: " + deleteError.message);
      }

      // 4. Actualizar lista local
      setFacturas(facturas.filter(f => f.id !== deleteConfirm.id));
      alert("✓ Factura eliminada correctamente");

    } catch (error: any) {
      console.error("Error al eliminar factura:", error);
      alert(error.message || "Error al eliminar factura");
    }

    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, id: '', nombre: '' });
  };

  const handleCancel = () => {
    setFormData({
      nombre: "",
      monto: "",
      comentario: "",
      archivo: null
    });
    setShowForm(false);
    
    // Limpiar input file
    const fileInput = document.getElementById('archivo') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(num);
  };

  const getFileType = (url: string): 'image' | 'pdf' | 'other' => {
    const extension = url.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
      return 'image';
    }
    if (extension === 'pdf') {
      return 'pdf';
    }
    return 'other';
  };

  const handleViewFactura = (factura: FacturaMantenimiento) => {
    setViewingFactura(factura);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Facturas de Mantenimiento</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Gestiona tus facturas y documentos de mantenimiento</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl w-full sm:w-auto"
            >
              <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-sm sm:text-base">Agregar Factura</span>
            </button>
          </div>
        </div>

        {/* Formulario Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
                    <DocumentArrowUpIcon className="h-6 w-6 text-blue-600" />
                    Subir Nueva Factura
                  </h2>
                  <button
                    onClick={handleCancel}
                    className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                  >
                    <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre de la Factura *
                    </label>
                    <input
                      type="text"
                      id="nombre"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Ej: Cambio de aceite - Taller Mecánico"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="monto" className="block text-sm font-medium text-gray-700 mb-2">
                      Monto (opcional)
                    </label>
                    <input
                      type="number"
                      id="monto"
                      value={formData.monto}
                      onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="archivo" className="block text-sm font-medium text-gray-700 mb-2">
                    Archivo *
                  </label>
                  <input
                    type="file"
                    id="archivo"
                    onChange={(e) => setFormData({ ...formData, archivo: e.target.files?.[0] || null })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Formatos permitidos: PDF, JPG, PNG, DOC, DOCX</p>
                </div>

                <div>
                  <label htmlFor="comentario" className="block text-sm font-medium text-gray-700 mb-2">
                    Comentario (opcional)
                  </label>
                  <textarea
                    id="comentario"
                    value={formData.comentario}
                    onChange={(e) => setFormData({ ...formData, comentario: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    rows={3}
                    placeholder="Notas adicionales sobre esta factura..."
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center gap-2 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                  >
                    {isUploading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Subiendo...
                      </>
                    ) : (
                      <>
                        <PlusIcon className="h-5 w-5" />
                        Subir Factura
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Listado de Facturas */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <DocumentTextIcon className="h-6 w-6 text-gray-600" />
              Facturas Registradas ({facturas.length})
            </h3>
          </div>

          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Cargando facturas...</p>
            </div>
          ) : facturas.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <DocumentTextIcon className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-300 mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No hay facturas registradas</h3>
              <p className="text-sm sm:text-base text-gray-500 mb-6">
                Comienza agregando tu primera factura de mantenimiento.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center gap-2 mx-auto text-sm sm:text-base"
              >
                <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                Agregar Factura
              </button>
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
                        Fecha de Subida
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Monto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Comentario
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {facturas.map((factura) => (
                      <tr key={factura.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <DocumentTextIcon className="h-5 w-5 text-blue-600 flex-shrink-0" />
                            <span className="truncate">{factura.nombre}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4 text-gray-400" />
                            {new Date(factura.fecha_subida).toLocaleDateString('es-ES')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {factura.monto ? (
                            <span className="font-semibold text-green-600">
                              {formatCurrency(factura.monto)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {factura.comentario ? (
                            <span className="line-clamp-2">{factura.comentario}</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleViewFactura(factura)}
                              className="text-blue-600 hover:text-blue-900 px-3 py-1 rounded hover:bg-blue-50 transition-colors font-medium"
                            >
                              Ver
                            </button>
                            <button
                              onClick={() => handleDeleteClick(factura)}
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

              {/* Mobile Cards */}
              <div className="lg:hidden p-4 space-y-4">
                {facturas.map((factura) => (
                  <div 
                    key={factura.id} 
                    className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-base font-semibold text-gray-900 flex items-center gap-2 mb-2">
                          <DocumentTextIcon className="h-5 w-5 text-blue-600 flex-shrink-0" />
                          <span className="truncate">{factura.nombre}</span>
                        </h4>
                      </div>
                      <div className="flex gap-1 ml-2">
                        <button
                          onClick={() => handleViewFactura(factura)}
                          className="text-blue-600 hover:text-blue-900 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                        >
                          Ver
                        </button>
                        <button
                          onClick={() => handleDeleteClick(factura)}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-colors"
                          title="Eliminar"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <CalendarIcon className="h-4 w-4 flex-shrink-0" />
                        <span>{new Date(factura.fecha_subida).toLocaleDateString('es-ES')}</span>
                      </div>
                      
                      {factura.monto && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <BanknotesIcon className="h-4 w-4 flex-shrink-0" />
                          <span className="font-semibold text-green-600">
                            {formatCurrency(factura.monto)}
                          </span>
                        </div>
                      )}
                      
                      {factura.comentario && (
                        <div className="flex items-start gap-2 text-gray-600">
                          <ChatBubbleLeftIcon className="h-4 w-4 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{factura.comentario}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Info */}
        <div className="mt-6 sm:mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-blue-900 mb-2">💡 Gestión de Facturas</h3>
          <p className="text-sm sm:text-base text-blue-800 mb-3">
            Mantén organizadas todas tus facturas de mantenimiento en un solo lugar:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-blue-800">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Documentación completa:</strong> Guarda todas tus facturas de forma segura</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Acceso rápido:</strong> Visualiza o descarga tus facturas cuando las necesites</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Control de gastos:</strong> Registra el monto para llevar un control detallado</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Historial completo:</strong> Todas tus facturas ordenadas por fecha</span>
            </div>
          </div>
        </div>

        {/* Modal de Vista de Archivo */}
        {viewingFactura && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col">
              {/* Header del Modal */}
              <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
                    {viewingFactura.nombre}
                  </h2>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="h-4 w-4" />
                      <span>{new Date(viewingFactura.fecha_subida).toLocaleDateString('es-ES')}</span>
                    </div>
                    {viewingFactura.monto && (
                      <div className="flex items-center gap-1">
                        <BanknotesIcon className="h-4 w-4" />
                        <span className="font-semibold text-green-600">
                          {formatCurrency(viewingFactura.monto)}
                        </span>
                      </div>
                    )}
                  </div>
                  {viewingFactura.comentario && (
                    <p className="text-sm text-gray-600 mt-2">{viewingFactura.comentario}</p>
                  )}
                </div>
                <button
                  onClick={() => setViewingFactura(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-2 ml-4"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              {/* Contenido del Archivo */}
              <div className="flex-1 overflow-hidden bg-gray-100 p-4">
                {getFileType(viewingFactura.archivo_url) === 'image' && (
                  <div className="h-full flex items-center justify-center">
                    <img
                      src={viewingFactura.archivo_url}
                      alt={viewingFactura.nombre}
                      className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                    />
                  </div>
                )}

                {getFileType(viewingFactura.archivo_url) === 'pdf' && (
                  <iframe
                    src={viewingFactura.archivo_url}
                    className="w-full h-full rounded-lg shadow-lg border-0"
                    title={viewingFactura.nombre}
                  />
                )}

                {getFileType(viewingFactura.archivo_url) === 'other' && (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <DocumentTextIcon className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                      <p className="text-gray-600 mb-4">
                        No se puede previsualizar este tipo de archivo
                      </p>
                      <a
                        href={viewingFactura.archivo_url}
                        download
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 inline-flex items-center gap-2"
                      >
                        <DocumentArrowUpIcon className="h-5 w-5" />
                        Descargar Archivo
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer con acciones */}
              <div className="p-4 sm:p-6 border-t border-gray-200 bg-gray-50 flex items-center justify-between flex-shrink-0">
                <a
                  href={viewingFactura.archivo_url}
                  download
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-2"
                >
                  <DocumentArrowUpIcon className="h-4 w-4" />
                  Descargar
                </a>
                <button
                  onClick={() => setViewingFactura(null)}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Diálogo de Confirmación */}
        <ConfirmDialog
          isOpen={deleteConfirm.show}
          title="Eliminar Factura"
          message={`¿Estás seguro de que quieres eliminar la factura "${deleteConfirm.nombre}"?\n\nSe eliminará el archivo y el registro. Esta acción no se puede deshacer.`}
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

