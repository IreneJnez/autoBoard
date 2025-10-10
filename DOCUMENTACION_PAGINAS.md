# 📋 Documentación Completa de Páginas - AutoBoard

## Estructura de Navegación

```
/ (root)                          → Página de login con Google OAuth
└── /dashboard                    → Dashboard principal con resumen
    ├── /coches/gestion           → CRUD completo de vehículos
    ├── /coches/kilometraje       → Gestión de kilometraje con gráficos
    ├── /coches/facturas-mantenimiento → Gestión de facturas con visor integrado
    ├── /coches/eventos           → Mantenimientos y reparaciones (EN DESARROLLO)
    ├── /coches/tipos-mantenimiento → Catálogo de tipos de mantenimiento (EN DESARROLLO)
    ├── /repostajes                → Lista y análisis de repostajes
    │   └── /repostajes/agregar    → Formulario para agregar repostajes
    ├── /vehiculos/explorar        → Explorador de vehículos con API externa
    └── /autos/automatizaciones    → Automatizaciones y recordatorios (DEMO)
```

---

## 📄 1. Página Principal / Login

**Ruta:** `/src/app/page.tsx`

### Propósito
Página de bienvenida y autenticación con Google OAuth para acceder a la aplicación.

### Funcionalidades
- Pantalla dividida con información de bienvenida
- Botón de "Iniciar Sesión con Google"
- Redirección automática al dashboard si el usuario ya está autenticado
- Diseño responsive con panel izquierdo informativo (desktop) y formulario derecho

### Dependencias
- **Context:** `AuthContext` (manejo de autenticación)
- **Components:** `AutoBoardLogo`
- **Hook de navegación:** `useRouter`, `useEffect`

### Tablas DB
- Ninguna directamente (usa Supabase Auth)

### Características Especiales
- Gestión completa de estados de carga
- Auto-redirección si el usuario ya está logueado
- Diseño mobile-first con animaciones
- Información de características en panel izquierdo

---

## 📊 2. Dashboard Principal

**Ruta:** `/src/app/dashboard/page.tsx`

### Propósito
Panel principal con resumen general del sistema, estadísticas y accesos rápidos.

### Funcionalidades
- **Resumen de vehículos:** Número total y estado
- **Último kilometraje:** Por cada vehículo
- **Estadísticas de repostajes:** Total gastado, último repostaje
- **Mantenimientos próximos:** Alertas de mantenimientos pendientes
- **Accesos rápidos:** Botones a las principales secciones
- **Gráfico de consumo:** Evolución del gasto en combustible

### Dependencias
- **Hook:** `useCurrentUser` (obtener ID del usuario actual)
- **Components:** `AutoBoardLogo`, gráficos inline
- **Tables:** `coches`, `coche_kilometrajes`, `repostajes`, `eventos_coche`

### Operaciones CRUD
- **SELECT (Read):**
  - Coches del usuario
  - Último kilometraje por vehículo
  - Repostajes del mes actual
  - Próximos mantenimientos

### Características Especiales
- Cálculos en tiempo real de métricas
- Gráficos SVG personalizados
- Sistema de alertas para mantenimientos vencidos
- Responsive con tarjetas adaptables
- Estado de carga con animaciones

---

## 🚗 3. Gestión de Vehículos

**Ruta:** `/src/app/coches/gestion/page.tsx`

### Propósito
CRUD completo para gestionar la flota de vehículos del usuario.

### Funcionalidades
- **Listar vehículos:** Tabla/cards con todos los vehículos
- **Agregar vehículo:** Formulario modal con validaciones
- **Editar vehículo:** Modificar datos existentes
- **Eliminar vehículo:** Con confirmación y advertencia de datos relacionados
- **Búsqueda y filtrado:** Por nombre, marca, modelo
- **Vista responsive:** Tabla desktop, cards móvil

### Dependencias
- **Components:** `ConfirmDialog`
- **Tables:** `coches`
- **Icons:** Heroicons

