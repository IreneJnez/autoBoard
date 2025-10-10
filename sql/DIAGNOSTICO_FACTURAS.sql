-- ============================================
-- DIAGNÓSTICO: Facturas de Mantenimiento
-- ============================================
-- Ejecuta este script para verificar la configuración

-- 1. Ver tu USER ID actual (el que está autenticado)
SELECT 
  auth.uid() as mi_user_id,
  auth.email() as mi_email;

-- 2. Verificar que la tabla existe
SELECT 
  table_name, 
  table_type
FROM information_schema.tables
WHERE table_name = 'facturas_mantenimiento';

-- 3. Ver columnas de la tabla
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'facturas_mantenimiento'
ORDER BY ordinal_position;

-- 4. Verificar que RLS está habilitado
SELECT 
  tablename, 
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename = 'facturas_mantenimiento';

-- 5. Ver TODAS las políticas de la tabla
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'facturas_mantenimiento';

-- 6. Ver políticas del Storage
SELECT 
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'objects'
  AND schemaname = 'storage'
  AND (qual LIKE '%facturas_mantenimiento%' OR with_check LIKE '%facturas_mantenimiento%');

-- 7. Intentar INSERT manual (REEMPLAZA el user_id con el tuyo del paso 1)
-- Copia tu user_id del resultado del paso 1 y reemplázalo aquí:
-- INSERT INTO facturas_mantenimiento (user_id, nombre, archivo_url)
-- VALUES (
--   'TU_USER_ID_AQUI',
--   'Test Manual',
--   'https://ejemplo.com/test.pdf'
-- );

-- Si el INSERT manual funciona → el problema está en el código del frontend
-- Si el INSERT manual falla → el problema está en las políticas RLS

-- ============================================
-- RESULTADOS ESPERADOS
-- ============================================
-- Paso 1: Debe devolver tu UUID y email
-- Paso 2: Debe devolver 1 fila con 'facturas_mantenimiento'
-- Paso 3: Debe devolver 7 columnas (id, user_id, nombre, archivo_url, fecha_subida, monto, comentario)
-- Paso 4: Debe devolver rls_enabled = true
-- Paso 5: Debe devolver 4 políticas (SELECT, INSERT, UPDATE, DELETE)
-- Paso 6: Debe devolver 3-4 políticas del storage

