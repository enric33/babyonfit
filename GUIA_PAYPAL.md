# 💳 Guía Completa para Configurar PayPal con Braintree

## 📋 ¿Qué es Braintree?

Braintree es una pasarela de pagos propiedad de PayPal que permite aceptar:
- ✅ Tarjetas de crédito (Visa, Mastercard, Amex, etc.)
- ✅ PayPal
- ✅ Otras formas de pago

**Ventaja**: Braintree maneja PayPal y tarjetas en el mismo flujo de pago.

---

## 🔧 Paso 1: Crear Cuenta en Braintree Sandbox

### 1.1 Registrarse en Braintree Sandbox

1. Ve a: **https://sandbox.braintreegateway.com/login**
2. Haz clic en **"Create an Account"** o **"Sign up"**
3. Completa el formulario de registro:
   - Email
   - Contraseña
   - Información de la empresa
   - Datos personales

### 1.2 Verificar tu Email

- Revisa tu correo y haz clic en el enlace de verificación
- Completa cualquier paso adicional que te pida Braintree

---

## 🔑 Paso 2: Obtener las Credenciales de API

### 2.1 Acceder al Panel de Control

1. Inicia sesión en: **https://sandbox.braintreegateway.com/login**
2. Una vez dentro del dashboard, ve a: **Settings → API Keys**

### 2.2 Obtener las Credenciales

Necesitarás **3 valores**:

1. **Merchant ID** (ID de Comerciante)
   - Lo encontrarás en la parte superior de la página de API Keys
   - Ejemplo: `abc123xyz456`

2. **Public Key** (Clave Pública)
   - Si no existe, haz clic en **"Generate New API Key"**
   - Ejemplo: `abcdefghijklmnop`

3. **Private Key** (Clave Privada)
   - Aparece cuando generas una nueva clave pública
   - ⚠️ **IMPORTANTE**: Solo se muestra una vez, cópiala inmediatamente
   - Ejemplo: `1234567890abcdef1234567890abcdef`

### 2.3 Guardar las Credenciales

📝 **Guarda estas credenciales en un lugar seguro**. La clave privada no se puede recuperar si la pierdes.

---

## ⚙️ Paso 3: Configurar el Backend

### 3.1 Crear/Editar el archivo `.env`

En la carpeta `ecommerce`, crea o edita el archivo `.env`:

```env
# MongoDB
DATABASE=mongodb://localhost:27017/ecommerce

# JWT Secret
JWT_SECRET=tu_clave_secreta_muy_segura_aqui

# Puerto del servidor
PORT=8000

# Braintree Credentials (REEMPLAZA CON TUS VALORES)
BRAINTREE_MERCHANT_ID=tu_merchant_id_aqui
BRAINTREE_PUBLIC_KEY=tu_public_key_aqui
BRAINTREE_PRIVATE_KEY=tu_private_key_aqui
```

### 3.2 Ejemplo Real

```env
DATABASE=mongodb://localhost:27017/ecommerce
JWT_SECRET=mi_super_secreto_jwt_2024
PORT=8000

BRAINTREE_MERCHANT_ID=abc123xyz456
BRAINTREE_PUBLIC_KEY=abcdefghijklmnop
BRAINTREE_PRIVATE_KEY=1234567890abcdef1234567890abcdef
```

### 3.3 Verificar la Configuración

El código del backend ya está listo en `ecommerce/controllers/braintree.js`:

```javascript
const gateway = braintree.connect({
    environment: braintree.Environment.Sandbox, // Modo Sandbox para pruebas
    merchantId: process.env.BRAINTREE_MERCHANT_ID,
    publicKey: process.env.BRAINTREE_PUBLIC_KEY,
    privateKey: process.env.BRAINTREE_PRIVATE_KEY
});
```

✅ **No necesitas cambiar nada aquí**, solo asegúrate de que el archivo `.env` tenga las credenciales correctas.

---

## 🎨 Paso 4: Verificar el Frontend

### 4.1 Configurar el archivo `.env` del Frontend

En la carpeta `ecommerce-front`, asegúrate de tener el archivo `.env`:

```env
REACT_APP_API_URL=http://localhost:8000/api
```

### 4.2 Verificar que PayPal está Habilitado

El código del frontend ya está configurado en `ecommerce-front/src/core/Checkout.js`:

```javascript
<DropIn
    options={{
        authorization: data.clientToken,
        paypal: {
            flow: 'vault'  // Permite guardar el método de pago
        }
    }}
    onInstance={instance => (data.instance = instance)}
/>
```

