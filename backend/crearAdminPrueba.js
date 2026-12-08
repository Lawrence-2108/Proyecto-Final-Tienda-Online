require('dotenv').config();
const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const Usuario=require('./models/Usuario');
(async()=>{try{if(process.env.PERMITIR_ADMIN_PRUEBA!=='si')throw new Error('Solo para base local de prueba: configura PERMITIR_ADMIN_PRUEBA=si temporalmente.');await mongoose.connect(process.env.MONGODB_URI);const email='admin@tienda.com';if(await Usuario.exists({email}))throw new Error('Correo existente.');await Usuario.create({nombre:'Administrador',email,password:await bcrypt.hash('admin123',10),rol:'admin'});console.log('Administrador de prueba creado.');}catch(e){console.error(e.message);process.exitCode=1;}finally{await mongoose.disconnect();}})();