### Operaciones CRUD
- **CREATE:** Insertar nuevo vehículo
- **READ:** Listar todos los vehículos del usuario ordenados por nombre
- **UPDATE:** Actualizar datos de vehículo existente
- **DELETE:** Eliminar vehículo (cascade: elimina kilometrajes, repostajes, eventos)

### Estructura de Datos (tabla `coches`)
```typescript
{
  id: string (uuid)
  user_id: string (referencia a auth.users)
  nombre: string (requerido)
  marca?: string
  modelo?: string
  anio?: number
  matricula?: string
  km_inicial: number (requerido)
  km_actual?: number
  created_at: timestamp
}
```

### Características Especiales
- Validación de datos en frontend
- Modal de confirmación customizado
- Formateo de números con separadores
- Información contextual sobre beneficios de registrar vehículos

---

## 📏 4. Gestión de Kilometraje

**Ruta:** `/src/app/coches/kilometraje/page.tsx`

### Propósito
Registrar y analizar el kilometraje de cada vehículo con gráficos y predicciones.

### Funcionalidades
- **Registrar kilometraje:** Fecha, km, nota opcional
- **Historial completo:** Lista ordenada por fecha
- **Indicadores por vehículo:**
  - Último km registrado
  - Promedio mensual y anual
  - Km recorridos totales
- **Gráfico de evolución:** Línea temporal del kilometraje
- **Predicción a 6 meses:** Basada en promedio de uso
- **Filtros:**
  - Por vehículo
  - Por rango de fechas
- **Importador Excel:** Carga masiva de datos
- **Cálculo automático:** Km recorridos entre registros

### Dependencias
- **Components:** `ConfirmDialog`, `ExcelImporter`
- **Tables:** `coches`, `coche_kilometrajes`
- **Hooks:** `useMemo` para optimización

### Operaciones CRUD
- **CREATE:** Insertar nuevo registro de kilometraje
- **READ:** Listar con relación a coches, ordenado por fecha
- **UPDATE:** Editar registro existente
- **DELETE:** Eliminar registro

### Estructura de Datos (tabla `coche_kilometrajes`)
```typescript
{
  id: string (uuid)
  id_coche: string (fk → coches.id)
  user_id: string (fk → auth.users.id)
  fecha: date (requerido)
  km: number (requerido)
  nota?: string
  created_at: timestamp
}
```

### Características Especiales
- **Gráfico SVG personalizado:** Evolución del kilometraje con tooltips
- **Cálculos automáticos:**
  - Promedio diario, mensual, anual
  - Predicción futura basada en uso histórico
  - Km recorridos entre registros consecutivos
- **Importación Excel:** Validación de datos y preview
- **Filtros dinámicos:** Con actualización en tiempo real
- **Indicador visual:** Muestra último km al agregar registro

---

## ⛽ 5. Gestión de Repostajes

**Ruta:** `/src/app/repostajes/page.tsx`

### Propósito
Registrar, analizar y visualizar todos los repostajes de combustible con métricas avanzadas.

### Funcionalidades
- **Lista de repostajes:** Paginada (10 por página)
- **Métricas principales:**
  - Gasto total
  - Consumo medio (L/100km)
  - Precio medio por litro
  - Coste por km
- **Filtros:**
  - Por vehículo
  - Por rango de fechas
  - Por gasolinera
- **Gráficos de análisis:**
  - Evolución del precio por litro
  - Gasto mensual en barras
- **Ranking de gasolineras:**
  - Más utilizadas
  - Más económicas
  - Mayor gasto total
- **Logros y alertas:**
  - Repostaje más barato del año
  - Repostaje más caro del año
  - Alerta si gasto mensual es 20% superior a la media
- **Edición inline:** Modal para editar repostajes
- **Eliminación:** Con confirmación

### Dependencias
- **Components:** `ConfirmDialog`
- **Tables:** `coches`, `repostajes`, `coche_kilometrajes`
- **Hooks:** `useMemo`, `useCallback` para optimización

### Operaciones CRUD
- **CREATE:** Ver `/repostajes/agregar`
- **READ:** Listar con JOIN a coches, ordenado por fecha desc
- **UPDATE:** Editar repostaje y actualizar kilometraje relacionado
- **DELETE:** Eliminar repostaje

