# Prueba de Autenticación OAuth con Google

Esta es una implementación independiente para probar la autenticación OAuth con Google usando Supabase, separada del proyecto principal de AutoBoard.

## Estructura

```
src/app/auth/
├── layout.tsx          # Layout específico con AuthProvider
├── page.tsx            # Página de login con Google
├── dashboard/
│   └── page.tsx        # Dashboard de prueba post-autenticación
└── README.md           # Este archivo

src/contexts/
└── AuthContext.tsx     # Contexto de autenticación
```

## Rutas

- `/auth` - Página de login con Google
- `/auth/dashboard` - Dashboard de prueba (requiere autenticación)

## Características

### Página de Login (`/auth`)
- Botón para iniciar sesión con Google
- Redirección automática si ya está autenticado
- Diseño limpio y responsivo
- Estados de carga

### Dashboard (`/auth/dashboard`)
- Muestra información del usuario autenticado
- Botón para cerrar sesión
- Información detallada del usuario (nombre, email, avatar, etc.)
- Redirección automática si no está autenticado

### Contexto de Autenticación
- Manejo del estado global de autenticación
- Funciones para login/logout
- Escucha de cambios en el estado de autenticación
- Integración con Supabase Auth

## Configuración Requerida

### Variables de Entorno
Asegúrate de tener configuradas estas variables en tu archivo `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima_de_supabase
```

### Configuración en Supabase
1. Habilitar Google OAuth en Authentication > Providers
2. Configurar las URLs de redirección:
   - `http://localhost:3000/auth/dashboard` (desarrollo)
   - `https://tu-dominio.com/auth/dashboard` (producción)

### Configuración en Google Cloud Console
1. Crear un proyecto OAuth 2.0
2. Configurar las URLs autorizadas:
   - Origen: `http://localhost:3000` (desarrollo)
   - Redirección: URL proporcionada por Supabase

## Uso

1. Navega a `/auth` para ver la página de login
2. Haz clic en "Continuar con Google"
3. Completa el proceso de autenticación con Google
4. Serás redirigido automáticamente al dashboard
5. En el dashboard puedes ver tu información y cerrar sesión

## Integración con el Proyecto Principal

Una vez que hayas probado que funciona correctamente, puedes:

1. Mover el `AuthContext` al proyecto principal
2. Integrar las funciones de autenticación en el layout principal
3. Proteger las rutas del proyecto principal
4. Personalizar la UI según el diseño de AutoBoard

## Notas

- Esta implementación es completamente independiente del proyecto principal
- No afecta las rutas existentes de AutoBoard
- Puedes eliminar toda la carpeta `/auth` sin afectar el proyecto principal
- El diseño usa Tailwind CSS para mantener consistencia visual