✅ **PayPal ya está habilitado**. No necesitas cambiar nada aquí.

---

## 🚀 Paso 5: Probar la Integración

### 5.1 Iniciar el Backend

```bash
cd ecommerce
npm start
```

Deberías ver:
```
DB Connected
Server is running on port 8000
```

### 5.2 Iniciar el Frontend

```bash
cd ecommerce-front
npm start
```

El navegador se abrirá en `http://localhost:3000`

### 5.3 Probar el Flujo de Pago

1. **Agregar productos al carrito**
2. **Ir al checkout** (debes estar autenticado)
3. **Verás el widget de Braintree** con:
   - Formulario para tarjetas de crédito
   - Botón de **PayPal**

### 5.4 Probar con Tarjeta de Prueba

Braintree Sandbox proporciona tarjetas de prueba:

**Tarjeta Válida:**
- Número: `4111111111111111`
- CVV: `123`
- Fecha: Cualquier fecha futura (ej: `12/25`)

**Tarjeta Rechazada:**
- Número: `4000000000000002`

### 5.5 Probar con PayPal

1. Haz clic en el botón **"PayPal"** en el checkout
2. Te redirigirá a la página de login de PayPal Sandbox
3. Usa una cuenta de prueba de PayPal Sandbox

**Para crear cuenta PayPal de prueba:**
- Ve a: https://developer.paypal.com/
- Crea una cuenta de desarrollador
- Ve a **"Sandbox" → "Accounts"**
- Crea cuentas de prueba (comprador/vendedor)

---

## 🔗 Paso 6: Vincular Cuenta PayPal Sandbox con Braintree

Si recibes el error **"PAYPAL_SANDBOX_ACCOUNT_NOT_LINKED"**, necesitas vincular tu cuenta de PayPal Sandbox con Braintree Sandbox:

### 6.1 Crear Cuenta PayPal Developer (si no la tienes)

1. Ve a: **https://developer.paypal.com/**
2. Crea una cuenta de desarrollador o inicia sesión
3. Ve a la sección **"Dashboard"** → **"Sandbox"** → **"Accounts"**

### 6.2 Crear Cuenta de Negocio en PayPal Sandbox

1. En PayPal Developer Dashboard, ve a **"Sandbox" → "Accounts"**
2. Haz clic en **"Create Account"**
3. Selecciona tipo: **"Business"** (es importante que sea Business, no Personal)
4. Completa la información:
   - Email: (se generará automáticamente como `facilitator@example.com`)
   - Contraseña: (genera una que recuerdes)
   - País: Selecciona tu país
5. Guarda las credenciales de esta cuenta

### 6.3 Vincular PayPal con Braintree

1. **Inicia sesión en Braintree Sandbox:**
   - Ve a: **https://sandbox.braintreegateway.com/login**
   - Inicia sesión con tus credenciales de Braintree

2. **Ir a la configuración de PayPal:**
   - En el menú superior, haz clic en el **ícono de engranaje (⚙️)** en la esquina superior derecha
   - Selecciona **"Processing"** del menú desplegable
   - O ve directamente a: **Settings → Processing → Payment Methods**

3. **Habilitar PayPal:**
   - Busca la sección **"PayPal"** en la lista de métodos de pago
   - Haz clic en **"Enable PayPal"** o **"Accept PayPal"**
   - Si aparece la opción, haz clic en **"Log in with PayPal"**

4. **Autenticarse con PayPal Sandbox:**
   - Se abrirá una ventana o redirigirá para autenticarse con PayPal
   - **Usa las credenciales de la cuenta Business de PayPal Sandbox** que creaste en el paso 6.2
   - Email: `facilitator@example.com` (o el que hayas creado)
   - Contraseña: La que configuraste

5. **Autorizar la vinculación:**
   - Sigue las instrucciones para autorizar que Braintree use tu cuenta de PayPal
   - Acepta los términos y condiciones si se solicitan
   - Completa cualquier paso adicional

6. **Verificar la vinculación:**
   - Deberías ver un mensaje de confirmación en Braintree
   - En la configuración de PayPal, deberías ver un estado **"Connected"** o **"Linked"**

### 6.4 Probar que PayPal funciona

1. Recarga tu aplicación frontend
2. Ve al checkout
3. Ahora deberías ver la opción de **PayPal** junto con las tarjetas de crédito
4. Si haces clic en PayPal, debería funcionar sin el error anterior