### Estructura de Datos (tabla `repostajes`)
```typescript
{
  id: string (uuid)
  id_coche: string (fk → coches.id)
  user_id: string (fk → auth.users.id)
  fecha: date (requerido)
  km_actual: number (requerido)
  litros?: number (opcional, para calcular consumo)
  precio_litro?: number (calculado automáticamente)
  costo_sin_descuento: number (requerido)
  descuento: number (default 0)
  costo_real: number (calculado: costo_sin_descuento - descuento)
  pagado_por_mi: number (requerido)
  pagado_por_otros: number (default 0)
  gasolinera?: string
  nota?: string
  created_at: timestamp
}
```

### Características Especiales
- **Gráficos SVG customizados:** Líneas y barras con gradientes
- **Cálculos automáticos:**
  - Precio por litro (costo_real / litros)
  - Consumo medio (litros / km * 100)
  - Coste por km
- **Sistema de filtros:** Con indicador visual y contador de resultados
- **Paginación completa:** Navegación con números de página
- **Métricas dinámicas:** Se recalculan según filtros activos
- **Análisis mensual:** Comparación con meses anteriores
- **Ranking inteligente:** Top 3 gasolineras por categoría

---

## ➕ 6. Agregar Repostaje

**Ruta:** `/src/app/repostajes/agregar/page.tsx`

### Propósito
Formulario dedicado para registrar nuevos repostajes con cálculos automáticos.

### Funcionalidades
- **Formulario completo:**
  - Selección de vehículo
  - Fecha del repostaje
  - Kilometraje actual
  - Gasolinera (opcional)
  - Litros repostados (opcional)
  - Costo sin descuento
  - Descuento aplicado
  - Pagado por mí / por otros
  - Notas
- **Cálculos automáticos:**
  - Precio por litro (si se especifican litros)
  - Costo real (costo sin descuento - descuento)
- **Dos modos de guardado:**
  1. "Guardar" → Guarda y vuelve a lista
  2. "Guardar y Agregar Otro" → Guarda y resetea formulario
- **Registro automático de kilometraje:** Al guardar repostaje, crea registro en tabla kilometrajes

### Dependencias
- **Components:** Ninguno especial
- **Tables:** `coches`, `repostajes`, `coche_kilometrajes`
- **Router:** `useRouter` para navegación

### Operaciones CRUD
- **CREATE:** 
  - Insertar en `repostajes`
  - Insertar automáticamente en `coche_kilometrajes`

### Características Especiales
- **Auto-selección:** Si solo hay 1 vehículo, lo selecciona automáticamente
- **Campos calculados:** Solo lectura con explicación
- **Validación HTML5:** Campos required, min, step
- **Feedback visual:** Mensaje temporal de éxito al guardar
- **Modo rápido:** Permite agregar múltiples repostajes seguidos
- **Info contextual:** Aviso que se registrará el kilometraje automáticamente

---

## 🔧 7. Eventos de Coches (EN DESARROLLO)

**Ruta:** `/src/app/coches/eventos/page.tsx`

### Propósito
Gestionar mantenimientos programados y reparaciones de vehículos.

**⚠️ NOTA:** Redirige a `/` en producción (`process.env.NODE_ENV === 'production'`)

### Funcionalidades
- **Lista de eventos:** Mantenimientos y reparaciones
- **Filtros:**
  - Por vehículo
  - Por estado (pendiente/realizado/omitido)
- **Agregar evento:**
  - Tipo: Mantenimiento o Reparación
  - Tipo de mantenimiento (si es mantenimiento)
  - Estado actual
  - Fecha y km programados
  - Fecha y km realizados
  - Monto, proveedor, notas
- **Importador Excel:** Carga masiva
- **Vista detallada:** Fechas programadas vs realizadas

### Dependencias
- **Components:** `ConfirmDialog`, `ExcelImporter`
- **Tables:** `coches`, `eventos_coche`, `tipos_mantenimiento_coche`

