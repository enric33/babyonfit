const mongoose = require('mongoose');
const User = require('./models/user');
require('dotenv').config();

// Conectar a MongoDB
mongoose
    .connect(process.env.DATABASE)
    .then(() => {
        console.log('✅ DB Connected');
        verifyAndCreateAdmin();
    })
    .catch(err => {
        console.error('❌ DB Connection Error:', err);
        process.exit(1);
    });

async function verifyAndCreateAdmin() {
    try {
        const email = 'admin@example.com';
        const password = 'admin123';
        
        // Buscar el usuario
        const existingUser = await User.findOne({ email });
        
        if (existingUser) {
            console.log('\n📋 Usuario encontrado:');
            console.log(`   Email: ${existingUser.email}`);
            console.log(`   Name: ${existingUser.name}`);
            console.log(`   Role: ${existingUser.role} (1 = Admin, 0 = Usuario)`);
            
            // Probar la autenticación
            const isPasswordCorrect = existingUser.authenticate(password);
            console.log(`   Password correcto: ${isPasswordCorrect ? '✅ SÍ' : '❌ NO'}`);
            
            if (!isPasswordCorrect || existingUser.role !== 1) {
                console.log('\n🔧 Actualizando usuario...');
                existingUser.role = 1;
                if (!isPasswordCorrect) {
                    existingUser.password = password;
                    console.log('   Password actualizado');
                }
                await existingUser.save();
                console.log('✅ Usuario actualizado correctamente');
            } else {
                console.log('\n✅ El usuario admin está configurado correctamente');
            }
        } else {
            console.log('\n⚠️  Usuario no encontrado. Creando nuevo admin...');
            
            // Crear nuevo usuario admin
            const adminUser = new User({
                name: 'Admin User',
                email: email,
                password: password,
                role: 1
            });

            await adminUser.save();
            console.log('✅ Usuario administrador creado exitosamente:');
            console.log(`   Email: ${email}`);
            console.log(`   Password: ${password}`);
        }
        
        console.log('\n💡 Credenciales para iniciar sesión:');
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${password}`);
        
        mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error:', error.message);
        mongoose.connection.close();
        process.exit(1);
    }
}

