# 🔧 Guía de Configuración: Facturas de Mantenimiento en Supabase

## ❌ Error Actual
```
Error al subir archivo: new row violates row-level security policy
```

**Causas posibles:**
1. ❌ Las políticas de RLS (Row Level Security) no están configuradas
2. ❌ El path del archivo está mal (duplicando el nombre del bucket)
3. ❌ Las políticas del Storage bucket no están configuradas

## ✅ SOLUCIÓN APLICADA

**Se corrigió el path del archivo en el código:**
- ❌ Antes: `facturas_mantenimiento/${userId}/${fileName}` (duplicaba el bucket)
- ✅ Ahora: `${userId}/${fileName}` (correcto)

**Ahora debes configurar las políticas en Supabase.**

---

## 🔍 DIAGNÓSTICO RÁPIDO

**Antes de configurar, ejecuta el diagnóstico:**

1. **Ve a Supabase Dashboard → SQL Editor**
2. **Copia y ejecuta** todo el contenido de `sql/DIAGNOSTICO_FACTURAS.sql`
3. **Revisa los resultados:**
   - ✅ Paso 1: ¿Ves tu user_id y email?
   - ✅ Paso 4: ¿RLS está enabled (true)?
   - ✅ Paso 5: ¿Cuántas políticas hay? (deben ser 4)

**Si el paso 5 devuelve 0 políticas → EJECUTA el paso siguiente**

---

## ✅ Solución Paso a Paso

### PASO 1: Configurar RLS de la TABLA

1. **Ve a Supabase Dashboard**
2. **Abre el SQL Editor** (icono `</>` en el menú lateral)
3. **Click en "+ New Query"**
4. **Copia y pega** el contenido de `sql/CONFIGURAR_RLS_FACTURAS.sql`
5. **Click en "Run"** o presiona `Ctrl+Enter`
6. ✅ Deberías ver: "Success. No rows returned"

**O desde la interfaz:**
1. Ve a **Database → facturas_mantenimiento**
2. Pestaña **"Policies"**
3. Verifica que RLS esté **ENABLED** (toggle en verde)
4. Click en **"New Policy"**
5. Crea estas 4 políticas:

#### Política 1: SELECT (Leer)
- **Policy name:** `Los usuarios solo pueden ver sus propias facturas`
- **Policy command:** `SELECT`
- **Target roles:** `authenticated`
- **USING expression:**
  ```sql
  auth.uid() = user_id
  ```

#### Política 2: INSERT (Insertar)
- **Policy name:** `Los usuarios solo pueden insertar sus propias facturas`
- **Policy command:** `INSERT`
- **Target roles:** `authenticated`
- **WITH CHECK expression:**
  ```sql
  auth.uid() = user_id
  ```

#### Política 3: DELETE (Eliminar)
- **Policy name:** `Los usuarios solo pueden eliminar sus propias facturas`
- **Policy command:** `DELETE`
- **Target roles:** `authenticated`
- **USING expression:**
  ```sql
  auth.uid() = user_id
  ```

#### Política 4: UPDATE (Actualizar)
- **Policy name:** `Los usuarios solo pueden actualizar sus propias facturas`
- **Policy command:** `UPDATE`
- **Target roles:** `authenticated`
- **USING expression:**
  ```sql
  auth.uid() = user_id
  ```
- **WITH CHECK expression:**
  ```sql
  auth.uid() = user_id
  ```

---

### PASO 2: Configurar STORAGE BUCKET

#### Opción A: Con SQL (Recomendado)

1. **Ve a SQL Editor**
2. **Copia y pega** el contenido de `sql/CONFIGURAR_STORAGE_FACTURAS.sql`
3. **Run**

#### Opción B: Desde la Interfaz

1. **Ve a Storage** (icono de carpeta en menú lateral)

2. **Verifica que existe el bucket** `facturas_mantenimiento`
   - Si NO existe, click en **"New bucket"**
   - Name: `facturas_mantenimiento`
   - Public: ✅ **YES**
   - File size limit: `10485760` (10MB)
   - Click "Save"

3. **Configura Políticas del Bucket:**
   - Click en el bucket `facturas_mantenimiento`
   - Ve a pestaña **"Policies"**
   - Click en **"New Policy"**

#### Política Storage 1: Lectura
```
Policy name: Users can read their own invoices
Operation: SELECT
Target roles: authenticated

USING expression:
bucket_id = 'facturas_mantenimiento' AND (storage.foldername(name))[1] = auth.uid()::text
```

#### Política Storage 2: Subida
```
Policy name: Users can upload their own invoices
Operation: INSERT
Target roles: authenticated

WITH CHECK expression:
bucket_id = 'facturas_mantenimiento' AND (storage.foldername(name))[1] = auth.uid()::text
```

#### Política Storage 3: Eliminación
```
Policy name: Users can delete their own invoices
Operation: DELETE
Target roles: authenticated

USING expression:
bucket_id = 'facturas_mantenimiento' AND (storage.foldername(name))[1] = auth.uid()::text
```

