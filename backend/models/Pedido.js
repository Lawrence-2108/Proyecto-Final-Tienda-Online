const mongoose = require('mongoose');
const item = new mongoose.Schema({
 producto:{type:mongoose.Schema.Types.ObjectId,ref:'Producto',required:true},
 nombre:{type:String,required:true},
 precio:{type:Number,required:true,min:0},
 cantidad:{type:Number,required:true,min:1}
},{_id:false});
const schema = new mongoose.Schema({
 usuario:{type:mongoose.Schema.Types.ObjectId,ref:'Usuario',required:true},
 items:{type:[item],validate:{validator:v=>v.length>0,message:'El pedido debe tener al menos un producto.'}},
 total:{type:Number,required:true,min:0},
 estado:{type:String,enum:['pendiente','enviado','entregado'],default:'pendiente'},
 fecha:{type:Date,default:Date.now}
});
module.exports=mongoose.model('Pedido',schema);
