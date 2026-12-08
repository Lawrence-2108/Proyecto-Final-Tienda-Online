const mongoose = require('mongoose');
const schema = new mongoose.Schema({
 nombre:{type:String,required:true,trim:true,maxlength:100},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 password:{type:String,required:true,select:false},
 rol:{type:String,enum:['cliente','admin'],default:'cliente'},
 fechaRegistro:{type:Date,default:Date.now}
});
schema.set('toJSON',{transform(doc,ret){delete ret.password;return ret;}});
module.exports=mongoose.model('Usuario',schema);