### Estructura de Datos (tabla `eventos_coche`)
```typescript
{
  id: string (uuid)
  id_coche: string (fk → coches.id)
  user_id: string (fk → auth.users.id)
  tipo_evento: 'mantenimiento' | 'reparacion'
  id_tipo_mantenimiento?: string (fk → tipos_mantenimiento_coche.id)
  estado: 'pendiente' | 'realizado' | 'omitido'
  fecha_programada?: date
  km_programado?: number
  fecha_realizado?: date
  km_realizado?: number
  monto?: number
  proveedor?: string
  notas?: string
  created_at: timestamp
}
```

### Características Especiales
- **Diferenciación visual:** Colores según tipo y estado
- **Tracking completo:** Programado vs realizado
- **Integración con tipos:** Se vincula a catálogo de mantenimientos
- **Excel import:** Con validaciones específicas

---

## 🛠️ 8. Tipos de Mantenimiento (EN DESARROLLO)

**Ruta:** `/src/app/coches/tipos-mantenimiento/page.tsx`

### Propósito
Catálogo de tipos de mantenimiento reutilizables para programar eventos.

**⚠️ NOTA:** Redirige a `/` en producción

### Funcionalidades
- **CRUD de tipos:**
  - Nombre (ej: "Cambio de aceite")
  - Descripción
  - Intervalo en km
  - Intervalo en meses
  - Sistema del vehículo (Motor, Frenos, etc.)
  - Marca "orientativo" (opcional vs obligatorio)
- **Cargar mantenimientos recomendados:**
  - Botón para cargar preset de mantenimientos comunes
  - Usa componente `MaintenanceLoader`
- **Importador Excel:** Carga masiva

### Dependencias
- **Components:** `ConfirmDialog`, `ExcelImporter`, `MaintenanceLoader`
- **Tables:** `tipos_mantenimiento_coche`

### Estructura de Datos (tabla `tipos_mantenimiento_coche`)
```typescript
{
  id: string (uuid)
  user_id: string (fk → auth.users.id)
  nombre: string (requerido)
  descripcion?: string
  intervalo_km?: number
  intervalo_meses?: number
  sistema?: string (ej: "Motor", "Frenos")
  orientativo: boolean (default false)
  created_at: timestamp
}
```

### Características Especiales
- **Plantilla de mantenimientos:** Preset con los más comunes
- **Intervalos flexibles:** Por km o por tiempo
- **Categorización:** Por sistema del vehículo
- **Reutilizable:** Se usa en eventos de mantenimiento

---

## 🔍 9. Explorador de Vehículos

**Ruta:** `/src/app/vehiculos/explorar/page.tsx`

### Propósito
Buscar información de vehículos usando API externa (CarQuery) para obtener especificaciones técnicas.

### Funcionalidades
- **Búsqueda por:**
  - Marca del vehículo
  - Año (opcional)
- **Resultados:**
  - Lista de modelos disponibles
  - Al seleccionar modelo: especificaciones detalladas
- **Información mostrada:**
  - Año del modelo
  - Tipo de carrocería
  - Combustible
  - Motor
  - Potencia (HP)
  - Transmisión
  - Tracción
  - Número de puertas
  - Número de plazas

### Dependencias
- **API Route:** `/api/carquery/route.ts` (proxy a CarQuery API)
- **External API:** carqueryapi.com
- **Tables:** Ninguna (solo consulta externa)

### API Interna (`/api/carquery`)
```typescript
// GET /api/carquery?cmd=models&make=Citroen&year=2020
// Devuelve: Array de objetos { model_name: string }

// GET /api/carquery?cmd=trims&make=Citroen&model=C4&year=2020
// Devuelve: Array con especificaciones técnicas
```

### Características Especiales
- **Proxy interno:** Evita CORS y normaliza datos
- **Sin almacenamiento:** Solo consulta, no guarda en DB
- **Vista adaptable:** Tabla en desktop, cards en móvil
- **Carga incremental:** Primero modelos, luego detalles
- **Strip JSONP:** Limpia respuesta de la API externa

