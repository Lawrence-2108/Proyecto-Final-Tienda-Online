module.exports=(...roles)=>(req,res,next)=>{
 if(!req.usuario)return res.status(401).json({mensaje:'Inicia sesión.'});
 if(!roles.includes(req.usuario.rol))return res.status(403).json({mensaje:'No tienes permisos para esta acción.'});
 next();
};
