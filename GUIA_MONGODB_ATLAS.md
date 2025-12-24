# 🗄️ Guía Completa: MongoDB y MongoDB Atlas

## 📚 ¿Qué es MongoDB?

MongoDB es una base de datos **NoSQL** (No relacional) que almacena datos en formato **JSON** (BSON, Binary JSON). A diferencia de las bases de datos SQL tradicionales:

- **No usa tablas**, usa **colecciones** (collections)
- **No usa filas**, usa **documentos** (documents)
- **No usa columnas**, usa **campos** (fields)
- **Esquema flexible**: Los documentos pueden tener diferentes estructuras

### Estructura de MongoDB:
```
Base de Datos (Database)
  └── Colección (Collection) → Ej: "users", "products", "orders"
        └── Documento (Document) → Ej: { name: "Juan", email: "juan@email.com" }
```

## 🔐 Credenciales y Autenticación

### 1. MongoDB Local (localhost)

Cuando usas MongoDB instalado localmente, normalmente **no requiere credenciales** por defecto:

```env
DATABASE=mongodb://localhost:27017/ecommerce
```

**Estructura de la URL:**
- `mongodb://` - Protocolo
- `localhost` - Host (dirección del servidor)
- `27017` - Puerto por defecto de MongoDB
- `ecommerce` - Nombre de la base de datos

### 2. MongoDB con Autenticación Local

Si configuraste usuario y contraseña en tu MongoDB local:

```env
DATABASE=mongodb://usuario:contraseña@localhost:27017/ecommerce
```

### 3. MongoDB Atlas (En la Nube) ⭐

MongoDB Atlas es el servicio en la nube de MongoDB. **Requiere credenciales** y tiene un formato específico:

```env
DATABASE=mongodb+srv://usuario:contraseña@cluster0.xxxxx.mongodb.net/nombre_bd?retryWrites=true&w=majority
```

**Componentes importantes:**
- `mongodb+srv://` - Protocolo para conexiones SSL/TLS
- `usuario:contraseña` - Credenciales de tu usuario de Atlas
- `cluster0.xxxxx.mongodb.net` - URL de tu cluster
- `nombre_bd` - Nombre de tu base de datos
- `?retryWrites=true&w=majority` - Opciones de conexión

## 🚀 Cómo Configurar MongoDB Atlas (Paso a Paso)

### Paso 1: Crear una Cuenta

1. Ve a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Haz clic en **"Try Free"** o **"Sign Up"**
3. Completa el registro (puedes usar tu cuenta de Google)

### Paso 2: Crear un Cluster

1. Una vez dentro, haz clic en **"Build a Database"**
2. Elige el plan **FREE** (M0 - Shared)
3. Selecciona un **proveedor de nube** (AWS, Google Cloud, Azure)
4. Elige una **región** cercana a ti (ej: `us-east-1`)
5. Haz clic en **"Create"**
6. Espera 3-5 minutos mientras se crea el cluster

### Paso 3: Crear Usuario de Base de Datos

1. En la pantalla de seguridad, crea un usuario:
   - **Username**: Elige un nombre (ej: `admin` o `appuser`)
   - **Password**: Genera una contraseña segura (o usa el generador)
   - ⚠️ **GUARDA ESTA CONTRASEÑA** - No la podrás ver después
2. Haz clic en **"Create User"**

### Paso 4: Configurar Acceso de Red (IP Whitelist)

1. En la sección **"Network Access"** o **"IP Access List"**
2. Haz clic en **"Add IP Address"**
3. Tienes dos opciones:
   - **Opción 1 (Desarrollo)**: Haz clic en **"Allow Access from Anywhere"** (0.0.0.0/0)
     - ⚠️ Solo para desarrollo, no recomendado para producción
   - **Opción 2 (Seguro)**: Agrega tu IP actual
     - Haz clic en **"Add Current IP Address"**
4. Haz clic en **"Confirm"**

### Paso 5: Obtener la Cadena de Conexión

1. Haz clic en **"Connect"** en tu cluster
2. Selecciona **"Connect your application"**
3. Elige **"Node.js"** como driver
4. Copia la cadena de conexión que aparece:

```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

5. **Reemplaza** `<username>` y `<password>` con tus credenciales:
   - Ejemplo: Si tu usuario es `admin` y tu contraseña es `MiPassword123`
   - Quedaría: `mongodb+srv://admin:MiPassword123@cluster0.xxxxx.mongodb.net/...`

6. **Agrega el nombre de tu base de datos** antes del `?`:
   ```
   mongodb+srv://admin:MiPassword123@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
   ```

### Paso 6: Configurar en tu Proyecto