---

## 📄 10. Facturas de Mantenimiento

**Ruta:** `/src/app/coches/facturas-mantenimiento/page.tsx`

### Propósito
Gestionar facturas y documentos de mantenimiento del usuario de forma centralizada con visor integrado.

**✅ ESTADO:** Funcional en producción

### Funcionalidades
- **Listado de todas las facturas:**
  - Todas las facturas del usuario
  - Ordenadas por fecha de subida descendente
  - Vista tabla (desktop) y cards (móvil)

- **Subir nueva factura:**
  - Modal con formulario
  - Campos:
    - Nombre descriptivo (requerido)
    - Archivo (requerido: PDF, JPG, PNG, DOC, DOCX)
    - Monto opcional
    - Comentario opcional
  - Sube a Storage de Supabase
  - Inserta registro en tabla
  - Auto-actualiza listado

- **Visualizar facturas:**
  - Muestra: nombre, fecha subida, monto, comentario
  - Botón "Ver" → **Abre visor modal integrado**
  - **Visor inteligente:**
    - 📷 Imágenes (JPG, PNG, GIF, WEBP): Vista previa con zoom
    - 📄 PDFs: Iframe integrado para ver el documento
    - 📁 Otros archivos: Botón de descarga
  - Formato de fecha español
  - Formato de moneda EUR

- **Eliminar factura:**
  - Botón de eliminar por cada factura
  - Diálogo de confirmación
  - Elimina archivo del Storage
  - Elimina registro de la tabla
  - Auto-actualiza listado

### Dependencias
- **Components:** `ConfirmDialog`
- **Hooks:** `useCurrentUser`
- **Tables:** `facturas_mantenimiento`
- **Storage:** Bucket `facturas_mantenimiento`

### Operaciones CRUD
- **CREATE:** 
  - Upload archivo a Storage
  - Insert registro en tabla con user_id
- **READ:** 
  - Select todas las facturas del usuario (filtro por user_id)
  - Ordenadas por fecha_subida desc
- **DELETE:**
  - Delete archivo de Storage (extrae path de URL)
  - Delete registro de tabla

### Estructura de Datos (tabla `facturas_mantenimiento`)
```typescript
{
  id: string (uuid, primary key)
  user_id: string (fk → auth.users.id)
  nombre: string (requerido)
  archivo_url: string (URL pública del storage)
  fecha_subida: timestamp (default now())
  monto?: number (numeric, nullable)
  comentario?: string (text, nullable)
}
```

### Storage Path
```
Bucket: facturas_mantenimiento
Path dentro del bucket:
└── {user_id}/
    └── {timestamp}_{nombre_sanitizado}.{extension}

Ejemplo: 09e6d6fb-5a6f-43ea-8f15-d7693dfac7bc/1760117121498_factura_taller.pdf
```

### Características Especiales
- **Gestión independiente:** No requiere eventos, facturas genéricas del usuario
- **Modal de subida:** Formulario en modal responsive
- **Visor integrado:** 
  - Modal fullscreen para ver archivos
  - Detección automática de tipo (imagen/PDF/otro)
  - Imágenes: Vista previa con `<img>` y object-contain
  - PDFs: Visor con `<iframe>` embebido
  - Otros archivos: Mensaje + botón de descarga
  - Header con info: nombre, fecha, monto, comentario
  - Footer con botón descargar y cerrar
- **Sanitización de nombres:** Caracteres especiales reemplazados por `_`
- **Timestamp único:** Evita colisiones de nombres de archivo
- **Path correcto:** Solo `{user_id}/{filename}` sin duplicar bucket
- **Extracción de path:** Parse de URL para eliminar del storage
- **Auto-actualización:** Recarga lista tras cada operación
- **Validación de archivos:** HTML5 accept (PDF, JPG, PNG, DOC, DOCX)
- **Mensajes de feedback:** Alertas de éxito/error
- **Responsive:** Tabla desktop, cards móvil
- **Limpieza de formulario:** Reset completo tras subir
- **Estados visuales:** Loading spinners en acciones asíncronas

