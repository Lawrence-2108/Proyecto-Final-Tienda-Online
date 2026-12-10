const router=require('express').Router();
const c=require('../controllers/pedidoController');
const autenticar=require('../middlewares/authMiddleware');
const permitirRol=require('../middlewares/roleMiddleware');
router.post('/',autenticar,permitirRol('cliente'),c.crearPedido);
router.get('/mis-pedidos',autenticar,permitirRol('cliente'),c.misPedidos);
router.get('/',autenticar,permitirRol('admin'),c.listarTodos);
router.put('/:id/estado',autenticar,permitirRol('admin'),c.cambiarEstado);
module.exports=router;
