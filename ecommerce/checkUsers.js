const mongoose = require('mongoose');
const User = require('./models/user');
require('dotenv').config();

// Conectar a MongoDB
mongoose
    .connect(process.env.DATABASE)
    .then(() => {
        console.log('✅ DB Connected');
        checkUsers();
    })
    .catch(err => {
        console.error('❌ DB Connection Error:', err);
        process.exit(1);
    });

async function checkUsers() {
    try {
        // Buscar todos los usuarios
        const users = await User.find({}).exec();
        
        console.log(`\n📋 Usuarios encontrados en la base de datos: ${users.length}\n`);
        
        users.forEach((user, index) => {
            console.log(`Usuario ${index + 1}:`);
            console.log(`   _id: ${user._id}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Name: ${user.name}`);
            console.log(`   Role: ${user.role} (1 = Admin, 0 = Usuario)`);
            console.log(`   Created: ${user.createdAt}`);
            console.log('');
        });
        
        // Verificar específicamente el admin
        const admin = await User.findOne({ email: 'admin@example.com' }).exec();
        if (admin) {
            console.log('✅ Usuario admin@example.com encontrado');
            console.log(`   Password hash existe: ${admin.hashed_password ? 'SÍ' : 'NO'}`);
            console.log(`   Salt existe: ${admin.salt ? 'SÍ' : 'NO'}`);
        } else {
            console.log('❌ Usuario admin@example.com NO encontrado');
        }
        
        mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error:', error.message);
        mongoose.connection.close();
        process.exit(1);
    }
}

