# Proyecto Final — Tienda Online

Base de autenticación (Law). Node.js, Express, MongoDB, JWT y HTML/CSS/JS. El catálogo, pedidos, panel definitivo y seed completo quedan pendientes del equipo.

## Ejecutar
Instalar Node.js y disponer de MongoDB local o Atlas. Desde backend: npm install; copiar .env.example a .env y configurar MONGODB_URI, PORT=3000 y JWT_SECRET (secreto aleatorio de 32 caracteres o más). Generar secreto con node -e "console.log(require('crypto').randomBytes(32).toString('hex'))". Ejecutar npm run dev y abrir http://localhost:3000.
Para admin de prueba únicamente en base desechable, configurar PERMITIR_ADMIN_PRUEBA=si y ejecutar node crearAdminPrueba.js. Credenciales locales: admin@tienda.com / admin123. Eliminar variable después. No usar en producción.

## API
POST /auth/registro, POST /auth/login, GET /auth/perfil (Bearer token). GET /prueba/admin y /prueba/cliente son demostraciones.
Usar require('../middlewares/authMiddleware') y require('../middlewares/roleMiddleware') en rutas privadas; autenticar seguido de permitirRol('admin') o permitirRol('cliente'). Identidad: req.usuario.id. El registro siempre crea cliente. El seed debe aplicar bcrypt.hash antes de Usuario.create. El frontend usa peticion(ruta, opciones), protegerPagina(rol) y mostrarMenu(usuario). Adaptar las páginas de prueba a las vistas finales.

## Equipo
Law: autenticación. Davisito: productos y catálogo. Loadi: carrito y pedidos. Gregory: panel admin, seed y documentación. Cada integrante debe revisar, probar y realizar sus propios commits. No subir .env ni node_modules.

## Pruebas pendientes
MongoDB y pruebas HTTP reales: registro 201, duplicado 409, inválido 400; login válido 200, incorrecto 401; admin sin token 401, cliente 403, admin 200. No devolver contraseñas. El código es una base parcial, no la entrega final.
