// Modelo de Pedido: cada compra que hace un cliente
const mongoose = require('mongoose')

// Cada línea del pedido guarda el nombre y el precio del momento de la compra
const itemSchema = new mongoose.Schema({
    producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 },
    cantidad: {
        type: Number,
        required: true,
        min: 1,
        validate: { validator: Number.isInteger, message: 'La cantidad debe ser un entero' }
    }
}, { _id: false })

const pedidoSchema = new mongoose.Schema({
    // Referencia al usuario que hizo el pedido
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    items: {
        type: [itemSchema],
        validate: [(lista) => lista.length > 0, 'El pedido debe tener al menos un producto']
    },
    total: { type: Number, required: true, min: 0 },
    estado: { type: String, enum: ['pendiente', 'enviado', 'entregado'], default: 'pendiente' },
    fecha: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Pedido', pedidoSchema)