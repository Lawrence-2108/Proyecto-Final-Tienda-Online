const CLAVE_CARRITO = 'carrito';
const leerCarrito = () => JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
const guardarCarrito = c => localStorage.setItem(CLAVE_CARRITO, JSON.stringify(c));
const dinero = n => 'RD$ ' + Number(n).toFixed(2);

// La usan el catálogo y el detalle: agregarAlCarrito(producto)
function agregarAlCarrito(p) {
  const carrito = leerCarrito();
  const item = carrito.find(i => i.producto === p._id);
  if (item) item.cantidad = Math.min(item.cantidad + 1, p.stock);
  else if (p.stock > 0) carrito.push({ producto: p._id, nombre: p.nombre, precio: p.precio, imagen: p.imagen, stock: p.stock, cantidad: 1 });
  guardarCarrito(carrito);
}

function crear(etiqueta, texto, clase) {
  const el = document.createElement(etiqueta);
  if (texto) el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}

const avisar = texto => { document.querySelector('#mensaje').textContent = texto; };

function pintarCarrito() {
  const zona = document.querySelector('#contenido');
  const carrito = leerCarrito();
  zona.replaceChildren();
  if (!carrito.length) {
    zona.append(crear('p', 'Tu carrito está vacío. Agrega productos desde el catálogo.'));
    return;
  }
  carrito.forEach((item, n) => {
    const fila = crear('div', '', 'linea');
    const img = crear('img');
    img.src = /^https?:/.test(item.imagen) ? item.imagen : '/' + item.imagen;
    img.alt = item.nombre;
    const cantidad = crear('input');
    cantidad.type = 'number';
    cantidad.min = 1;
    cantidad.max = item.stock;
    cantidad.value = item.cantidad;
    cantidad.setAttribute('aria-label', 'Cantidad de ' + item.nombre);
    cantidad.onchange = () => {
      item.cantidad = Math.max(1, Math.min(Math.floor(cantidad.value) || 1, item.stock));
      guardarCarrito(carrito);
      pintarCarrito();
    };
    const quitar = crear('button', 'Quitar');
    quitar.onclick = () => {
      carrito.splice(n, 1);
      guardarCarrito(carrito);
      pintarCarrito();
    };
    fila.append(img, crear('span', item.nombre + ' (' + dinero(item.precio) + ')'), cantidad, quitar);
    zona.append(fila);
  });
  const total = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const boton = crear('button', 'Realizar pedido');
  boton.onclick = async () => {
    boton.disabled = true;
    try {
      const items = carrito.map(({ producto, cantidad }) => ({ producto, cantidad }));
      await peticion('/pedidos', { method: 'POST', body: JSON.stringify({ items }) });
      localStorage.removeItem(CLAVE_CARRITO);
      location.href = 'mis-pedidos.html';
    } catch (e) {
      avisar(e.message);
      boton.disabled = false;
    }
  };
  zona.append(crear('p', 'Total: ' + dinero(total), 'total'), boton);
}

async function pintarPedidos() {
  const zona = document.querySelector('#contenido');
  try {
    const pedidos = await peticion('/pedidos/mis-pedidos');
    if (!pedidos.length) zona.append(crear('p', 'Todavía no has hecho pedidos.'));
    pedidos.forEach(p => {
      const caja = crear('section', '', 'pedido');
      const lista = crear('ul');
      p.items.forEach(i => lista.append(crear('li', i.cantidad + ' x ' + i.nombre + ' (' + dinero(i.precio) + ')')));
      caja.append(
        crear('h2', new Date(p.fecha).toLocaleString('es-DO')),
        lista,
        crear('p', 'Total: ' + dinero(p.total)),
        crear('p', 'Estado: ' + p.estado)
      );
      zona.append(caja);
    });
  } catch (e) {
    avisar(e.message);
  }
}

(async () => {
  const pagina = document.querySelector('main').dataset.pagina;
  if (!pagina) return; // en catálogo y detalle solo se usa agregarAlCarrito
  const usuario = await protegerPagina('cliente');
  if (!usuario) return;
  mostrarMenu(usuario);
  for (const [texto, url] of [['Carrito', 'carrito.html'], ['Mis pedidos', 'mis-pedidos.html']]) {
    const a = crear('a', texto);
    a.href = url;
    document.querySelector('nav').prepend(a);
  }
  if (pagina === 'carrito') pintarCarrito();
  else pintarPedidos();
})();