1. Abre tu archivo `.env` en la carpeta `ecommerce`
2. Reemplaza la línea `DATABASE` con tu cadena de conexión:

```env
DATABASE=mongodb+srv://admin:MiPassword123@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
```

3. **¡Importante!** Asegúrate de que tu archivo `.env` esté en `.gitignore` para no subir tus credenciales a GitHub

### Paso 7: Probar la Conexión

1. Inicia tu servidor:
   ```bash
   cd ecommerce
   npm start
   ```

2. Deberías ver: `DB Connected` en la consola
3. Si ves un error, verifica:
   - Que las credenciales sean correctas
   - Que tu IP esté en la whitelist
   - Que el nombre de la base de datos sea correcto

## 🔒 Seguridad: Mejores Prácticas

### ✅ Hacer:
- ✅ Usar variables de entorno (`.env`)
- ✅ Mantener `.env` en `.gitignore`
- ✅ Usar contraseñas fuertes
- ✅ Limitar el acceso por IP en producción
- ✅ Crear usuarios específicos para cada aplicación

### ❌ No Hacer:
- ❌ Subir credenciales a GitHub
- ❌ Usar el usuario admin en producción
- ❌ Permitir acceso desde cualquier IP (0.0.0.0/0) en producción
- ❌ Compartir credenciales por email o chat

## 📊 Estructura de tu Proyecto Actual

En tu proyecto, MongoDB se conecta así:

```javascript
// ecommerce/app.js
const mongoose = require('mongoose');
require('dotenv').config();

mongoose
    .connect(process.env.DATABASE)
    .then(() => console.log('DB Connected'))
    .catch(err => console.error('DB Connection Error:', err));
```

**Modelos definidos:**
- `User` - Usuarios del sistema
- `Product` - Productos del ecommerce
- `Order` - Pedidos/órdenes

## 🆚 Comparación: Local vs Atlas

| Característica | MongoDB Local | MongoDB Atlas |
|----------------|--------------|---------------|
| **Instalación** | Requiere instalar MongoDB | Solo crear cuenta |
| **Mantenimiento** | Tú lo mantienes | MongoDB lo mantiene |
| **Backups** | Manual | Automático |
| **Escalabilidad** | Limitada | Automática |
| **Costo** | Gratis (servidor propio) | Gratis (tier M0) |
| **Acceso** | Solo desde tu máquina | Desde cualquier lugar |
| **Ideal para** | Desarrollo local | Producción y desarrollo |

## 🛠️ Comandos Útiles de MongoDB

### Ver bases de datos:
```javascript
show dbs
```

### Usar una base de datos:
```javascript
use ecommerce
```

### Ver colecciones:
```javascript
show collections
```

### Ver documentos en una colección:
```javascript
db.users.find()
```

## 📝 Ejemplo de Configuración Completa

**Archivo `.env` para Atlas:**
```env
# MongoDB Atlas Connection
DATABASE=mongodb+srv://usuario:contraseña@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority

# JWT Secret
JWT_SECRET=tu_clave_secreta_muy_segura_aqui

# Puerto
PORT=8000

# SendGrid API Key
SENDGRID_API_KEY=SG.tu_clave_aqui

# Braintree
BRAINTREE_MERCHANT_ID=tu_merchant_id
BRAINTREE_PUBLIC_KEY=tu_public_key
BRAINTREE_PRIVATE_KEY=tu_private_key
```

## 🐛 Solución de Problemas Comunes

### Error: "Authentication failed"
- Verifica que el usuario y contraseña sean correctos
- Asegúrate de que el usuario tenga permisos

### Error: "IP not whitelisted"
- Agrega tu IP actual en MongoDB Atlas → Network Access

### Error: "Connection timeout"
- Verifica tu conexión a internet
- Verifica que el cluster esté activo en Atlas

### Error: "Database name not found"
- El nombre de la base de datos se crea automáticamente al insertar el primer documento
- Solo asegúrate de que el nombre en la URL sea el que quieres usar

## 🎯 Resumen Rápido

1. **MongoDB Local**: `mongodb://localhost:27017/ecommerce` (sin credenciales)
2. **MongoDB Atlas**: `mongodb+srv://usuario:password@cluster.xxxxx.mongodb.net/ecommerce`
3. **Credenciales**: Usuario y contraseña que creas en Atlas
4. **Seguridad**: Usa variables de entorno (`.env`) y nunca subas credenciales a Git

## 📚 Recursos Adicionales

- [Documentación de MongoDB Atlas](https://docs.atlas.mongodb.com/)
- [Guía de Mongoose](https://mongoosejs.com/docs/)
- [MongoDB University](https://university.mongodb.com/) - Cursos gratuitos

---

¿Necesitas ayuda con algo específico? ¡Pregunta!

