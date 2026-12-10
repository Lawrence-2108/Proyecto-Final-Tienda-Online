# Proyecto Final — Tienda Online

Tienda en línea con panel de administración. Backend en Node.js + Express con arquitectura MVC, MongoDB (Mongoose) y autenticación con JWT. Frontend en HTML, CSS y JavaScript puro, servido por el mismo servidor.

**Materia:** Programación Web — Full Stack · **Docente:** Luis Soto

## Integrantes y división del trabajo

| Integrante | Matrícula | Área | Qué desarrolló |
|---|---|---|---|
| Law | *(pendiente)* | Autenticación y usuarios | Modelo Usuario, registro, login, JWT, roles, middlewares de autenticación y rol; pantallas de registro e inicio de sesión |
| David Cruz Sánchez (Davisito) | 2024-1873 | Productos y catálogo | Modelo Producto, CRUD de productos con foto, búsqueda y filtro por categoría; pantallas de catálogo y detalle |
| Loadi | *(pendiente)* | Carrito y pedidos | Modelo Pedido, creación de pedidos con descuento de stock, historial del cliente; pantallas de carrito y mis pedidos |
| Gregory Mota | 202010990 | Panel de administración y documentación | Panel de admin (productos con foto y estado de pedidos), rutas de pedidos del admin, script de siembra (seed), README e informe |

## Requisitos

- Node.js 18 o superior
- MongoDB instalado en la computadora o una base en MongoDB Atlas

## Instalación y ejecución

```bash
cd backend
npm install
```

Copia `.env.example` como `.env` y completa los valores:

| Variable | Ejemplo | Descripción |
|---|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/tienda` | Cadena de conexión de MongoDB (local o Atlas) |
| `PORT` | `3000` | Puerto del servidor |
| `JWT_SECRET` | *(texto aleatorio de 32 caracteres o más)* | Clave para firmar los tokens |

Para generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Luego, desde la carpeta `backend`:

```bash
npm run seed   # SOLO en una base de prueba desechable: borra usuarios, productos y pedidos
npm run dev    # inicia el servidor con nodemon
```

Abre **http://localhost:3000** en el navegador. El backend también sirve el frontend, así que no hace falta abrir otro servidor.

En Windows también se puede usar `INICIAR.bat`, que crea un `.env` local, instala las dependencias y abre el navegador (ejecuta `npm run seed` antes la primera vez).

## Credenciales de prueba

Se crean con `npm run seed`:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

## Fotos de los productos

Se usa la **Opción B**: cada producto guarda la URL de su imagen. El administrador escribe la URL en el formulario del panel y ve una vista previa. Las fotos de los productos de prueba están en `frontend/img/productos/` y se sirven en `http://localhost:3000/img/productos/...`, así que el proyecto se ve completo sin internet.

## Endpoints de la API

Las rutas protegidas reciben el token en el encabezado `Authorization: Bearer <token>`. Sin token responden 401 y con un rol que no corresponde responden 403.

| Método | Ruta | Acción | Acceso |
|---|---|---|---|
| POST | `/auth/registro` | Registrar un cliente | Público |
| POST | `/auth/login` | Iniciar sesión (devuelve el token) | Público |
| GET | `/auth/perfil` | Datos del usuario de la sesión | Con sesión |
| GET | `/productos` | Listar productos; acepta `?buscar=` (nombre) y `?categoria=` | Público |
| GET | `/productos/categorias` | Lista de categorías para el filtro | Público |
| GET | `/productos/:id` | Detalle de un producto | Público |
| POST | `/productos` | Crear un producto con foto | Admin |
| PUT | `/productos/:id` | Actualizar un producto | Admin |
| DELETE | `/productos/:id` | Eliminar un producto | Admin |
| POST | `/pedidos` | Crear un pedido desde el carrito | Cliente |
| GET | `/pedidos/mis-pedidos` | Historial de pedidos del cliente | Cliente |
| GET | `/pedidos` | Listar todos los pedidos | Admin |
| PUT | `/pedidos/:id/estado` | Cambiar el estado (`pendiente`, `enviado`, `entregado`) | Admin |

Ejemplo: `GET /productos?buscar=mouse&categoria=accesorios`

Códigos usados: 200, 201, 400 (datos inválidos o sin stock), 401, 403, 404 y 409 (correo ya registrado).

## Estructura

```
backend/
  app.js            servidor Express, rutas y archivos estáticos
  seed.js           datos de prueba (npm run seed)
  models/           Usuario, Producto, Pedido
  controllers/      lógica de cada recurso
  routes/           rutas de auth, productos y pedidos
  middlewares/      autenticación (JWT) y rol
frontend/
  index.html        catálogo con buscador y filtro
  producto.html     detalle del producto
  login.html, registro.html, cliente.html
  admin.html        panel de administración
  css/  js/  img/
```

## Notas

- El archivo `.env` y la carpeta `node_modules` no se suben a GitHub.
- Las contraseñas se guardan encriptadas con bcryptjs y nunca se devuelven.
- El carrito se guarda en `localStorage` (clave `carrito`) y se conserva al recargar la página.


## Estado de integración

Se incorporaron los archivos de productos y catálogo entregados por Davisito en ZIP, junto con los módulos de Law, Loadi y Gregory. Las rutas de pedidos ahora separan los roles cliente y admin. Pendiente ejecutar pruebas reales con MongoDB y navegador; revisar el PR antes de entregar. Las imágenes de prueba son ilustraciones SVG, no fotografías.
