// Controlador de pedidos (área: carrito y pedidos)
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

// Devuelve al inventario el stock que ya se había descontado (si algo sale mal)
const devolverStock = async (descontados) => {
    for (const d of descontados) {
        await Producto.findByIdAndUpdate(d.id, { $inc: { stock: d.cantidad } })
    }
}

// POST /pedidos - Crear un pedido a partir del carrito
const crearPedido = async (req, res) => {
    // Productos cuyo stock ya se descontó: sirve para deshacerlo si hay un error
    const descontados = []

    try {
        // El navegador solo envía id y cantidad; el precio NUNCA se toma del navegador
        const { items } = req.body

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ mensaje: 'El pedido debe incluir al menos un producto' })
        }

        // Agrupamos por producto (si llega repetido, se suman las cantidades)
        const cantidades = new Map()
        for (const item of items) {
            const cantidad = Number(item.cantidad)
            if (!item.producto || !Number.isInteger(cantidad) || cantidad < 1) {
                return res.status(400).json({ mensaje: 'Cada producto necesita un id y una cantidad entera mayor que 0' })
            }
            const id = String(item.producto)
            cantidades.set(id, (cantidades.get(id) || 0) + cantidad)
        }

        // Buscamos los productos en la base de datos
        const ids = [...cantidades.keys()]
        const productos = await Producto.find({ _id: { $in: ids } })
        if (productos.length !== ids.length) {
            return res.status(404).json({ mensaje: 'Uno de los productos no existe' })
        }

        // Verificamos que haya stock suficiente de cada producto
        for (const producto of productos) {
            if (producto.stock < cantidades.get(String(producto._id))) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}`
                })
            }
        }

        // Descontamos el stock; la condición stock >= cantidad evita quedar en negativo
        for (const producto of productos) {
            const cantidad = cantidades.get(String(producto._id))
            const actualizado = await Producto.findOneAndUpdate(
                { _id: producto._id, stock: { $gte: cantidad } },
                { $inc: { stock: -cantidad } }
            )
            if (!actualizado) {
                // Alguien más compró al mismo tiempo: deshacemos lo descontado
                await devolverStock(descontados)
                return res.status(400).json({ mensaje: `Stock insuficiente para "${producto.nombre}"` })
            }
            descontados.push({ id: producto._id, cantidad })
        }

        // Armamos las líneas y recalculamos el total con los precios de la base de datos
        let total = 0
        const lineas = productos.map((producto) => {
            const cantidad = cantidades.get(String(producto._id))
            total += producto.precio * cantidad
            return { producto: producto._id, nombre: producto.nombre, precio: producto.precio, cantidad }
        })
        total = Math.round(total * 100) / 100

        // req.usuario lo deja el middleware de autenticación
        const usuarioId = req.usuario.id

        const pedido = await Pedido.create({ usuario: usuarioId, items: lineas, total })
        res.status(201).json(pedido)
    } catch (error) {
        // Si algo falló después de descontar, devolvemos el stock
        await devolverStock(descontados)

        if (error.name === 'CastError') {
            return res.status(400).json({ mensaje: 'Id de producto no valido' })
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: error.message })
        }
        res.status(500).json({ mensaje: 'Error al crear el pedido' })
    }
}

// GET /pedidos/mis-pedidos - Historial del cliente que inició sesión
const misPedidos = async (req, res) => {
    try {
        // Solo los pedidos de este usuario, del más reciente al más antiguo
        const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 })
        res.json(pedidos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener los pedidos' })
    }
}

module.exports = { crearPedido, misPedidos }

const mongoose=require('mongoose');

const ESTADOS=['pendiente','enviado','entregado'];

// Funciones del cliente (área de Loadi): crear pedido y mis pedidos.
// Loadi agrega aquí exports.crear y exports.misPedidos.

// GET /pedidos (admin): todos los pedidos, del más reciente al más antiguo
module.exports.listarTodos=async(req,res)=>{
 try{
 const pedidos=await Pedido.find().populate('usuario','nombre email').sort({fecha:-1});
 return res.json(pedidos);
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};

// PUT /pedidos/:id/estado (admin)
module.exports.cambiarEstado=async(req,res)=>{
 try{
 const {estado}=req.body||{};
 if(!ESTADOS.includes(estado))return res.status(400).json({mensaje:'Estado inválido. Usa: '+ESTADOS.join(', ')+'.'});
 if(!mongoose.isValidObjectId(req.params.id))return res.status(404).json({mensaje:'Pedido no encontrado.'});
 const pedido=await Pedido.findByIdAndUpdate(req.params.id,{estado},{new:true}).populate('usuario','nombre email');
 if(!pedido)return res.status(404).json({mensaje:'Pedido no encontrado.'});
 return res.json({mensaje:'Estado actualizado.',pedido});
 }catch(error){return res.status(500).json({mensaje:'Error interno del servidor.'});}
};
