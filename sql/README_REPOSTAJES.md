# Módulo de Repostajes - AutoBoard

## 📋 Descripción

El módulo de Repostajes permite gestionar y monitorear todos los repostajes de combustible de tus vehículos, con análisis de consumo, costos y métricas automatizadas.

## 🚀 Instalación

### Paso 1: Crear la tabla en Supabase

1. Accede a tu proyecto de Supabase
2. Ve a **SQL Editor**
3. Ejecuta el script `create_repostajes_table.sql`
4. Verifica que la tabla se haya creado correctamente

### Paso 2: Insertar datos de ejemplo (opcional)

Si quieres probar la funcionalidad con datos de ejemplo:

1. Edita el archivo `seed_repostajes_example.sql`
2. Reemplaza `'TU_ID_COCHE_AQUI'` con el ID real de uno de tus vehículos
3. Ejecuta el script en el SQL Editor de Supabase

### Paso 3: Acceder a la pantalla

Navega a `/repostajes` en tu aplicación AutoBoard.

## ✨ Características

### 📊 Métricas Automáticas (Mes Actual)

La pantalla muestra 4 métricas clave calculadas automáticamente:

1. **Gasto Total**: Suma de todos los repostajes del mes
2. **Consumo Medio**: Litros consumidos por cada 100 km (L/100km)
3. **Precio Medio por Litro**: Promedio del precio pagado por litro
4. **Coste por Kilómetro**: Cuánto cuesta cada kilómetro recorrido (€/km)

### 📝 Gestión CRUD Completa

- ✅ **Crear** repostaje con formulario completo
- ✅ **Leer** historial de repostajes ordenado por fecha
- ✅ **Actualizar** repostajes existentes
- ✅ **Eliminar** repostajes con confirmación

### 🧮 Cálculos Automáticos

El formulario calcula automáticamente:

- **Precio por Litro**: `Costo Real / Litros`
- **Costo Real**: `Costo sin Descuento - Descuento`

### 📋 Campos del Formulario

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| Vehículo | Select | Sí | Selecciona uno de tus vehículos |
| Fecha | Date | Sí | Fecha del repostaje |
| Kilometraje Actual | Number | Sí | Km del vehículo al repostar |
| Gasolinera | Text | No | Nombre de la gasolinera |
| Litros | Number | Sí | Cantidad de litros repostados |
| Precio por Litro | Number | Sí* | *Se calcula automáticamente |
| Costo sin Descuento | Number | Sí | Precio antes de descuentos |
| Descuento | Number | No | Descuento aplicado (por defecto 0) |
| Costo Real | Number | Sí* | *Se calcula automáticamente |
| Pagado por Mí | Number | Sí | Cantidad que tú pagaste |
| Pagado por Otros | Number | No | Cantidad pagada por otros (por defecto 0) |
| Nota | Textarea | No | Observaciones adicionales |

## 📊 Tabla de Datos

La tabla muestra las siguientes columnas:

- **Fecha**: Fecha del repostaje
- **Vehículo**: Nombre del vehículo (con marca/modelo si están disponibles)
- **Gasolinera**: Nombre de la gasolinera
- **Litros**: Cantidad repostada
- **€/Litro**: Precio calculado por litro
- **Km Actual**: Kilometraje al momento del repostaje
- **Costo Real**: Precio final pagado
- **Acciones**: Botones para editar y eliminar

## 🎨 Diseño

El diseño sigue el mismo patrón del resto de la aplicación:

- **Colores**: Gradientes naranja-rojo para el tema de combustible
- **Componentes**: HTML nativo con Tailwind CSS
- **Iconografía**: Heroicons para iconos consistentes
- **Responsive**: Totalmente adaptable a móviles y tablets

## 🔐 Seguridad

La tabla incluye Row Level Security (RLS) configurado. Por defecto, permite todas las operaciones. Si necesitas restringir el acceso por usuario, puedes descomentar las políticas en el script SQL.

## 💡 Consejos de Uso

1. **Registra cada repostaje**: Cuantos más datos tengas, más precisas serán las métricas
2. **Usa el campo Nota**: Anota cualquier observación que pueda ser útil
3. **Gasolineras**: Registra siempre la gasolinera para comparar precios
4. **Kilometraje exacto**: Registra el kilometraje exacto para cálculos precisos
5. **Descuentos**: No olvides registrar los descuentos para ver el ahorro real

## 🔮 Futuras Mejoras (Opcionales)

- 📈 Gráfica de evolución del precio por litro en el tiempo
- 🏪 Comparativa de gasto por gasolinera
- 📊 Análisis de consumo por tipo de conducción
- 🗺️ Integración con mapas para localizar gasolineras económicas
- 📱 Exportación a Excel/PDF
- 🔔 Alertas de consumo anómalo

## 🐛 Troubleshooting

### Error: "Tabla no existe"
- Asegúrate de haber ejecutado el script `create_repostajes_table.sql`
- Verifica que estás conectado a la base de datos correcta

### Error: "id_coche no existe"
- Verifica que tienes vehículos creados en la tabla `coches`
- El ID del coche debe ser un UUID válido

### Las métricas muestran "N/A"
- Necesitas al menos 2 repostajes para calcular consumo medio y coste/km
- Los repostajes deben estar en el mes actual

## 📞 Soporte

Si encuentras algún problema o tienes sugerencias, por favor crea un issue en el repositorio.