---

## 🤖 11. Automatizaciones (DEMO)

**Ruta:** `/src/app/autos/automatizaciones/page.tsx`

### Propósito
**Página DEMO** que muestra conceptos de funcionalidades futuras de automatización.

### Funcionalidades (Mock)
1. **Recordatorios Inteligentes:**
   - Mantenimientos programados automáticamente
   - Alertas según km o tiempo
   
2. **Estimación de KM Futuros:**
   - Predicción basada en uso histórico
   - Proyección a fecha específica

3. **Lectura de Odómetro:**
   - Subir foto del cuadro de mandos
   - OCR para leer automáticamente (no implementado)
   - Entrada manual rápida

4. **Alertas de Recalls:**
   - Búsqueda de campañas oficiales
   - Por marca, modelo y año

5. **ITV y Caducidades:**
   - Cálculo automático de próxima ITV
   - Según normativa española

### Dependencias
- Ninguna (todo es mock data)

### Características Especiales
- **Datos de demostración:** No conecta a DB real
- **UI completa:** Funciona como prototipo
- **Cálculo ITV:** Lógica real basada en normativa española
  - Primera ITV: 4 años
  - Hasta 10 años: cada 2 años
  - Más de 10 años: anual

---

## 🔐 Páginas de Autenticación Eliminadas

Las siguientes páginas fueron eliminadas en la limpieza ya que eran de prueba:
- ❌ `/auth/page.tsx` - Página de login de prueba (duplicada)
- ❌ `/auth/dashboard/page.tsx` - Dashboard de prueba OAuth
- ❌ `/admin/page.tsx` - Página de administración de demo

---

## 🗄️ Resumen de Tablas de Base de Datos

### Tabla: `coches`
- **Propósito:** Almacenar vehículos del usuario
- **RLS:** Filtrado por `user_id`
- **Relaciones:** 
  - → `coche_kilometrajes` (1:N)
  - → `repostajes` (1:N)
  - → `eventos_coche` (1:N)

### Tabla: `coche_kilometrajes`
- **Propósito:** Historial de kilometraje
- **RLS:** Filtrado por `user_id`
- **Relación:** N:1 con `coches`
- **Índices:** `id_coche`, `fecha`, `user_id`

### Tabla: `repostajes`
- **Propósito:** Registro de repostajes de combustible
- **RLS:** Filtrado por `user_id`
- **Relación:** N:1 con `coches`
- **Trigger:** Al insertar, crea registro en `coche_kilometrajes`

### Tabla: `tipos_mantenimiento_coche`
- **Propósito:** Catálogo de tipos de mantenimiento
- **RLS:** Filtrado por `user_id`
- **Relación:** 1:N con `eventos_coche`

### Tabla: `eventos_coche`
- **Propósito:** Mantenimientos y reparaciones programados/realizados
- **RLS:** Filtrado por `user_id`
- **Relaciones:**
  - N:1 con `coches`
  - N:1 con `tipos_mantenimiento_coche`

### Tabla: `facturas_mantenimiento`
- **Propósito:** Almacenar facturas/documentos de mantenimiento del usuario
- **RLS:** Filtrado por `user_id`
- **Relación:** Ninguna (tabla independiente)
- **Storage:** Bucket `facturas_mantenimiento`
- **Nota:** Sin enlace directo a eventos, es un repositorio general

---

## 🔄 Flujo de Datos Principal

```
1. Usuario registra VEHÍCULO
   → Tabla: coches

2. Usuario registra REPOSTAJE
   → Tabla: repostajes
   → TRIGGER: Crea automáticamente registro en coche_kilometrajes

3. Usuario puede registrar KILOMETRAJE manualmente
   → Tabla: coche_kilometrajes

4. Usuario define TIPOS DE MANTENIMIENTO
   → Tabla: tipos_mantenimiento_coche

5. Usuario crea EVENTOS (mantenimientos/reparaciones)
   → Tabla: eventos_coche
   → Referencia: tipos_mantenimiento_coche (opcional)

6. Usuario sube FACTURAS de mantenimiento
   → Storage: facturas_mantenimiento bucket
   → Tabla: facturas_mantenimiento
   → Sin referencia directa (repositorio general)

7. DASHBOARD lee todas las tablas y calcula métricas
```

