const mongoose = require('mongoose');
const User = require('./models/user');
require('dotenv').config();

// Conectar a MongoDB
mongoose
    .connect(process.env.DATABASE)
    .then(() => {
        console.log('✅ DB Connected');
        createAdminUser();
    })
    .catch(err => {
        console.error('❌ DB Connection Error:', err);
        process.exit(1);
    });

async function createAdminUser() {
    try {
        const email = process.argv[2] || 'admin@example.com';
        const password = process.argv[3] || 'admin123';
        const name = process.argv[4] || 'Admin User';

        // Verificar si el usuario ya existe
        const existingUser = await User.findOne({ email });
        
        if (existingUser) {
            // Actualizar a admin si no lo es
            if (existingUser.role !== 1) {
                existingUser.role = 1;
                await existingUser.save();
                console.log(`✅ Usuario ${email} actualizado a administrador`);
            } else {
                console.log(`⚠️  El usuario ${email} ya es administrador`);
            }
            mongoose.connection.close();
            return;
        }

        // Crear nuevo usuario admin
        const adminUser = new User({
            name: name,
            email: email,
            password: password,
            role: 1  // 1 = Admin, 0 = Usuario normal
        });

        await adminUser.save();
        console.log('✅ Usuario administrador creado exitosamente:');
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${password}`);
        console.log(`   Name: ${name}`);
        console.log('\n💡 Ahora puedes iniciar sesión en el frontend con estas credenciales');
        
        mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error creando usuario admin:', error.message);
        mongoose.connection.close();
        process.exit(1);
    }
}

