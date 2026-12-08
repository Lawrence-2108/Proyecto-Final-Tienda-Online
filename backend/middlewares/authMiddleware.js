const jwt=require('jsonwebtoken');
const Usuario=require('../models/Usuario');
module.exports=async(req,res,next)=>{
 const match=/^Bearer\s+(\S+)$/i.exec(req.headers.authorization||'');
 if(!match)return res.status(401).json({mensaje:'Token requerido.'});
 let datos;
 try{datos=jwt.verify(match[1],process.env.JWT_SECRET,{algorithms:['HS256']});if(typeof datos.id!=='string'||! /^[a-f0-9]{24}$/i.test(datos.id))throw new Error('ID inválido');}
 catch(e){return res.status(401).json({mensaje:'Token inválido o vencido.'});}
 try{const u=await Usuario.findById(datos.id);if(!u)return res.status(401).json({mensaje:'Usuario no encontrado.'});req.usuario={id:u.id,rol:u.rol,nombre:u.nombre,email:u.email};next();}
 catch(e){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};
