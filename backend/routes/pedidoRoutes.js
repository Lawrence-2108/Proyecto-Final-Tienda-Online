// Rutas de pedidos: todas requieren que el usuario haya iniciado sesión
const express = require('express')
const router = express.Router()
const verificarToken = require('../middlewares/authMiddleware')
const { crearPedido, misPedidos } = require('../controllers/pedidoController')

router.post('/', verificarToken, crearPedido)
router.get('/mis-pedidos', verificarToken, misPedidos)

module.exports = router