require('dotenv').config();
const express=require('express');
const mongoose=require('mongoose');
const path=require('path');
const app=express();
const autenticar=require('./middlewares/authMiddleware');
const permitirRol=require('./middlewares/roleMiddleware');
app.use(require('cors')());
app.use(express.json());
app.use('/auth',require('./routes/authRoutes'));
app.use('/productos',require('./routes/productoRoutes'));
app.use('/pedidos',require('./routes/pedidoRoutes'));
app.get('/prueba/admin',autenticar,permitirRol('admin'),(req,res)=>res.json({mensaje:'Acceso de administrador autorizado.'}));
app.get('/prueba/cliente',autenticar,permitirRol('cliente'),(req,res)=>res.json({mensaje:'Acceso de cliente autorizado.'}));
app.use(express.static(path.join(__dirname,'../frontend')));
// JSON mal formado en el cuerpo de la petición -> 400 con mensaje claro
app.use((err,req,res,next)=>{if(err.type==='entity.parse.failed')return res.status(400).json({mensaje:'El cuerpo de la petición no es JSON válido.'});console.error(err);res.status(500).json({mensaje:'Error interno del servidor.'});});
async function iniciar(){
 if(!process.env.MONGODB_URI||!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw new Error('Configura MONGODB_URI y JWT_SECRET de al menos 32 caracteres en .env');
 await mongoose.connect(process.env.MONGODB_URI);
 await require('./models/Usuario').init();
 app.listen(process.env.PORT||3000,()=>console.log('Servidor iniciado'));
}
iniciar().catch(e=>{console.error(e.message);process.exit(1);});
