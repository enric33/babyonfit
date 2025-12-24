# 🚀 Instrucciones para Iniciar el Proyecto

## 📋 Requisitos Previos

1. **Node.js** (versión 14 o superior)
2. **MongoDB** instalado y corriendo
3. **npm** o **yarn**

## 🔧 Configuración Inicial

### 1. Configurar el Backend

1. Ve a la carpeta `ecommerce`:
   ```bash
   cd ecommerce
   ```

2. Crea un archivo `.env` copiando el ejemplo:
   ```bash
   copy .env.example .env
   ```
   (En Linux/Mac: `cp .env.example .env`)

3. Edita el archivo `.env` con tus valores:
   ```env
   DATABASE=mongodb://localhost:27017/ecommerce
   JWT_SECRET=tu_clave_secreta_muy_segura_aqui
   PORT=8000
   BRAINTREE_MERCHANT_ID=tu_merchant_id
   BRAINTREE_PUBLIC_KEY=tu_public_key
   BRAINTREE_PRIVATE_KEY=tu_private_key
   ```

4. Instala las dependencias (si no lo has hecho):
   ```bash
   npm install
   ```

### 2. Configurar el Frontend

1. Ve a la carpeta `ecommerce-front`:
   ```bash
   cd ../ecommerce-front
   ```

2. Crea un archivo `.env` copiando el ejemplo:
   ```bash
   copy .env.example .env
   ```
   (En Linux/Mac: `cp .env.example .env`)

3. El archivo `.env` debería tener:
   ```env
   REACT_APP_API_URL=http://localhost:8000/api
   ```

4. Instala las dependencias (si no lo has hecho):
   ```bash
   npm install
   ```

## ▶️ Iniciar el Proyecto

### Opción 1: Terminales Separadas (Recomendado)

**Terminal 1 - Backend:**
```bash
cd ecommerce
npm start
```
El backend estará corriendo en: `http://localhost:8000`

**Terminal 2 - Frontend:**
```bash
cd ecommerce-front
npm start
```
El frontend se abrirá automáticamente en: `http://localhost:3000`

### Opción 2: Scripts en Paralelo

Si tienes `concurrently` instalado globalmente:
```bash
npm install -g concurrently
```

Luego en la raíz del proyecto puedes crear un script para iniciar ambos.

## 🔑 Credenciales de Braintree

Para obtener las credenciales de Braintree:

1. Ve a [Braintree Sandbox](https://sandbox.braintreegateway.com/)
2. Crea una cuenta (si no tienes una)
3. Ve a Account → My User → API Keys
4. Copia tu **Merchant ID**, **Public Key** y **Private Key**
5. Pégalas en tu archivo `.env`

## ✅ Verificar que Todo Funciona

1. **Backend**: Deberías ver `DB Connected` y `Server is running on port 8000`
2. **Frontend**: Se abrirá en el navegador en `http://localhost:3000`

## 🐛 Solución de Problemas

### Error: "DB Connection Error"
- Verifica que MongoDB esté corriendo
- Verifica que la URL en `.env` sea correcta

### Error: "Cannot find module"
- Ejecuta `npm install` en ambas carpetas

### Error: "Port already in use"
- Cambia el puerto en el archivo `.env` del backend
- O detén el proceso que está usando el puerto

## 📝 Notas Importantes

- El backend usa el puerto **8000** por defecto
- El frontend usa el puerto **3000** por defecto
- Asegúrate de que MongoDB esté corriendo antes de iniciar el backend
- Las credenciales de Braintree son para el entorno de **Sandbox** (pruebas)

