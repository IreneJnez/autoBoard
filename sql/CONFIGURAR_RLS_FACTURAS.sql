-- ============================================
-- CONFIGURACIÓN RLS PARA FACTURAS_MANTENIMIENTO
-- ============================================
-- Ejecuta este script en Supabase SQL Editor
-- Dashboard > SQL Editor > New Query > Pega y ejecuta

-- 1. Habilitar RLS (si no está habilitado)
ALTER TABLE facturas_mantenimiento ENABLE ROW LEVEL SECURITY;

-- 2. ELIMINAR políticas existentes (si las hay)
DROP POLICY IF EXISTS "Los usuarios solo pueden ver sus propias facturas" ON facturas_mantenimiento;
DROP POLICY IF EXISTS "Los usuarios solo pueden insertar sus propias facturas" ON facturas_mantenimiento;
DROP POLICY IF EXISTS "Los usuarios solo pueden eliminar sus propias facturas" ON facturas_mantenimiento;
DROP POLICY IF EXISTS "Los usuarios solo pueden actualizar sus propias facturas" ON facturas_mantenimiento;

-- 3. CREAR políticas correctas

-- Política SELECT: Ver solo sus propias facturas
CREATE POLICY "Los usuarios solo pueden ver sus propias facturas"
  ON facturas_mantenimiento
  FOR SELECT
  USING (auth.uid() = user_id);

-- Política INSERT: Solo pueden insertar con su propio user_id
CREATE POLICY "Los usuarios solo pueden insertar sus propias facturas"
  ON facturas_mantenimiento
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Política DELETE: Solo pueden eliminar sus propias facturas
CREATE POLICY "Los usuarios solo pueden eliminar sus propias facturas"
  ON facturas_mantenimiento
  FOR DELETE
  USING (auth.uid() = user_id);

-- Política UPDATE: Solo pueden actualizar sus propias facturas
CREATE POLICY "Los usuarios solo pueden actualizar sus propias facturas"
  ON facturas_mantenimiento
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ✅ Verificar que las políticas se crearon correctamente
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'facturas_mantenimiento';

