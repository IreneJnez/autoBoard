# 🚨 CONFIGURACIÓN URGENTE - URLs de Redirección

## ❌ **Problema Actual**
El sistema no funciona porque las URLs de redirección no están configuradas correctamente.

## ✅ **Solución Inmediata**

### **1. Google Cloud Console**
Ve a tu proyecto "ExtraerDatosExcel" y agrega **EXACTAMENTE** estas URLs:

**URIs de redirección autorizados:**
```
https://wzresofkjzwnolutndrm.supabase.co/auth/v1/callback
http://localhost:3000/dashboard
```

### **2. Supabase Dashboard**
Ve a tu proyecto en Supabase y configura:

**Authentication > URL Configuration:**
- **Site URL**: `http://localhost:3000`
- **Redirect URLs**: 
  ```
  http://localhost:3000/dashboard
  ```

### **3. IMPORTANTE**
- ❌ **NO** uses `/auth/dashboard`
- ✅ **SÍ** usa `/dashboard`
- ❌ **NO** uses `/auth` en ninguna URL de redirección

## 🔧 **Pasos Detallados**

### **Google Cloud Console:**
1. Ve a [console.cloud.google.com](https://console.cloud.google.com)
2. Selecciona tu proyecto "ExtraerDatosExcel"
3. Ve a "APIs y servicios" > "Credenciales"
4. Busca tu cliente OAuth 2.0 y haz clic en el ícono de editar (lápiz)
5. En "URIs de redirección autorizados", agrega las 2 URLs de arriba
6. **Guarda los cambios**

### **Supabase Dashboard:**
1. Ve a [supabase.com/dashboard](https://supabase.com/dashboard)
2. Selecciona tu proyecto
3. Ve a "Authentication" > "URL Configuration"
4. Configura las URLs como se indica arriba
5. **Guarda los cambios**

## ⏰ **Tiempo de Propagación**
- Los cambios pueden tardar **5-10 minutos** en propagarse
- Después de hacer los cambios, espera un poco antes de probar

## 🧪 **Probar**
1. Ve a `http://localhost:3000`
2. Haz clic en "Continuar con Google"
3. Deberías ser redirigido a `/dashboard` (no a `/auth/dashboard`)

## 🆘 **Si Sigue Sin Funcionar**
1. Verifica que las URLs coincidan **exactamente**
2. Espera más tiempo para la propagación
3. Revisa la consola del navegador para errores
4. Asegúrate de que no tengas URLs antiguas configuradas
