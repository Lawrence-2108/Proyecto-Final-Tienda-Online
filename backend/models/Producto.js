const mongoose = require('mongoose');
const schema = new mongoose.Schema({
 nombre:{type:String,required:[true,'El nombre es obligatorio.'],trim:true,maxlength:120},
 descripcion:{type:String,required:[true,'La descripción es obligatoria.'],trim:true,maxlength:1000},
 precio:{type:Number,required:[true,'El precio es obligatorio.'],validate:{validator:v=>v>0,message:'El precio debe ser mayor que 0.'}},
 categoria:{type:String,required:[true,'La categoría es obligatoria.'],trim:true,lowercase:true,maxlength:60},
 stock:{type:Number,required:[true,'El stock es obligatorio.'],min:[0,'El stock no puede ser negativo.'],validate:{validator:Number.isInteger,message:'El stock debe ser un número entero.'}},
 imagen:{type:String,required:[true,'La imagen del producto es obligatoria.'],trim:true},
 fechaCreacion:{type:Date,default:Date.now}
});
module.exports=mongoose.model('Producto',schema);
