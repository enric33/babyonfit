# 📦 Guía: Cómo Crear Productos

Hay **3 formas** de crear productos en tu aplicación. Te explico cada una:

---

## 🎯 Opción 1: Desde la Interfaz Admin (RECOMENDADO)

Esta es la forma más fácil y visual de crear productos.

### Paso 1: Crear Usuario Administrador

Primero necesitas un usuario con permisos de administrador:

```bash
cd ecommerce
node createAdmin.js
```

O con credenciales personalizadas:
```bash
node createAdmin.js tu_email@ejemplo.com tu_password123 "Tu Nombre"
```

**Por defecto crea:**
- Email: `admin@example.com`
- Password: `admin123`
- Name: `Admin User`

### Paso 2: Iniciar Sesión como Admin

1. Ve al frontend: `http://localhost:3000`
2. Haz clic en **"Sign In"**
3. Inicia sesión con las credenciales del admin:
   - Email: `admin@example.com`
   - Password: `admin123`

### Paso 3: Acceder al Dashboard Admin

1. Después de iniciar sesión, ve a: `http://localhost:3000/admin/dashboard`
2. O haz clic en el menú si aparece la opción "Admin Dashboard"

### Paso 4: Crear un Producto

1. En el dashboard admin, haz clic en **"Create Product"**
2. Completa el formulario:
   - **Photo**: Selecciona una imagen (opcional, pero recomendado)
   - **Name**: Nombre del producto (máximo 32 caracteres)
   - **Description**: Descripción detallada
   - **Price**: Precio del producto (ej: 99.99)
   - **Category**: Selecciona una categoría (o crea una primero)
   - **Shipping**: Sí/No
   - **Quantity**: Cantidad disponible
3. Haz clic en **"Create Product"**

### Paso 5: Crear una Categoría (si no existe)

Si no tienes categorías:
1. En el dashboard admin, haz clic en **"Create Category"**
2. Ingresa el nombre de la categoría
3. Haz clic en **"Create"**

---

## 🛠️ Opción 2: Usando el Script de Seed

Para crear productos de prueba rápidamente:

```bash
cd ecommerce
npm run seed
```

Este script crea:
- 3 productos de prueba
- 2 categorías (Electronics y Clothing)

**Nota**: Este script verifica si los productos ya existen, así que puedes ejecutarlo múltiples veces sin duplicar.

---

## 📝 Opción 3: Crear Productos Manualmente desde MongoDB

Si prefieres crear productos directamente en la base de datos:

1. Conecta a MongoDB (usando MongoDB Compass o mongo shell)
2. Ve a la base de datos `ecommerce`
3. En la colección `products`, inserta un documento:

```javascript
{
  "name": "Mi Producto",
  "description": "Descripción del producto",
  "price": 29.99,
  "category": ObjectId("ID_DE_LA_CATEGORIA"),
  "quantity": 10,
  "shipping": true
}
```

**Nota**: Necesitas el ObjectId de una categoría existente.

---

## ⚠️ Importante: Permisos de Admin

### ¿Cómo saber si eres admin?

- **Role 1** = Administrador (puede crear productos)
- **Role 0** = Usuario normal (no puede crear productos)

### Si no puedes acceder al admin dashboard:

1. Verifica que tu usuario tenga `role: 1` en la base de datos
2. O crea un nuevo usuario admin con el script `createAdmin.js`

---

## 📋 Campos Requeridos para un Producto

- ✅ **name**: Nombre del producto (máx. 32 caracteres)
- ✅ **description**: Descripción (máx. 2000 caracteres)
- ✅ **price**: Precio (número)
- ✅ **category**: ID de la categoría (ObjectId)
- ✅ **quantity**: Cantidad disponible (número)
- ✅ **shipping**: Si requiere envío (true/false)
- ⚪ **photo**: Imagen del producto (opcional)

---

## 🎨 Agregar Imágenes a Productos

Las imágenes se pueden agregar:
- Al crear el producto desde la interfaz admin
- O editando el producto después de crearlo

**Requisitos de imagen:**
- Tamaño máximo: 1MB
- Formatos: JPG, PNG, etc. (cualquier formato de imagen)

---

## 🔍 Ver tus Productos

1. Ve a la tienda: `http://localhost:3000/shop`
2. O en el dashboard admin: `http://localhost:3000/admin/products` (para gestionarlos)

---

## 💡 Consejos

1. **Crea categorías primero**: Es más fácil organizar productos si tienes categorías definidas
2. **Usa imágenes**: Los productos con imágenes se ven mucho mejor
3. **Descripciones claras**: Ayuda a los clientes a entender mejor el producto
4. **Precios realistas**: Usa precios de prueba para no confundir

---

## ❓ Problemas Comunes

### Error: "Admin resource! Access denied"
- Tu usuario no es administrador
- Solución: Crea un usuario admin con `node createAdmin.js`

### Error: "Category not found"
- No has creado categorías
- Solución: Ve a "Create Category" primero

### El producto no aparece
- Verifica que guardaste correctamente
- Refresca la página
- Verifica que la categoría existe

---

¡Listo! Ahora puedes crear productos fácilmente. 🎉

