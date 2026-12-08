const Usuario=require('../models/Usuario');
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
const emailValido=email=>typeof email==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
const publico=u=>({id:u.id,nombre:u.nombre,email:u.email,rol:u.rol});
exports.registro=async(req,res)=>{
 try{
 const {nombre,email,password}=req.body||{};
 if(typeof nombre!=='string'||!nombre.trim()||nombre.trim().length>100||!emailValido(email)||typeof password!=='string'||password.length<6||Buffer.byteLength(password,'utf8')>72)return res.status(400).json({mensaje:'Nombre, correo y contraseña válidos requeridos (6 caracteres mínimo, 72 bytes máximo).'});
 const correo=email.trim().toLowerCase();
 if(await Usuario.exists({email:correo}))return res.status(409).json({mensaje:'El correo ya está registrado.'});
 const usuario=await Usuario.create({nombre:nombre.trim(),email:correo,password:await bcrypt.hash(password,10),rol:'cliente'});
 return res.status(201).json({mensaje:'Registro exitoso.',usuario:publico(usuario)});
 }catch(error){if(error.code===11000)return res.status(409).json({mensaje:'El correo ya está registrado.'});return res.status(500).json({mensaje:'Error interno del servidor.'});}
};
exports.login=async(req,res)=>{
 try{
 const {email,password}=req.body||{};
 if(!emailValido(email)||typeof password!=='string'||!password||Buffer.byteLength(password,'utf8')>72)return res.status(400).json({mensaje:'Introduce un correo y contraseña válidos.'});
 const usuario=await Usuario.findOne({email:email.trim().toLowerCase()}).select('+password');
 if(!usuario||!(await bcrypt.compare(password,usuario.password)))return res.status(401).json({mensaje:'Correo o contraseña incorrectos.'});
 const token=jwt.sign({id:usuario.id,rol:usuario.rol},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:'2h'});
 return res.json({token,usuario:publico(usuario)});
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};
