require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

// Fotos: Opción B (URL de la imagen). Las imágenes de prueba están en frontend/img/productos
// y el servidor las publica en http://localhost:3000/img/productos/...
const productos = [
 { nombre: 'Mouse inalambrico', descripcion: 'Mouse optico con 6 botones, conexion inalambrica de 2.4 GHz y bateria de larga duracion.',
   precio: 850, categoria: 'accesorios', stock: 20, imagen: 'img/productos/mouse.svg' },
 { nombre: 'Teclado mecanico', descripcion: 'Teclado mecanico con switches azules, iluminacion LED y distribucion en espanol.',
   precio: 2950, categoria: 'accesorios', stock: 12, imagen: 'img/productos/teclado.svg' },
 { nombre: 'Webcam HD', descripcion: 'Camara web 1080p con microfono integrado, ideal para clases y reuniones en linea.',
   precio: 1800, categoria: 'accesorios', stock: 8, imagen: 'img/productos/webcam.svg' },
 { nombre: 'Audifonos Bluetooth', descripcion: 'Audifonos inalambricos con cancelacion de ruido y hasta 30 horas de bateria.',
   precio: 3200, categoria: 'audio', stock: 15, imagen: 'img/productos/audifonos.svg' },
 { nombre: 'Bocina portatil', descripcion: 'Bocina Bluetooth resistente al agua con sonido de 360 grados.',
   precio: 2400, categoria: 'audio', stock: 10, imagen: 'img/productos/bocina.svg' },
 { nombre: 'Monitor 24 pulgadas', descripcion: 'Monitor Full HD IPS de 24 pulgadas con 75 Hz y entradas HDMI y VGA.',
   precio: 8900, categoria: 'pantallas', stock: 5, imagen: 'img/productos/monitor.svg' }
]

const sembrar = async () => {
 try {
  if (!process.env.MONGODB_URI) throw new Error('Configura MONGODB_URI en el archivo .env')
  await mongoose.connect(process.env.MONGODB_URI)

  // Borrar datos anteriores
  await Producto.deleteMany({})
  await Usuario.deleteMany({})
  await Pedido.deleteMany({})

  await Producto.insertMany(productos)

  await Usuario.create({
   nombre: 'Administrador',
   email: 'admin@tienda.com',
   password: await bcrypt.hash('admin123', 10),
   rol: 'admin'
  })
  await Usuario.create({
   nombre: 'Cliente de prueba',
   email: 'cliente@tienda.com',
   password: await bcrypt.hash('cliente123', 10),
   rol: 'cliente'
  })

  console.log('Datos de prueba creados: ' + productos.length + ' productos, 1 administrador y 1 cliente.')
  console.log('Admin: admin@tienda.com / admin123  |  Cliente: cliente@tienda.com / cliente123')
 } catch (error) {
  console.error('Error al sembrar los datos:', error.message)
  process.exitCode = 1
 } finally {
  await mongoose.disconnect()
 }
}

sembrar()
