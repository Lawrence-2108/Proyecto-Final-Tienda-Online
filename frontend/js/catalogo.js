// Catálogo y detalle de productos (área de Davisito).
const formatoPrecio=n=>'RD$ '+Number(n).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2});
function leerCarrito(){try{const c=JSON.parse(localStorage.getItem('carrito'));return Array.isArray(c)?c:[];}catch(e){return [];}}
function agregarAlCarrito(p,cantidad=1){
 const carrito=leerCarrito();
 const item=carrito.find(i=>i.producto===p._id);
 const actual=item?item.cantidad:0;
 if(!Number.isInteger(cantidad)||cantidad<1||actual+cantidad>p.stock)throw new Error('Solo hay '+p.stock+' unidades disponibles.');
 if(item){item.cantidad+=cantidad;item.stock=p.stock;item.precio=p.precio;}else carrito.push({producto:p._id,nombre:p.nombre,precio:p.precio,imagen:p.imagen,stock:p.stock,cantidad});
 localStorage.setItem('carrito',JSON.stringify(carrito));
}
async function usuarioActual(){const token=localStorage.getItem('token');if(!token)return null;try{const res=await fetch(API+'/auth/perfil',{headers:{Authorization:'Bearer '+token}});if(!res.ok){localStorage.removeItem('token');localStorage.removeItem('usuario');return null;}return (await res.json()).usuario;}catch(e){return null;}}
function el(tag,props={},...hijos){const e=document.createElement(tag);Object.assign(e,props);e.append(...hijos);return e;}
function tarjeta(p,mensaje){
 const url='producto.html?id='+encodeURIComponent(p._id);
 const boton=el('button',{type:'button',textContent:p.stock>0?'Agregar al carrito':'Agotado',disabled:p.stock<1});
 boton.addEventListener('click',()=>{try{agregarAlCarrito(p);mensaje.className='exito';mensaje.textContent=p.nombre+' agregado al carrito.';}catch(e){mensaje.className='';mensaje.textContent=e.message;}});
 const img=el('img',{src:p.imagen,alt:p.nombre,loading:'lazy'});
 return el('article',{className:'tarjeta'},el('a',{href:url},img),el('div',{className:'info'},el('span',{className:'categoria',textContent:p.categoria}),el('h2',{},el('a',{href:url,textContent:p.nombre})),el('span',{className:'precio',textContent:formatoPrecio(p.precio)}),boton));
}
async function iniciarCatalogo(){
 mostrarMenu(await usuarioActual());
 const grid=document.querySelector('#productos'),buscar=document.querySelector('#buscar'),categoria=document.querySelector('#categoria'),mensaje=document.querySelector('#mensaje');
 try{for(const c of await peticion('/productos/categorias'))categoria.append(el('option',{value:c,textContent:c[0].toUpperCase()+c.slice(1)}));}catch(e){}
 let pedido=0;
 async function cargar(){
  const id=++pedido;
  const params=new URLSearchParams();
  if(buscar.value.trim())params.set('buscar',buscar.value.trim());
  if(categoria.value)params.set('categoria',categoria.value);
  try{
   const productos=await peticion('/productos'+(params.toString()?'?'+params:''));
   if(id!==pedido)return;
   grid.replaceChildren(...productos.map(p=>tarjeta(p,mensaje)));
   if(!productos.length)grid.append(el('p',{className:'vacio',textContent:'No se encontraron productos.'}));
  }catch(e){mensaje.className='';mensaje.textContent=e.message;}
 }
 let espera;
 buscar.addEventListener('input',()=>{clearTimeout(espera);espera=setTimeout(cargar,300);});
 categoria.addEventListener('change',cargar);
 cargar();
}
async function iniciarDetalle(){
 mostrarMenu(await usuarioActual());
 const cont=document.querySelector('#detalle'),mensaje=document.querySelector('#mensaje');
 const id=new URLSearchParams(location.search).get('id');
 try{
  if(!id)throw new Error('Producto no encontrado.');
  const p=await peticion('/productos/'+encodeURIComponent(id));
  document.title=p.nombre+' | Tienda';
  const cantidad=el('input',{type:'number',min:1,max:Math.max(p.stock,1),value:1,id:'cantidad'});
  const boton=el('button',{type:'button',textContent:'Agregar al carrito',disabled:p.stock<1});
  boton.addEventListener('click',()=>{const n=Number(cantidad.value);try{if(!Number.isInteger(n)||n<1)throw new Error('Indica una cantidad válida.');agregarAlCarrito(p,n);mensaje.className='exito';mensaje.textContent='Agregado al carrito.';}catch(e){mensaje.className='';mensaje.textContent=e.message;}});
  const stock=p.stock>0?el('p',{textContent:'Disponibles: '+p.stock}):el('p',{className:'agotado',textContent:'Agotado'});
  cont.replaceChildren(el('img',{src:p.imagen,alt:p.nombre}),el('div',{},el('span',{className:'categoria',textContent:p.categoria}),el('h1',{textContent:p.nombre}),el('p',{className:'precio',textContent:formatoPrecio(p.precio)}),el('p',{textContent:p.descripcion}),stock,el('div',{className:'cantidad'},el('label',{htmlFor:'cantidad',textContent:'Cantidad'}),cantidad),boton));
 }catch(e){cont.replaceChildren(el('p',{className:'vacio',textContent:e.message}),el('p',{},el('a',{href:'index.html',textContent:'Volver al catálogo'})));}
}