### 6.5 Si aún no funciona

- **Espera unos minutos**: A veces la vinculación tarda unos minutos en propagarse
- **Verifica las credenciales**: Asegúrate de usar las credenciales correctas de PayPal Sandbox Business
- **Revisa el estado en Braintree**: Ve a Settings → Processing → Payment Methods y verifica que PayPal esté marcado como "Enabled"
- **Limpia caché del navegador**: A veces ayuda limpiar la caché

---

## 🔒 Paso 6: Cambiar a Producción (Cuando estés listo)

### 7.1 Obtener Credenciales de Producción

1. En Braintree, solicita acceso a producción
2. Completa el proceso de verificación de cuenta
3. Obtén tus credenciales de producción

### 7.2 Cambiar el Código

En `ecommerce/controllers/braintree.js`, cambia:

```javascript
// De:
environment: braintree.Environment.Sandbox,

// A:
environment: braintree.Environment.Production,
```

### 7.3 Actualizar el archivo `.env`

```env
BRAINTREE_MERCHANT_ID=tu_merchant_id_produccion
BRAINTREE_PUBLIC_KEY=tu_public_key_produccion
BRAINTREE_PRIVATE_KEY=tu_private_key_produccion
```

---

## ❓ Preguntas Frecuentes

### ¿PayPal aparece en el checkout?

✅ Sí, si el código tiene:
```javascript
paypal: {
    flow: 'vault'
}
```

### ¿Puedo usar solo tarjetas sin PayPal?

✅ Sí, simplemente elimina o comenta la sección `paypal` en `Checkout.js`:
```javascript
<DropIn
    options={{
        authorization: data.clientToken,
        // paypal: {
        //     flow: 'vault'
        // }
    }}
/>
```

### ¿Cómo veo las transacciones?

1. Ve al dashboard de Braintree Sandbox
2. Navega a **"Transactions"**
3. Verás todas las transacciones de prueba

### ¿Las transacciones son reales en Sandbox?

❌ No, Sandbox es solo para pruebas. No se procesan pagos reales.

### ¿Necesito una cuenta de PayPal separada?

✅ Para producción, sí necesitarás una cuenta de PayPal de negocio vinculada a Braintree. Para pruebas, usa las cuentas de Sandbox.

---

## 🐛 Solución de Problemas

### Error: "Invalid Merchant ID"
- Verifica que copiaste correctamente el Merchant ID en el `.env`
- Asegúrate de no tener espacios extra

### Error: "Invalid API Key"
- Verifica que las claves públicas y privadas sean correctas
- Asegúrate de usar las credenciales de Sandbox, no de producción

### PayPal no aparece / Error "PAYPAL_SANDBOX_ACCOUNT_NOT_LINKED"
- **Solución principal**: Necesitas vincular tu cuenta de PayPal Sandbox con Braintree (ver Paso 6 arriba)
- Verifica que creaste una cuenta **Business** en PayPal Sandbox, no Personal
- Asegúrate de haber iniciado sesión con esa cuenta Business en el proceso de vinculación
- Verifica que en `Checkout.js` está la opción `paypal: { flow: 'checkout' }` o `paypal: { flow: 'vault' }`
- Si no puedes vincular PayPal, el checkout seguirá funcionando con tarjetas de crédito (el código maneja este error automáticamente)

### Error al procesar pago
- Verifica que el backend esté corriendo
- Revisa la consola del navegador para más detalles
- Verifica que estés autenticado (usuario logueado)

---

## 📚 Recursos Adicionales

- **Documentación Braintree**: https://developer.paypal.com/braintree/docs
- **Braintree Sandbox**: https://sandbox.braintreegateway.com
- **Tarjetas de Prueba**: https://developer.paypal.com/braintree/docs/reference/general/testing
- **PayPal Developer**: https://developer.paypal.com

---

## ✅ Checklist Final

- [ ] Cuenta de Braintree Sandbox creada
- [ ] Credenciales de API obtenidas (Merchant ID, Public Key, Private Key)
- [ ] Archivo `.env` del backend configurado
- [ ] Archivo `.env` del frontend configurado
- [ ] Backend corriendo sin errores
- [ ] Frontend corriendo sin errores
- [ ] Widget de pago aparece en el checkout
- [ ] Botón de PayPal visible
- [ ] Prueba de pago con tarjeta exitosa

¡Listo! 🎉 Ahora tienes PayPal configurado en tu aplicación.

