-- ============================================
-- CONFIGURACIÓN STORAGE PARA FACTURAS_MANTENIMIENTO
-- ============================================
-- Ejecuta este script en Supabase SQL Editor
-- O configura manualmente desde Dashboard > Storage

-- IMPORTANTE: Primero crea el bucket si no existe
-- Dashboard > Storage > Create a new bucket
-- Nombre: facturas_mantenimiento
-- Public: ✅ YES (para URLs públicas)
-- File size limit: 10485760 (10MB recomendado)
-- Allowed MIME types: (opcional, dejar vacío para permitir todos)

-- ============================================
-- POLÍTICAS DEL STORAGE BUCKET
-- ============================================

-- 1. ELIMINAR políticas existentes del bucket (si las hay)
DROP POLICY IF EXISTS "Users can read their own invoices" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own invoices" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own invoices" ON storage.objects;

-- 2. CREAR políticas correctas para el bucket

-- Política SELECT: Usuarios pueden ver sus propios archivos
CREATE POLICY "Users can read their own invoices"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'facturas_mantenimiento' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Política INSERT: Usuarios pueden subir a su propia carpeta
CREATE POLICY "Users can upload their own invoices"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'facturas_mantenimiento' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Política DELETE: Usuarios pueden eliminar sus propios archivos
CREATE POLICY "Users can delete their own invoices"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'facturas_mantenimiento' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Política UPDATE: Usuarios pueden actualizar sus propios archivos
CREATE POLICY "Users can update their own invoices"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'facturas_mantenimiento' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'facturas_mantenimiento' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ✅ Verificar que las políticas se crearon correctamente
SELECT *
FROM pg_policies
WHERE tablename = 'objects'
AND schemaname = 'storage'
AND policyname LIKE '%invoices%';

-- ============================================
-- ALTERNATIVA: Configuración Manual desde Dashboard
-- ============================================
-- Si prefieres configurarlo desde la interfaz:
-- 1. Ve a Dashboard > Storage > facturas_mantenimiento > Policies
-- 2. Click en "New Policy"
-- 3. Para cada operación (SELECT, INSERT, DELETE):
--
--    Policy name: Users can [read/upload/delete] their own invoices
--    Policy command: SELECT / INSERT / DELETE
--    Target roles: authenticated
--    USING expression (para SELECT y DELETE):
--      bucket_id = 'facturas_mantenimiento' AND (storage.foldername(name))[1] = auth.uid()::text
--
--    WITH CHECK expression (para INSERT):
--      bucket_id = 'facturas_mantenimiento' AND (storage.foldername(name))[1] = auth.uid()::text

