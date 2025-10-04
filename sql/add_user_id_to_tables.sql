-- Script para agregar user_id a todas las tablas de AutoBoard
-- Ejecutar en el SQL Editor de Supabase

-- 1. Agregar columna user_id a la tabla coches
ALTER TABLE coches 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Agregar columna user_id a la tabla coche_kilometrajes
ALTER TABLE coche_kilometrajes 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 3. Agregar columna user_id a la tabla repostajes
ALTER TABLE repostajes 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 4. Agregar columna user_id a la tabla eventos_coche
ALTER TABLE eventos_coche 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 5. Agregar columna user_id a la tabla tipos_mantenimiento_coche
ALTER TABLE tipos_mantenimiento_coche 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 6. Crear índices para mejorar el rendimiento
CREATE INDEX idx_coches_user_id ON coches(user_id);
CREATE INDEX idx_coche_kilometrajes_user_id ON coche_kilometrajes(user_id);
CREATE INDEX idx_repostajes_user_id ON repostajes(user_id);
CREATE INDEX idx_eventos_coche_user_id ON eventos_coche(user_id);
CREATE INDEX idx_tipos_mantenimiento_coche_user_id ON tipos_mantenimiento_coche(user_id);

-- 7. Crear políticas RLS (Row Level Security) para cada tabla
-- Esto asegura que cada usuario solo vea sus propios datos

-- Política para coches
ALTER TABLE coches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own coches" ON coches
  FOR ALL USING (auth.uid() = user_id);

-- Política para coche_kilometrajes
ALTER TABLE coche_kilometrajes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own kilometrajes" ON coche_kilometrajes
  FOR ALL USING (auth.uid() = user_id);

-- Política para repostajes
ALTER TABLE repostajes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own repostajes" ON repostajes
  FOR ALL USING (auth.uid() = user_id);

-- Política para eventos_coche
ALTER TABLE eventos_coche ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own eventos" ON eventos_coche
  FOR ALL USING (auth.uid() = user_id);

-- Política para tipos_mantenimiento_coche
ALTER TABLE tipos_mantenimiento_coche ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own tipos_mantenimiento" ON tipos_mantenimiento_coche
  FOR ALL USING (auth.uid() = user_id);

-- 8. Crear función para asignar automáticamente el user_id
CREATE OR REPLACE FUNCTION set_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 9. Crear triggers para asignar automáticamente el user_id
CREATE TRIGGER set_coches_user_id
  BEFORE INSERT ON coches
  FOR EACH ROW EXECUTE FUNCTION set_user_id();

CREATE TRIGGER set_coche_kilometrajes_user_id
  BEFORE INSERT ON coche_kilometrajes
  FOR EACH ROW EXECUTE FUNCTION set_user_id();

CREATE TRIGGER set_repostajes_user_id
  BEFORE INSERT ON repostajes
  FOR EACH ROW EXECUTE FUNCTION set_user_id();

CREATE TRIGGER set_eventos_coche_user_id
  BEFORE INSERT ON eventos_coche
  FOR EACH ROW EXECUTE FUNCTION set_user_id();

CREATE TRIGGER set_tipos_mantenimiento_coche_user_id
  BEFORE INSERT ON tipos_mantenimiento_coche
  FOR EACH ROW EXECUTE FUNCTION set_user_id();
