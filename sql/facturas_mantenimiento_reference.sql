-- ============================================
-- REFERENCIA: Tabla facturas_mantenimiento
-- ============================================
-- Este archivo es SOLO REFERENCIA para verificar que 
-- la tabla existe correctamente en Supabase.
-- NO ejecutes este script si la tabla ya existe.

-- Estructura esperada de la tabla
CREATE TABLE IF NOT EXISTS facturas_mantenimiento (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  archivo_url TEXT NOT NULL,
  fecha_subida TIMESTAMP DEFAULT NOW(),
  monto NUMERIC,
  comentario TEXT
);

-- Índices recomendados
CREATE INDEX IF NOT EXISTS idx_facturas_mantenimiento_user_id 
  ON facturas_mantenimiento(user_id);

CREATE INDEX IF NOT EXISTS idx_facturas_mantenimiento_fecha_subida 
  ON facturas_mantenimiento(fecha_subida DESC);

-- Row Level Security (RLS)
ALTER TABLE facturas_mantenimiento ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
DROP POLICY IF EXISTS "Los usuarios solo pueden ver sus propias facturas" ON facturas_mantenimiento;
CREATE POLICY "Los usuarios solo pueden ver sus propias facturas"
  ON facturas_mantenimiento
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Los usuarios solo pueden insertar sus propias facturas" ON facturas_mantenimiento;
CREATE POLICY "Los usuarios solo pueden insertar sus propias facturas"
  ON facturas_mantenimiento
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Los usuarios solo pueden eliminar sus propias facturas" ON facturas_mantenimiento;
CREATE POLICY "Los usuarios solo pueden eliminar sus propias facturas"
  ON facturas_mantenimiento
  FOR DELETE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Los usuarios solo pueden actualizar sus propias facturas" ON facturas_mantenimiento;
CREATE POLICY "Los usuarios solo pueden actualizar sus propias facturas"
  ON facturas_mantenimiento
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- CONFIGURACIÓN DEL BUCKET DE STORAGE
-- ============================================
-- Verifica en Supabase Storage que exista el bucket:
-- Nombre: facturas_mantenimiento
-- Public: true (para generar URLs públicas)
-- File size limit: 10MB (recomendado)
-- Allowed MIME types: 
--   - application/pdf
--   - image/jpeg
--   - image/png
--   - application/msword
--   - application/vnd.openxmlformats-officedocument.wordprocessingml.document

-- Políticas del Bucket (en Supabase Dashboard > Storage > Policies):
-- 1. SELECT (read): auth.uid() = user_id from path
-- 2. INSERT (upload): auth.uid() = user_id from path
-- 3. DELETE (remove): auth.uid() = user_id from path

-- NOTA: La estructura del path dentro del bucket es:
-- {user_id}/{timestamp}_{nombre_archivo}.{extension}
-- NO incluir el nombre del bucket en el path al hacer .upload()
-- Ejemplo: 09e6d6fb-5a6f-43ea-8f15-d7693dfac7bc/1760117121498_factura.pdf

-- Ejemplo de política de lectura para el bucket:
-- CREATE POLICY "Users can read their own invoices"
-- ON storage.objects FOR SELECT
-- USING (bucket_id = 'facturas_mantenimiento' AND 
--        (storage.foldername(name))[1] = auth.uid()::text);

-- Ejemplo de política de escritura para el bucket:
-- CREATE POLICY "Users can upload their own invoices"
-- ON storage.objects FOR INSERT
-- WITH CHECK (bucket_id = 'facturas_mantenimiento' AND 
--             (storage.foldername(name))[1] = auth.uid()::text);

-- Ejemplo de política de eliminación para el bucket:
-- CREATE POLICY "Users can delete their own invoices"
-- ON storage.objects FOR DELETE
-- USING (bucket_id = 'facturas_mantenimiento' AND 
--        (storage.foldername(name))[1] = auth.uid()::text);

