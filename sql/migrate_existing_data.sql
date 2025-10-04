-- Script para migrar datos existentes a un usuario específico
-- IMPORTANTE: Reemplaza 'TU_USER_ID_AQUI' con el ID real de tu usuario de Google

-- 1. Obtener tu user_id de Google
-- Ve a Supabase Dashboard > Authentication > Users
-- Copia el ID del usuario que quieres que tenga todos los datos existentes

-- 2. Asignar todos los datos existentes a tu usuario
-- (Reemplaza 'TU_USER_ID_AQUI' con tu ID real)

-- Migrar coches
UPDATE coches 
SET user_id = 'TU_USER_ID_AQUI' 
WHERE user_id IS NULL;

-- Migrar kilometrajes
UPDATE coche_kilometrajes 
SET user_id = 'TU_USER_ID_AQUI' 
WHERE user_id IS NULL;

-- Migrar repostajes
UPDATE repostajes 
SET user_id = 'TU_USER_ID_AQUI' 
WHERE user_id IS NULL;

-- Migrar eventos
UPDATE eventos_coche 
SET user_id = 'TU_USER_ID_AQUI' 
WHERE user_id IS NULL;

-- Migrar tipos de mantenimiento
UPDATE tipos_mantenimiento_coche 
SET user_id = 'TU_USER_ID_AQUI' 
WHERE user_id IS NULL;

-- 3. Verificar que todos los datos tienen user_id
SELECT 
  'coches' as tabla,
  COUNT(*) as total,
  COUNT(user_id) as con_user_id,
  COUNT(*) - COUNT(user_id) as sin_user_id
FROM coches
UNION ALL
SELECT 
  'coche_kilometrajes' as tabla,
  COUNT(*) as total,
  COUNT(user_id) as con_user_id,
  COUNT(*) - COUNT(user_id) as sin_user_id
FROM coche_kilometrajes
UNION ALL
SELECT 
  'repostajes' as tabla,
  COUNT(*) as total,
  COUNT(user_id) as con_user_id,
  COUNT(*) - COUNT(user_id) as sin_user_id
FROM repostajes
UNION ALL
SELECT 
  'eventos_coche' as tabla,
  COUNT(*) as total,
  COUNT(user_id) as con_user_id,
  COUNT(*) - COUNT(user_id) as sin_user_id
FROM eventos_coche
UNION ALL
SELECT 
  'tipos_mantenimiento_coche' as tabla,
  COUNT(*) as total,
  COUNT(user_id) as con_user_id,
  COUNT(*) - COUNT(user_id) as sin_user_id
FROM tipos_mantenimiento_coche;