---

## 🎨 Componentes Reutilizables

### `ConfirmDialog`
- Diálogo de confirmación con tipos (danger, warning, info)
- Usado en todas las operaciones de eliminación

### `ExcelImporter`
- Importador genérico de archivos Excel
- Validación por columnas
- Preview de datos antes de importar
- Generación de plantilla ejemplo

### `MaintenanceLoader`
- Carga preset de mantenimientos comunes
- Modal con lista seleccionable

### `AutoBoardLogo`
- Logo vectorial con tamaños configurables

### `Sidebar`
- Navegación lateral responsive
- Cerrar sesión
- Enlaces activos

---

## 📱 Consideraciones Responsive

- **Breakpoints:** 
  - `sm:` 640px
  - `md:` 768px
  - `lg:` 1024px

- **Patrón común:**
  - **Desktop:** Tablas completas
  - **Móvil:** Cards con información resumida

- **Navegación:**
  - **Desktop:** Sidebar fijo
  - **Móvil:** Sidebar colapsable

---

## ⚙️ Variables de Entorno Necesarias

```env
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima
NODE_ENV=production|development
```

---

## 🚀 Scripts de Migración

Ubicación: `/sql/`

- ~~`add_user_id_to_tables.sql`~~ (Eliminado)
- ~~`migrate_existing_data.sql`~~ (Eliminado)

**Nota:** Los scripts de migración SQL fueron eliminados en la limpieza por ser de un solo uso.

---

## 📊 Métricas y Cálculos

### Consumo Medio (L/100km)
```typescript
consumo = (totalLitros / kmRecorridos) * 100
```

### Coste por Kilómetro
```typescript
costePorKm = gastoTotal / kmRecorridos
```

### Precio por Litro
```typescript
precioLitro = costoReal / litros
```

### Predicción de KM
```typescript
kmPredichos = kmActual + (promedioKmPorMes * mesesFuturos)
```

---

## 🎯 Estado Actual vs En Desarrollo

### ✅ Funcional (Producción Ready)
- Login / Autenticación
- Dashboard
- Gestión de Vehículos
- Gestión de Kilometraje
- Gestión de Repostajes
- **Facturas de Mantenimiento** (con visor integrado)
- Explorador de Vehículos

### 🚧 En Desarrollo (Redirige en producción)
- Eventos de Coches
- Tipos de Mantenimiento

### 💡 Demo / Conceptual
- Automatizaciones (página demo con mocks)

---

## 📝 Notas para Traspaso

1. **Row Level Security (RLS):** Todas las tablas tienen RLS habilitado filtrando por `user_id`

2. **Triggers de Supabase:**
   - Al insertar repostaje → crea kilometraje automático
   - Verificar que existan en la nueva DB

3. **Policies de Supabase:**
   - SELECT: `user_id = auth.uid()`
   - INSERT: `user_id = auth.uid()`
   - UPDATE: `user_id = auth.uid()`
   - DELETE: `user_id = auth.uid()`

4. **Componentes que usan `useCurrentUser`:**
   - Dashboard (para filtrar datos del usuario)
   - Verificar que el hook esté correctamente implementado

5. **API Externa:**
   - CarQuery API puede tener límites de rate
   - El proxy interno (`/api/carquery`) ayuda a controlar esto

6. **Formateo de Números:**
   - Se usa `Intl.NumberFormat` con locale 'es-ES'
   - Monedas siempre en EUR

7. **Fechas:**
   - Formato ISO en DB (YYYY-MM-DD)
   - Display con `toLocaleDateString('es-ES')`

8. **Navegación:**
   - Next.js 15 con App Router
   - Client components (`'use client'`)
   - Links con `next/link`

---

**Generado:** $(date)
**Versión:** 1.0
**Proyecto:** AutoBoard - Sistema de Gestión de Vehículos

