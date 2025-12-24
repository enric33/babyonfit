const mongoose = require('mongoose');
const Product = require('./models/product');
require('dotenv').config();

// Conectar a MongoDB
mongoose
    .connect(process.env.DATABASE)
    .then(() => {
        console.log('✅ DB Connected');
        seedProducts();
    })
    .catch(err => {
        console.error('❌ DB Connection Error:', err);
        process.exit(1);
    });

async function seedProducts() {
    try {
        // Crear producto de prueba 1
        let existingProduct1 = await Product.findOne({ name: 'Laptop HP ProBook 450' });
        if (!existingProduct1) {
            const product1 = new Product({
                name: 'Laptop HP ProBook 450',
                description: 'Laptop HP ProBook 450 G8 con procesador Intel Core i5 de 11ª generación, 8GB RAM, 256GB SSD, pantalla 15.6 pulgadas Full HD, Windows 11 Pro. Perfecto para trabajo y estudios.',
                price: 899.99,
                quantity: 10,
                shipping: true
            });
            await product1.save();
            console.log('✅ Producto 1 creado: Laptop HP ProBook 450 - $899.99');
        } else {
            console.log('⚠️  Producto "Laptop HP ProBook 450" ya existe');
        }
        
        // Crear producto de prueba 2
        let existingProduct2 = await Product.findOne({ name: 'Mouse Logitech MX Master 3' });
        if (!existingProduct2) {
            const product2 = new Product({
                name: 'Mouse Logitech MX Master 3',
                description: 'Mouse inalámbrico Logitech MX Master 3 con sensor de alta precisión, batería recargable de hasta 70 días, diseño ergonómico, compatible con múltiples dispositivos.',
                price: 99.99,
                quantity: 25,
                shipping: true
            });
            await product2.save();
            console.log('✅ Producto 2 creado: Mouse Logitech MX Master 3 - $99.99');
        } else {
            console.log('⚠️  Producto "Mouse Logitech MX Master 3" ya existe');
        }

        // Crear producto de prueba 3
        let existingProduct3 = await Product.findOne({ name: 'Camiseta Premium Algodón' });
        if (!existingProduct3) {
            const product3 = new Product({
                name: 'Camiseta Premium Algodón',
                description: 'Camiseta de algodón 100% orgánico, diseño clásico, disponible en múltiples colores. Tallas S, M, L, XL. Perfecta para uso diario.',
                price: 29.99,
                quantity: 50,
                shipping: true
            });
            await product3.save();
            console.log('✅ Producto 3 creado: Camiseta Premium Algodón - $29.99');
        } else {
            console.log('⚠️  Producto "Camiseta Premium Algodón" ya existe');
        }

        console.log('\n🎉 ¡Productos de prueba creados exitosamente!');
        console.log('💡 Puedes agregar imágenes desde la interfaz admin');
        
        mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error creando productos:', error);
        mongoose.connection.close();
        process.exit(1);
    }
}
