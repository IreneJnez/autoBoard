# 🔄 Migración de Datos por Usuario - AutoBoard

## 🎯 **Objetivo**
Adaptar todos los datos existentes para que cada usuario de Google vea solo sus propios datos.

## 📋 **Pasos de Implementación**

### **Paso 1: Ejecutar Scripts SQL en Supabase**

#### **1.1 Modificar Estructura de Tablas**
1. Ve a **Supabase Dashboard** → **SQL Editor**
2. Ejecuta el script: `sql/add_user_id_to_tables.sql`
3. Este script:
   - Agrega columna `user_id` a todas las tablas
   - Crea índices para mejor rendimiento
   - Habilita Row Level Security (RLS)
   - Crea políticas de seguridad
   - Crea triggers para asignar automáticamente el `user_id`

#### **1.2 Migrar Datos Existentes**
1. Ve a **Supabase Dashboard** → **Authentication** → **Users**
2. Copia el **ID** de tu usuario de Google
3. Edita el archivo `sql/migrate_existing_data.sql`
4. Reemplaza `'TU_USER_ID_AQUI'` con tu ID real
5. Ejecuta el script en **SQL Editor**

### **Paso 2: Verificar la Migración**

Ejecuta esta consulta para verificar que todo esté correcto:

```sql
-- Verificar que todos los datos tienen user_id
SELECT 
  'coches' as tabla,
  COUNT(*) as total,
  COUNT(user_id) as con_user_id
FROM coches
UNION ALL
SELECT 
  'repostajes' as tabla,
  COUNT(*) as total,
  COUNT(user_id) as con_user_id
FROM repostajes;
```

### **Paso 3: Probar el Sistema**

1. **Inicia sesión** con tu cuenta de Google
2. **Verifica** que ves todos tus datos existentes
3. **Crea un nuevo vehículo** - debería asignarse automáticamente a tu usuario
4. **Prueba con otra cuenta** de Google - debería ver datos vacíos

## 🔒 **Seguridad Implementada**

### **Row Level Security (RLS)**
- Cada tabla tiene políticas que solo permiten ver datos del usuario actual
- Los usuarios no pueden acceder a datos de otros usuarios
- Los triggers asignan automáticamente el `user_id` en nuevas inserciones

### **Políticas de Seguridad**
```sql
-- Ejemplo de política para coches
CREATE POLICY "Users can only see their own coches" ON coches
  FOR ALL USING (auth.uid() = user_id);
```

## 📊 **Tablas Modificadas**

| Tabla | Descripción | user_id |
|-------|-------------|---------|
| `coches` | Vehículos | ✅ |
| `coche_kilometrajes` | Kilometrajes | ✅ |
| `repostajes` | Repostajes | ✅ |
| `eventos_coche` | Eventos de mantenimiento | ✅ |
| `tipos_mantenimiento_coche` | Tipos de mantenimiento | ✅ |

## 🧪 **Testing**

### **Escenario 1: Usuario Existente**
- ✅ Debe ver todos sus datos existentes
- ✅ Debe poder crear nuevos datos
- ✅ Los nuevos datos deben asignarse automáticamente

### **Escenario 2: Usuario Nuevo**
- ✅ Debe ver datos vacíos inicialmente
- ✅ Debe poder crear sus propios datos
- ✅ No debe ver datos de otros usuarios

### **Escenario 3: Múltiples Usuarios**
- ✅ Cada usuario debe ver solo sus datos
- ✅ No debe haber mezcla de datos entre usuarios

## 🚨 **Importante**

### **Antes de la Migración**
- **Haz backup** de tu base de datos
- **Prueba en desarrollo** antes de producción

### **Después de la Migración**
- **Verifica** que todos los datos están asignados correctamente
- **Prueba** con múltiples usuarios
- **Monitorea** el rendimiento de las consultas

## 🔧 **Solución de Problemas**

### **Error: "user_id is null"**
- Verifica que ejecutaste el script de migración
- Asegúrate de usar el ID correcto de tu usuario

### **Error: "RLS policy violation"**
- Verifica que las políticas RLS están activas
- Asegúrate de que el usuario está autenticado

### **Datos no aparecen**
- Verifica que el `user_id` coincide con tu usuario actual
- Revisa la consola del navegador para errores

## 📞 **Soporte**

Si tienes problemas:
1. Revisa los logs de Supabase
2. Verifica la consola del navegador
3. Asegúrate de que todos los scripts se ejecutaron correctamente

¡Una vez completada la migración, cada usuario tendrá su propio espacio de datos completamente aislado! 🎉