---

## 🧪 Verificación

### Verificar Políticas de la Tabla
En SQL Editor, ejecuta:
```sql
SELECT schemaname, tablename, policyname, permissive, cmd
FROM pg_policies
WHERE tablename = 'facturas_mantenimiento';
```

**Deberías ver 4 políticas:** SELECT, INSERT, UPDATE, DELETE

---

### Verificar Políticas del Storage
En SQL Editor, ejecuta:
```sql
SELECT *
FROM pg_policies
WHERE tablename = 'objects'
AND schemaname = 'storage'
AND policyname LIKE '%invoices%';
```

**Deberías ver 3-4 políticas** para el bucket facturas_mantenimiento

---

### Verificar que RLS está habilitado
```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename = 'facturas_mantenimiento';
```

**Resultado esperado:** `rowsecurity = true`

---

## 🐛 Troubleshooting

### Si sigue dando error después de configurar:

#### 1. Verifica que el usuario está autenticado
Agrega un console.log en el código:
```typescript
console.log('User ID:', userId);
```
Debe mostrar un UUID, no `undefined`

#### 2. Verifica la estructura de la tabla
```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'facturas_mantenimiento'
ORDER BY ordinal_position;
```

**Columnas esperadas:**
- `id` → uuid
- `user_id` → uuid
- `nombre` → text
- `archivo_url` → text
- `fecha_subida` → timestamp
- `monto` → numeric
- `comentario` → text

#### 3. Test manual de INSERT
En SQL Editor, prueba insertar manualmente (reemplaza el UUID por tu user_id real):
```sql
INSERT INTO facturas_mantenimiento (user_id, nombre, archivo_url)
VALUES (
  'tu-user-id-aqui',
  'Test Factura',
  'https://ejemplo.com/test.pdf'
);
```

Si da error → Las políticas RLS no están bien
Si funciona → El problema está en el código (userId no se está pasando)

#### 4. Desactivar RLS temporalmente (solo para debug)
```sql
ALTER TABLE facturas_mantenimiento DISABLE ROW LEVEL SECURITY;
```
**⚠️ NO dejes esto en producción, es solo para probar**

Si funciona sin RLS → Confirma que el problema son las políticas
Luego vuelve a habilitar:
```sql
ALTER TABLE facturas_mantenimiento ENABLE ROW LEVEL SECURITY;
```

---

## 📋 Checklist de Configuración

- [ ] **Tabla `facturas_mantenimiento` existe**
- [ ] **RLS está ENABLED en la tabla**
- [ ] **4 políticas creadas en la tabla** (SELECT, INSERT, UPDATE, DELETE)
- [ ] **Bucket `facturas_mantenimiento` existe**
- [ ] **Bucket es PUBLIC**
- [ ] **3 políticas creadas en el Storage** (SELECT, INSERT, DELETE)
- [ ] **Usuario está autenticado** (console.log muestra UUID)

---

## 🚀 Después de Configurar

1. **Refresca la página** en el navegador
2. **Intenta subir una factura**
3. **Deberías ver:**
   - ✅ "Factura subida correctamente"
   - ✅ Aparece en el listado
   - ✅ Botón "Ver" abre el archivo
   - ✅ Botón "Eliminar" funciona

---

## 💡 Explicación Técnica

### ¿Por qué el error?

Cuando **RLS está habilitado** pero **no hay políticas** (o están mal configuradas), Supabase:
- ❌ **Rechaza** todas las operaciones por defecto
- ✅ Solo permite operaciones que cumplan con las políticas

### La política de INSERT necesita:
```sql
WITH CHECK (auth.uid() = user_id)
```

Esto verifica que el `user_id` que intentas insertar **coincida con el usuario autenticado** (`auth.uid()`).

### El código hace:
```typescript
.insert({
  user_id: userId,  // ← Debe coincidir con auth.uid()
  nombre: formData.nombre,
  // ...
})
```

Si `userId` está correctamente poblado desde `useCurrentUser()`, y las políticas están bien, **debería funcionar**.

---

## 📞 Si Sigue Sin Funcionar

Ejecuta este query en SQL Editor para ver qué está pasando:
```sql
-- Ver el user_id actual de tu sesión
SELECT auth.uid() as mi_user_id;

-- Ver todas las facturas (sin RLS, como admin)
SELECT id, user_id, nombre, fecha_subida
FROM facturas_mantenimiento;

-- Ver si RLS está habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'facturas_mantenimiento';

-- Ver todas las políticas
SELECT * FROM pg_policies 
WHERE tablename = 'facturas_mantenimiento';
```

Mándame los resultados y te ayudo a diagnosticar el problema específico.

---

**Archivos de referencia:**
- `sql/CONFIGURAR_RLS_FACTURAS.sql` → Políticas de la tabla
- `sql/CONFIGURAR_STORAGE_FACTURAS.sql` → Políticas del storage
- `sql/facturas_mantenimiento_reference.sql` → Estructura completa

