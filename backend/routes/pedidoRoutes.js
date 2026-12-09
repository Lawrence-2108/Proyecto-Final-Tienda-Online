const router=require('express').Router();
const c=require('../controllers/pedidoController');
const autenticar=require('../middlewares/authMiddleware');
const permitirRol=require('../middlewares/roleMiddleware');
// Rutas del cliente (área de Loadi), antes de las rutas con :id:
// router.post('/',autenticar,permitirRol('cliente'),c.crear);
// router.get('/mis-pedidos',autenticar,permitirRol('cliente'),c.misPedidos);
router.get('/',autenticar,permitirRol('admin'),c.listarTodos);
router.put('/:id/estado',autenticar,permitirRol('admin'),c.cambiarEstado);
module.exports=router;
