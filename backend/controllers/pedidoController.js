const mongoose=require('mongoose');
const Pedido=require('../models/Pedido');
const ESTADOS=['pendiente','enviado','entregado'];

// Funciones del cliente (área de Loadi): crear pedido y mis pedidos.
// Loadi agrega aquí exports.crear y exports.misPedidos.

// GET /pedidos (admin): todos los pedidos, del más reciente al más antiguo
exports.listarTodos=async(req,res)=>{
 try{
 const pedidos=await Pedido.find().populate('usuario','nombre email').sort({fecha:-1});
 return res.json(pedidos);
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};

// PUT /pedidos/:id/estado (admin)
exports.cambiarEstado=async(req,res)=>{
 try{
 const {estado}=req.body||{};
 if(!ESTADOS.includes(estado))return res.status(400).json({mensaje:'Estado inválido. Usa: '+ESTADOS.join(', ')+'.'});
 if(!mongoose.isValidObjectId(req.params.id))return res.status(404).json({mensaje:'Pedido no encontrado.'});
 const pedido=await Pedido.findByIdAndUpdate(req.params.id,{estado},{new:true}).populate('usuario','nombre email');
 if(!pedido)return res.status(404).json({mensaje:'Pedido no encontrado.'});
 return res.json({mensaje:'Estado actualizado.',pedido});
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};
