const mongoose=require('mongoose');
const Producto=require('../models/Producto');
const CAMPOS=['nombre','descripcion','precio','categoria','stock','imagen'];
const idValido=id=>mongoose.isValidObjectId(id);
const escapar=texto=>texto.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const tomarCampos=body=>{const datos={};for(const c of CAMPOS)if(body&&body[c]!==undefined)datos[c]=body[c];return datos;};
const errorValidacion=error=>error.name==='ValidationError'||error.name==='CastError'?Object.values(error.errors||{}).map(e=>e.name==='CastError'?'El campo '+e.path+' tiene un valor inválido.':e.message).join(' ')||'Datos inválidos.':null;

// GET /productos?buscar=texto&categoria=nombre
exports.listar=async(req,res)=>{
 try{
 const filtro={};
 const {buscar,categoria}=req.query;
 if(typeof buscar==='string'&&buscar.trim())filtro.nombre={$regex:escapar(buscar.trim()),$options:'i'};
 if(typeof categoria==='string'&&categoria.trim())filtro.categoria=categoria.trim().toLowerCase();
 const productos=await Producto.find(filtro).sort({fechaCreacion:-1});
 return res.json(productos);
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};

// GET /productos/categorias
exports.categorias=async(req,res)=>{
 try{return res.json((await Producto.distinct('categoria')).sort());}
 catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};

exports.detalle=async(req,res)=>{
 try{
 if(!idValido(req.params.id))return res.status(404).json({mensaje:'Producto no encontrado.'});
 const producto=await Producto.findById(req.params.id);
 if(!producto)return res.status(404).json({mensaje:'Producto no encontrado.'});
 return res.json(producto);
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};

exports.crear=async(req,res)=>{
 try{
 const producto=await Producto.create(tomarCampos(req.body));
 return res.status(201).json({mensaje:'Producto creado.',producto});
 }catch(error){const m=errorValidacion(error);if(m)return res.status(400).json({mensaje:m});return res.status(500).json({mensaje:'Error interno del servidor.'});}
};

exports.actualizar=async(req,res)=>{
 try{
 if(!idValido(req.params.id))return res.status(404).json({mensaje:'Producto no encontrado.'});
 const producto=await Producto.findByIdAndUpdate(req.params.id,tomarCampos(req.body),{new:true,runValidators:true});
 if(!producto)return res.status(404).json({mensaje:'Producto no encontrado.'});
 return res.json({mensaje:'Producto actualizado.',producto});
 }catch(error){const m=errorValidacion(error);if(m)return res.status(400).json({mensaje:m});return res.status(500).json({mensaje:'Error interno del servidor.'});}
};

exports.eliminar=async(req,res)=>{
 try{
 if(!idValido(req.params.id))return res.status(404).json({mensaje:'Producto no encontrado.'});
 const producto=await Producto.findByIdAndDelete(req.params.id);
 if(!producto)return res.status(404).json({mensaje:'Producto no encontrado.'});
 return res.json({mensaje:'Producto eliminado.'});
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};
