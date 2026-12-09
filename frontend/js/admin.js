// Panel de administración (área de Gregory): productos y pedidos.
const $=s=>document.querySelector(s);
const formatoPrecio=n=>'RD$ '+Number(n).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2});
const formatoFecha=f=>new Date(f).toLocaleString('es-DO',{dateStyle:'medium',timeStyle:'short'});
function el(tag,props={},...hijos){const e=document.createElement(tag);Object.assign(e,props);e.append(...hijos);return e;}
function avisar(texto,exito=false){const m=$('#mensaje');m.textContent=texto;m.className=exito?'exito':'';}

const formProducto=$('#form-producto');
let editandoId=null;
let productos=[];

function vistaPrevia(){
 const url=formProducto.imagen.value.trim();const caja=$('#vista-previa');
 if(!url){caja.replaceChildren('Escribe la URL para ver la foto.');return;}
 const img=el('img',{src:url,alt:'Vista previa'});
 img.addEventListener('error',()=>caja.replaceChildren('No se pudo cargar la imagen. Revisa la URL.'));
 caja.replaceChildren(img,'Vista previa');
}

function limpiarFormulario(){
 editandoId=null;formProducto.reset();vistaPrevia();
 $('#t-form').textContent='Nuevo producto';$('#guardar').textContent='Crear producto';$('#cancelar').hidden=true;
}

function editar(p){
 editandoId=p._id;
 for(const c of ['nombre','categoria','precio','stock','descripcion','imagen'])formProducto[c].value=p[c];
 vistaPrevia();
 $('#t-form').textContent='Editar producto';$('#guardar').textContent='Guardar cambios';$('#cancelar').hidden=false;
 formProducto.scrollIntoView({behavior:'smooth'});
}

function leerFormulario(){
 const d={nombre:formProducto.nombre.value.trim(),categoria:formProducto.categoria.value.trim(),descripcion:formProducto.descripcion.value.trim(),imagen:formProducto.imagen.value.trim(),precio:Number(formProducto.precio.value),stock:Number(formProducto.stock.value)};
 if(!d.nombre||!d.categoria||!d.descripcion||!d.imagen)throw new Error('Completa nombre, categoría, descripción y foto.');
 if(formProducto.precio.value===''||!(d.precio>0))throw new Error('El precio debe ser mayor que 0.');
 if(formProducto.stock.value===''||!Number.isInteger(d.stock)||d.stock<0)throw new Error('El stock debe ser un número entero de 0 o más.');
 return d;
}

async function eliminar(p){
 if(!confirm('¿Eliminar "'+p.nombre+'"? Esta acción no se puede deshacer.'))return;
 try{avisar((await peticion('/productos/'+p._id,{method:'DELETE'})).mensaje,true);if(editandoId===p._id)limpiarFormulario();await cargarProductos();}
 catch(e){avisar(e.message);}
}

async function cargarProductos(){
 productos=await peticion('/productos');
 const cuerpo=$('#tabla-productos');
 cuerpo.replaceChildren(...productos.map(p=>{
  const bEditar=el('button',{type:'button',className:'secundario',textContent:'Editar'});bEditar.addEventListener('click',()=>editar(p));
  const bEliminar=el('button',{type:'button',className:'peligro',textContent:'Eliminar'});bEliminar.addEventListener('click',()=>eliminar(p));
  return el('tr',{},el('td',{},el('img',{src:p.imagen,alt:p.nombre,loading:'lazy'})),el('td',{textContent:p.nombre}),el('td',{textContent:p.categoria}),el('td',{textContent:formatoPrecio(p.precio)}),el('td',{textContent:p.stock}),el('td',{},el('div',{className:'botones'},bEditar,bEliminar)));
 }));
 if(!productos.length)cuerpo.append(el('tr',{},el('td',{colSpan:6,className:'vacio',textContent:'No hay productos.'})));
 $('#lista-categorias').replaceChildren(...[...new Set(productos.map(p=>p.categoria))].map(c=>el('option',{value:c})));
}

async function cargarPedidos(){
 const pedidos=await peticion('/pedidos');
 const cuerpo=$('#tabla-pedidos');
 cuerpo.replaceChildren(...pedidos.map(p=>{
  const select=el('select',{ariaLabel:'Estado del pedido',className:'estado-'+p.estado},...['pendiente','enviado','entregado'].map(e=>el('option',{value:e,textContent:e[0].toUpperCase()+e.slice(1),selected:e===p.estado})));
  select.addEventListener('change',async()=>{
   const anterior=p.estado;select.disabled=true;
   try{const r=await peticion('/pedidos/'+p._id+'/estado',{method:'PUT',body:JSON.stringify({estado:select.value})});p.estado=r.pedido.estado;select.className='estado-'+p.estado;avisar(r.mensaje,true);}
   catch(e){select.value=anterior;avisar(e.message);}
   finally{select.disabled=false;}
  });
  const cliente=p.usuario?p.usuario.nombre+' ('+p.usuario.email+')':'Usuario eliminado';
  const lista=el('ul',{},...p.items.map(i=>el('li',{textContent:i.cantidad+' x '+i.nombre})));
  return el('tr',{},el('td',{textContent:formatoFecha(p.fecha)}),el('td',{textContent:cliente}),el('td',{},lista),el('td',{textContent:formatoPrecio(p.total)}),el('td',{},select));
 }));
 if(!pedidos.length)cuerpo.append(el('tr',{},el('td',{colSpan:5,className:'vacio',textContent:'Todavía no hay pedidos.'})));
}

formProducto.addEventListener('submit',async e=>{
 e.preventDefault();
 const boton=$('#guardar');boton.disabled=true;
 try{
  const datos=leerFormulario();
  const r=editandoId?await peticion('/productos/'+editandoId,{method:'PUT',body:JSON.stringify(datos)}):await peticion('/productos',{method:'POST',body:JSON.stringify(datos)});
  avisar(r.mensaje,true);limpiarFormulario();await cargarProductos();
 }catch(err){avisar(err.message);}
 finally{boton.disabled=false;}
});
formProducto.imagen.addEventListener('change',vistaPrevia);
formProducto.imagen.addEventListener('blur',vistaPrevia);
$('#cancelar').addEventListener('click',limpiarFormulario);

(async()=>{
 const u=await protegerPagina('admin');if(!u)return;
 mostrarMenu(u);
 $('#bienvenida').textContent='Hola, '+u.nombre+'. Desde aquí gestionas los productos y los pedidos.';
 try{await Promise.all([cargarProductos(),cargarPedidos()]);}catch(e){avisar(e.message);}
})();
