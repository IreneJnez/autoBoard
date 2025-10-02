# 🚗 AutoBoard

Sistema completo de gestión de vehículos, kilometraje y mantenimientos preventivos.

![AutoBoard Logo](public/autoboard-logo.svg)

## ✨ Características

- **Gestión de Vehículos**: Registra y administra tu flota de vehículos
- **Control de Kilometraje**: Seguimiento detallado del kilometraje de cada vehículo
- **Mantenimientos Preventivos**: Programación automática de revisiones y mantenimientos
- **Gestión de Eventos**: Control completo de mantenimientos y reparaciones
- **Interfaz Moderna**: Diseño responsive con Tailwind CSS
- **Base de Datos en Tiempo Real**: Integración completa con Supabase

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ 
- npm, yarn, pnpm o bun

### Instalación

1. Clona el repositorio:
```bash
git clone <repository-url>
cd autoboard
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
Crea un archivo `.env.local` con:
```env
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima_de_supabase
```

4. Ejecuta el servidor de desarrollo:
```bash
npm run dev
```

5. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🛠️ Tecnologías

- **Frontend**: Next.js 15, React 19, TypeScript
- **Estilos**: Tailwind CSS 4
- **Base de Datos**: Supabase
- **Iconos**: Heroicons
- **Herramientas**: ESLint, PostCSS

## 📁 Estructura del Proyecto

```
src/
├── app/                 # Páginas de la aplicación
│   ├── coches/         # Gestión de vehículos
│   ├── vehiculos/      # Exploración de vehículos
│   └── autos/          # Automatizaciones
├── components/         # Componentes reutilizables
├── lib/               # Utilidades y configuración
└── types.ts           # Tipos TypeScript
```

## 🔧 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo con Turbopack
- `npm run build` - Construcción para producción
- `npm run start` - Servidor de producción
- `npm run lint` - Linting del código

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.
