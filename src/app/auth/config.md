# Configuración OAuth - URLs Requeridas

## 🔗 URLs que necesitas configurar en Google Cloud Console

### 1. URL de Redirección de Supabase (OBLIGATORIA)
```
https://wzresofkjzwnolutndrm.supabase.co/auth/v1/callback
```

### 2. URL de tu Aplicación (para desarrollo)
```
http://localhost:3000/dashboard
```

### 3. URL de tu Aplicación (para producción)
```
https://tu-dominio.com/dashboard
```

## 📋 Pasos para configurar en Google Cloud Console

1. **Ve a [Google Cloud Console](https://console.cloud.google.com/)**
2. **Selecciona tu proyecto "ExtraerDatosExcel"**
3. **Ve a "APIs y servicios" > "Credenciales"**
4. **Busca tu cliente OAuth 2.0 y haz clic en el ícono de editar (lápiz)**
5. **En "URIs de redirección autorizados", agrega:**
   - `https://wzresofkjzwnolutndrm.supabase.co/auth/v1/callback`
   - `http://localhost:3000/dashboard`
6. **Guarda los cambios**

## ⚠️ Importante

- **La URL de Supabase es OBLIGATORIA** - sin ella no funcionará OAuth
- **La URL de tu aplicación** es donde quieres que redirija después del login
- **Puedes tener múltiples URLs** separadas por líneas

## 🔍 Verificar configuración en Supabase

1. **Ve a tu proyecto en [Supabase Dashboard](https://supabase.com/dashboard)**
2. **Authentication > URL Configuration**
3. **Verifica que "Site URL" esté configurada como:**
   - Desarrollo: `http://localhost:3000`
   - Producción: `https://tu-dominio.com`
4. **En "Redirect URLs" agrega:**
   - `http://localhost:3000/dashboard`
   - `https://tu-dominio.com/dashboard`
5. **IMPORTANTE**: Asegúrate de que NO tengas `/auth/dashboard` en las URLs de redirección

## 🧪 Probar la configuración

Después de hacer estos cambios:
1. Espera 5-10 minutos para que se propaguen los cambios
2. Intenta hacer login nuevamente
3. Si sigue fallando, verifica que las URLs coincidan exactamente
