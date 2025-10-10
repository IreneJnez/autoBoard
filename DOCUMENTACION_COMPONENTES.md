# 🧩 Documentación de Componentes y Contextos - AutoBoard

## 📦 Índice de Componentes

1. [Context: AuthContext](#authcontext)
2. [Hook: useCurrentUser](#usecurrentuser)
3. [Hook: useAuthGuard](#useauthguard)
4. [Componente: AppLayout](#applayout)
5. [Componente: Sidebar](#sidebar)
6. [Componente: ConfirmDialog](#confirmdialog)
7. [Componente: ExcelImporter](#excelimporter)
8. [Componente: MaintenanceLoader](#maintenanceloader)
9. [Componente: AutoBoardLogo](#autoboardlogo)
10. [Tipos TypeScript](#tipos-typescript)

---

## 🔐 AuthContext

**Archivo:** `/src/contexts/AuthContext.tsx`

### Propósito
Context de React que gestiona el estado global de autenticación con Supabase.

### Exports
- `AuthProvider` - Componente provider
- `useAuth()` - Hook para acceder al contexto

### Estado Proporcionado
```typescript
{
  user: User | null              // Usuario actual de Supabase
  session: Session | null        // Sesión actual
  loading: boolean               // Estado de carga
  signInWithGoogle: () => Promise<void>  // Login con Google
  signOut: () => Promise<void>   // Cerrar sesión
}
```

### Funcionalidades
- **Sesión inicial:** Lee la sesión al montar
- **Listener de auth:** Se suscribe a cambios de autenticación
- **Sign in con Google OAuth:**
  - Redirect a `/dashboard` tras login exitoso
  - Modo: `offline` con `prompt: consent`
- **Sign out:** Cierra sesión y limpia estado

### Uso
```typescript
// En root layout
<AuthProvider>
  <App />
</AuthProvider>

// En componentes
const { user, loading, signInWithGoogle, signOut } = useAuth();
```

### Características Especiales
- Auto-cleanup de suscripciones
- Logs de eventos de autenticación
- Manejo de estados de carga
- Prevención de errores con throw si se usa fuera del provider

---

## 👤 useCurrentUser

**Archivo:** `/src/hooks/useCurrentUser.ts`

### Propósito
Hook simplificado que extrae información específica del usuario autenticado.

### Retorna
```typescript
{
  user: User | null          // Usuario completo
  userId: string | undefined // ID del usuario
  email: string | undefined  // Email
  name: string | undefined   // Nombre completo (de metadata)
  avatar: string | undefined // URL del avatar (de metadata)
  loading: boolean           // Estado de carga
  isAuthenticated: boolean   // Booleano rápido
}
```

### Uso
```typescript
const { userId, name, avatar, isAuthenticated } = useCurrentUser();
```

### Casos de Uso
- Dashboard: Filtrar datos del usuario actual
- UI: Mostrar nombre y avatar
- Queries: Usar `userId` en filtros de Supabase

---

## 🛡️ useAuthGuard

**Archivo:** `/src/hooks/useAuthGuard.ts`

### Propósito
Hook para proteger rutas con diferentes niveles de acceso.

### Parámetros
```typescript
{
  redirectTo?: string         // Dónde redirigir si no autorizado (default: '/')
  requireAuth?: boolean       // Si requiere autenticación (default: true)
  allowedUsers?: string[]     // Array de user IDs permitidos
  allowedEmails?: string[]    // Array de emails permitidos
}
```

### Retorna
```typescript
{
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  hasAccess: boolean   // Si el usuario tiene acceso según restricciones
}
```

### Uso

**Ruta Pública:**
```typescript
useAuthGuard({ requireAuth: false });
```

**Ruta Privada Básica:**
```typescript
useAuthGuard(); // Requiere solo estar autenticado
```

**Ruta Restringida a Admins:**
```typescript
useAuthGuard({ 
  allowedEmails: ['admin@autoboard.com', 'irene@autoboard.com'] 
});
```

### Características Especiales
- Redirecciones automáticas
- Espera a que termine loading antes de redirigir
- Permite múltiples niveles de restricción

---

## 🎨 AppLayout

**Archivo:** `/src/components/AppLayout.tsx`

### Propósito
Layout wrapper que protege rutas y muestra Sidebar para usuarios autenticados.

### Props
```typescript
{
  children: React.ReactNode
}
```

### Lógica
1. Si pathname es `/` → No aplica protección (página de login)
2. Si no hay usuario → Redirige a `/`
3. Si loading → Muestra spinner
4. Si autenticado → Muestra `<Sidebar>` + contenido

### Estructura HTML
```tsx
<div className="flex min-h-screen">
  <Sidebar />
  <main className="flex-1 lg:ml-64 pt-16 lg:pt-0">
    {children}
  </main>
</div>
```

### Características Especiales
- Protección automática de rutas (excepto `/`)
- Responsive: Sidebar overlay en móvil, fijo en desktop
- Estado de carga centralizado

---

## 📋 Sidebar

**Archivo:** `/src/components/Sidebar.tsx`

### Propósito
Navegación lateral con menú, información de usuario y cerrar sesión.

### Estado Interno
- `isOpen` - Control de apertura en móvil

### Navegación
```typescript
[
  { name: "Dashboard", href: "/dashboard", icon: ChartBarIcon },
  { name: "Gestión de Vehículos", href: "/coches/gestion", icon: TruckIcon },
  { name: "Kilometraje", href: "/coches/kilometraje", icon: WrenchIcon },
  { name: "Repostajes", href: "/repostajes", icon: FireIcon },
  // EN DESARROLLO (solo si NODE_ENV !== 'production'):
  { name: "Tipos de Mantenimiento", href: "/coches/tipos-mantenimiento", icon: CogIcon },
  { name: "Eventos", href: "/coches/eventos", icon: CalendarIcon }
]
```

### Características Especiales
- **Responsive:**
  - Móvil: Botón hamburguesa + overlay
  - Desktop: Sidebar fijo a la izquierda
- **Link activo:** Detecta ruta actual y resalta
- **Info de usuario:** Avatar, nombre, email
- **Acceso condicional:** Admin links solo para emails específicos
- **Cerrar sesión:** Botón con confirmación

### Layout
```
┌──────────────────┐
│ Logo + Nombre    │ ← Header
├──────────────────┤
│ 📊 Dashboard     │ ← Nav Links
│ 🚗 Vehículos     │
│ 📏 Kilometraje   │
│ ⛽ Repostajes    │
├──────────────────┤
│ 👤 Usuario       │ ← User Info
│ 🚪 Cerrar Sesión │
├──────────────────┤
│ AutoBoard v1.0   │ ← Footer
└──────────────────┘
```

---

## ⚠️ ConfirmDialog

**Archivo:** `/src/components/ConfirmDialog.tsx`

### Propósito
Modal de confirmación reutilizable con diferentes estilos según tipo.

### Props
```typescript
{
  isOpen: boolean
  title: string
  message: string
  confirmText?: string        // Default: "Aceptar"
  cancelText?: string         // Default: "Cancelar"
  onConfirm: () => void
  onCancel: () => void
  type?: 'danger' | 'warning' | 'info'  // Default: 'warning'
}
```

### Tipos de Estilos
- **danger:** Fondo rojo, para eliminaciones
- **warning:** Fondo amarillo, para advertencias
- **info:** Fondo azul, para información

### Uso
```typescript
const [deleteConfirm, setDeleteConfirm] = useState({ 
  show: false, 
  id: '', 
  nombre: '' 
});

<ConfirmDialog
  isOpen={deleteConfirm.show}
  title="Eliminar Vehículo"
  message={`¿Eliminar ${deleteConfirm.nombre}?`}
  confirmText="Sí, eliminar"
  cancelText="Cancelar"
  onConfirm={handleDelete}
  onCancel={() => setDeleteConfirm({ show: false, id: '', nombre: '' })}
  type="danger"
/>
```

### Características Especiales
- Modal centrado con overlay oscuro
- Animación de entrada (`animate-fade-in`)
- Icono según tipo
- Botón de cerrar (X) en header
- Responsive con padding adaptable

---

## 📁 ExcelImporter

**Archivo:** `/src/components/ExcelImporter.tsx`

### Propósito
Componente genérico para importar datos desde archivos Excel con validación y preview.

### Props
```typescript
{
  onImport: (data: any[]) => Promise<void>  // Callback al confirmar importación
  columns: Array<{
    name: string              // Nombre de la columna
    key: string               // Key del objeto
    required?: boolean        // Si es obligatorio
    type?: 'string' | 'number' | 'date' | 'boolean'
    validation?: (value: any) => string | null  // Validación custom
  }>
  title: string               // Título del importador
  description: string         // Descripción
  exampleData?: any[]         // Datos de ejemplo para plantilla
}
```

### Flujo de Uso
1. Usuario selecciona archivo Excel
2. Se lee y parsea con `xlsx` library
3. Se mapean columnas (fuzzy match con nombres)
4. Se validan datos según configuración
5. Se muestra preview (primeras 5 filas)
6. Si hay errores, se listan
7. Usuario puede importar o cancelar

### Validaciones Automáticas
- **required:** Campo no vacío
- **type:** 
  - `number`: Parseable como número
  - `date`: Fecha válida
  - `boolean`: Valores: true, false, 1, 0, sí, no
- **custom:** Función de validación personalizada

### Características Especiales
- **Generador de plantilla:** Descarga Excel con columnas y ejemplos
- **Preview visual:** Tabla con primeras 5 filas
- **Lista de errores:** Detalle de fila y campo con problema
- **Auto-conversión de tipos:**
  - Números parseados
  - Fechas a formato ISO
  - Booleans normalizados
- **Filtrado de filas vacías:** Ignora filas sin datos

### Uso
```typescript
<ExcelImporter
  onImport={handleImportKilometraje}
  columns={[
    { name: "Coche ID", key: "id_coche", required: true, type: "string" },
    { name: "Fecha", key: "fecha", required: true, type: "date" },
    { name: "Kilometraje", key: "km", required: true, type: "number", 
      validation: (v) => v > 0 ? null : "Debe ser mayor a 0" 
    }
  ]}
  title="Importar Kilometraje"
  description="Sube un archivo Excel con datos de kilometraje"
  exampleData={[
    { id_coche: "uuid-123", fecha: "2024-01-15", km: 50000 }
  ]}
/>
```

---

## 🔧 MaintenanceLoader

**Archivo:** `/src/components/MaintenanceLoader.tsx`

### Propósito
Modal para cargar mantenimientos recomendados según marca de vehículo.

### Props
```typescript
{
  onClose: () => void
  onMaintenanceAdded: () => void  // Callback tras guardar
}
```

### Funcionalidad
1. Muestra lista de coches del usuario
2. Al seleccionar coche, obtiene marca
3. Busca en base de datos interna de mantenimientos según marca
4. Muestra grid con mantenimientos recomendados
5. Usuario selecciona cuáles agregar
6. Inserta en `tipos_mantenimiento_coche`

### Base de Datos Interna
Mantenimientos predefinidos para marcas:
- Citroen
- Peugeot
- Volkswagen
- BMW
- (Default: Volkswagen)

**Estructura de mantenimiento:**
```typescript
{
  nombre: string
  descripcion: string
  intervalo_km: number
  intervalo_meses: number
  sistema: string  // Ej: "Motor", "Frenos", "Refrigeración"
}
```

### UI
- Grid de 2 columnas (1 en móvil)
- Cards clickeables con checkbox visual
- Botones "Seleccionar Todos" / "Deseleccionar Todos"
- Counter de seleccionados en footer

### Características Especiales
- **Preset completo:** ~10 mantenimientos por marca
- **Multi-selección:** Click en card para toggle
- **Guardar masivo:** Inserta todos los seleccionados de una vez
- **Marca todos como orientativos:** `orientativo: true`
- **Responsive:** Scroll interno si hay muchos

---

## 🎨 AutoBoardLogo

**Archivo:** `/src/components/AutoBoardLogo.tsx`

### Propósito
Logo vectorial SVG del proyecto con opciones de tamaño y texto.

### Props
```typescript
{
  size?: 'sm' | 'md' | 'lg' | 'xl'  // Default: 'md'
  showText?: boolean                 // Default: true
  className?: string
}
```

### Tamaños
- `sm`: 8x8 (32px)
- `md`: 12x12 (48px)
- `lg`: 16x16 (64px)
- `xl`: 24x24 (96px)

### Elementos SVG
- Círculo con gradiente azul
- Coche vectorial simplificado
  - Cuerpo y techo
  - Ventanas azules
  - 2 Ruedas negras
  - Faros amarillos
  - Tablero con detalles
- Línea de carretera

### Texto Opcional
Si `showText={true}`:
- Nombre: "AutoBoard" (bold, blue-900)
- Subtítulo: "Gestión de Vehículos" (solo en lg/xl)

### Uso
```typescript
// Logo pequeño sin texto
<AutoBoardLogo size="sm" showText={false} />

// Logo grande con texto
<AutoBoardLogo size="xl" />
```

---

## 📘 Tipos TypeScript

**Archivo:** `/src/lib/types.ts`

### Tipos Principales

#### Vehículos
```typescript
interface Coche {
  id: string
  nombre: string
  marca: string | null
  modelo: string | null
  anio: number | null
  matricula: string | null
  km_inicial: number
  km_actual: number | null
  creado_en: string
}
```

#### Kilometraje
```typescript
interface CocheKilometraje {
  id: string
  id_coche: string
  fecha: string
  km: number
  nota: string | null
  creado_en: string
  coche?: Coche  // Relación JOIN
}
```

#### Repostajes
```typescript
interface Repostaje {
  id: string
  id_coche: string
  fecha: string
  km_actual: number
  litros: number | null
  precio_litro: number | null
  costo_sin_descuento: number
  descuento: number
  costo_real: number
  pagado_por_mi: number
  pagado_por_otros: number
  gasolinera: string | null
  nota: string | null
  creado_en: string
  coche?: Coche
}
```

#### Facturas de Mantenimiento
```typescript
interface FacturaMantenimiento {
  id: string
  user_id: string  // Usuario propietario
  nombre: string
  archivo_url: string
  fecha_subida: string
  monto: number | null
  comentario: string | null
}
```
**Nota:** Sin `id_mantenimiento`, es un repositorio general de facturas por usuario

#### Tipos de Mantenimiento
```typescript
interface TipoMantenimientoCoche {
  id: string
  nombre: string
  descripcion: string | null
  intervalo_km: number | null
  intervalo_meses: number | null
  sistema: string | null
  orientativo: boolean
  creado_en: string
}
```

#### Eventos
```typescript
interface EventoCoche {
  id: string
  id_coche: string
  tipo_evento: 'mantenimiento' | 'reparacion'
  id_tipo_mantenimiento: string | null
  estado: 'pendiente' | 'realizado' | 'omitido'
  fecha_programada: string | null
  km_programado: number | null
  fecha_realizado: string | null
  km_realizado: number | null
  monto: number | null
  proveedor: string | null
  notas: string | null
  id_transaccion: string | null
  creado_en: string
  coche?: Coche
  tipo_mantenimiento?: TipoMantenimientoCoche
}
```

### Nota
El archivo también contiene tipos de finanzas personales de un proyecto anterior. Para AutoBoard, solo se usan los tipos relacionados con coches (desde línea 139).

---

## 🔄 Flujo de Componentes

### Autenticación
```
App
└── AuthProvider (context)
    └── AppLayout (protección)
        ├── Sidebar (si autenticado)
        └── Children (contenido)
```

### CRUD con Confirmación
```
Página (ej: /coches/gestion)
├── Lista de items
├── Botón Editar → Modal de formulario
├── Botón Eliminar → ConfirmDialog
└── Submit → Actualiza Supabase → Recarga lista
```

### Importación Excel
```
Página
└── ExcelImporter
    ├── Seleccionar archivo
    ├── Preview con validaciones
    ├── Confirmar → onImport(data)
    └── Parent maneja insert en DB
```

---

## 🎯 Patrones de Diseño Usados

### Context + Provider
- AuthContext para estado global de autenticación
- Acceso vía hook `useAuth()`

### Compound Components
- ConfirmDialog como componente controlado
- Parent maneja estado `isOpen`

### Render Props / Callbacks
- ExcelImporter recibe `onImport` callback
- MaintenanceLoader recibe `onClose` y `onMaintenanceAdded`

### Compound Hooks
- `useAuthGuard` combina auth check + redirección
- `useCurrentUser` simplifica acceso a datos de usuario

### Controlled Components
- Todos los formularios son controlados
- Estado en parent con `formData`

---

## 🛠️ Utilidades Comunes

### Formateo de Números
```typescript
const formatNumber = (num: number, decimals = 2) => {
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(num);
};
```

### Formateo de Moneda
```typescript
const formatCurrency = (num: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(num);
};
```

### Formateo de Fechas
```typescript
new Date(fecha).toLocaleDateString('es-ES')
// Output: "15/01/2024"

new Date(fecha).toLocaleDateString('es-ES', { 
  day: '2-digit', 
  month: '2-digit' 
})
// Output: "15/01"
```

---

## 🎨 Clases CSS Comunes

### Botones
```css
/* Primary */
.bg-gradient-to-r.from-blue-600.to-indigo-600
.hover:from-blue-700.hover:to-indigo-700

/* Danger */
.bg-gradient-to-r.from-red-600.to-red-700
.hover:from-red-700.hover:to-red-800

/* Success */
.bg-green-600.hover:bg-green-700
```

### Cards
```css
.bg-white.rounded-lg.shadow.border.border-gray-100.p-6
```

### Modals
```css
.fixed.inset-0.bg-black/50.flex.items-center.justify-center.z-50
```

### Inputs
```css
.px-4.py-3.border.border-gray-300.rounded-lg
.focus:outline-none.focus:ring-2.focus:ring-blue-500
```

---

## 📦 Dependencias de Componentes

### ExcelImporter
- `xlsx` - Lectura/escritura de archivos Excel
- Heroicons - Iconos

### Sidebar
- `next/navigation` - usePathname, useRouter
- Heroicons - Iconos de menú

### AuthContext
- `@supabase/supabase-js` - Auth SDK

### Todos los Componentes
- React 19
- Tailwind CSS 4
- TypeScript 5

---

## 🚀 Mejores Prácticas Implementadas

1. **Separation of Concerns:**
   - Lógica de auth en Context
   - UI en componentes
   - Tipos en archivo separado

2. **Error Boundaries:**
   - Throw en useAuth si se usa fuera del provider
   - Validación en ExcelImporter antes de importar

3. **Loading States:**
   - Todos los componentes manejan estados de carga
   - Spinners con mensajes descriptivos

4. **Optimistic UI:**
   - Actualización local antes de confirmar DB
   - Recarga solo si falla

5. **Accessibility:**
   - Semantic HTML (button, nav, main)
   - Labels en formularios
   - aria-labels donde corresponde

6. **Performance:**
   - useMemo para cálculos costosos
   - useCallback para funciones en dependencias
   - Lazy loading de modals (render condicional)

---

**Generado:** $(date)
**Versión:** 1.0
**Proyecto:** AutoBoard - Sistema de Gestión de Vehículos

