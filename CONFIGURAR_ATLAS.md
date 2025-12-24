# 🚀 Configurar MongoDB Atlas - Guía Rápida

## 📋 Pasos para Configurar Atlas

### Paso 1: Crear Cuenta y Cluster

1. Ve a: **https://www.mongodb.com/cloud/atlas**
2. Haz clic en **"Try Free"** o **"Sign Up"**
3. Completa el registro (puedes usar Google, GitHub, etc.)

### Paso 2: Crear Cluster Gratuito

1. Una vez dentro, haz clic en **"Build a Database"**
2. Selecciona el plan **FREE (M0)**
3. Elige:
   - **Cloud Provider**: AWS (recomendado) o el que prefieras
   - **Region**: Elige la más cercana a ti (ej: `N. Virginia (us-east-1)`)
4. Haz clic en **"Create"**
5. ⏳ Espera 3-5 minutos mientras se crea el cluster

### Paso 3: Crear Usuario de Base de Datos

1. En la pantalla de **"Security Quickstart"**:
   - **Username**: Elige un nombre (ej: `admin` o `appuser`)
   - **Password**: 
     - Haz clic en **"Autogenerate Secure Password"** O
     - Crea tu propia contraseña (mínimo 8 caracteres)
   - ⚠️ **IMPORTANTE**: Copia y guarda la contraseña en un lugar seguro
2. Haz clic en **"Create User"**

### Paso 4: Configurar Acceso de Red

1. En la sección **"Network Access"**:
2. Haz clic en **"Add IP Address"**
3. Para desarrollo, puedes elegir:
   - **Opción Rápida**: Haz clic en **"Allow Access from Anywhere"** (0.0.0.0/0)
     - ⚠️ Solo para desarrollo, no para producción
   - **Opción Segura**: Haz clic en **"Add Current IP Address"**
4. Haz clic en **"Confirm"**

### Paso 5: Obtener Cadena de Conexión

1. Haz clic en **"Connect"** (botón verde) en tu cluster
2. Selecciona **"Connect your application"**
3. Elige **"Node.js"** como driver
4. Copia la cadena de conexión que aparece:

```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

5. **Reemplaza** en la cadena:
   - `<username>` → Tu usuario creado en el Paso 3
   - `<password>` → Tu contraseña creada en el Paso 3
   - Agrega el nombre de la base de datos antes del `?`:
     - Ejemplo: `...mongodb.net/ecommerce?retryWrites...`

**Ejemplo final:**
```
mongodb+srv://admin:MiPassword123@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
```

### Paso 6: Actualizar tu Archivo .env

Una vez que tengas la cadena de conexión completa, actualiza tu archivo `.env`:

```env
DATABASE=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
```

## ✅ Verificar la Conexión

1. Guarda el archivo `.env`
2. Inicia tu servidor:
   ```bash
   cd ecommerce
   npm start
   ```
3. Deberías ver: **"DB Connected"** en la consola
4. Si ves un error, revisa:
   - ✅ Credenciales correctas (usuario y contraseña)
   - ✅ IP agregada en Network Access
   - ✅ Nombre de base de datos correcto

## 🎯 Resumen

1. ✅ Crear cuenta en MongoDB Atlas
2. ✅ Crear cluster gratuito (M0)
3. ✅ Crear usuario de BD (guardar contraseña)
4. ✅ Configurar acceso de red (IP whitelist)
5. ✅ Obtener cadena de conexión
6. ✅ Actualizar `.env` con la cadena de conexión

---

**¿Necesitas ayuda?** Una vez que tengas la cadena de conexión, puedo ayudarte a actualizar el archivo `.env`.

