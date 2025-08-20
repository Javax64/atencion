#!/usr/bin/env python3
"""
Crea la estructura multi-módulo del frontend (Atención, Diseño, Organización, Usuarios)
con HTMLs, JS compartidos y CSS base. No sobreescribe archivos existentes.
Uso:
  python bootstrap_frontend.py
  python bootstrap_frontend.py --dir ./mi-panel
"""
import os, argparse, textwrap

ROOT = "frontend"

FILES = {
  "index.html": """<!doctype html><html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>WilaYapa — Panel</title><link rel="stylesheet" href="./static/css/app.css"/></head><body class="center"><div class="card" style="max-width:520px;margin:10vh auto;text-align:center;"><h1>Panel WilaYapa</h1><p>Elige un módulo</p><p><a class="btn btn--primary" href="./pages/atencion.html">Atención</a> <a class="btn" href="./pages/diseno.html">Diseño</a> <a class="btn" href="./pages/organizacion.html">Organización</a> <a class="btn" href="./pages/usuarios.html">Usuarios</a></p></div></body></html>""",

  "pages/atencion.html": """<!doctype html><html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>WilaYapa — Atención</title><link rel="stylesheet" href="../static/css/app.css"/></head><body data-page="atencion"><header class="topbar"><div class="brand">WilaYapa</div><nav class="tabs"><a class="tab tab--active" href="./atencion.html">Atención</a><a class="tab" href="./diseno.html">Diseño</a><a class="tab" href="./organizacion.html">Organización</a><a class="tab" href="./usuarios.html">Usuarios</a></nav><div class="topbar__actions"><button id="btnNuevoPedido" class="btn btn--primary">+ Crear pedido</button><input id="inputBuscar" class="input" placeholder="Buscar pedido…"/></div></header><main class="layout"><aside class="sidebar"><ul id="listaPedidos" class="list list--orders"></ul></aside><section class="content"><div id="detallePedido" class="card card--placeholder"><p>Selecciona un pedido.</p></div></section></main><div id="modal" class="modal" hidden><div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><header class="modal__header"><h3 id="modalTitle">Título</h3><button class="icon-btn" data-modal-close aria-label="Cerrar">✕</button></header><div class="modal__body" id="modalBody"></div><footer class="modal__footer" id="modalFooter"></footer></div></div><script type="module" src="../static/js/pages/atencion.js"></script></body></html>""",

  "pages/diseno.html": """<!doctype html><html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>WilaYapa — Diseño</title><link rel="stylesheet" href="../static/css/app.css"/></head><body data-page="diseno"><header class="topbar"><div class="brand">WilaYapa</div><nav class="tabs"><a class="tab" href="./atencion.html">Atención</a><a class="tab tab--active" href="./diseno.html">Diseño</a><a class="tab" href="./organizacion.html">Organización</a><a class="tab" href="./usuarios.html">Usuarios</a></nav><div class="topbar__actions"><input id="inputBuscarDiseno" class="input" placeholder="Buscar diseño…"/></div></header><main class="layout"><aside class="sidebar"><ul id="listaDisenos" class="list"></ul></aside><section class="content"><div id="detalleDiseno" class="card card--placeholder"><p>Selecciona un diseño.</p></div></section></main><div id="modal" class="modal" hidden><div class="modal__dialog"><header class="modal__header"><h3 id="modalTitle">Título</h3><button class="icon-btn" data-modal-close>✕</button></header><div class="modal__body" id="modalBody"></div><footer class="modal__footer" id="modalFooter"></footer></div></div><script type="module" src="../static/js/pages/diseno.js"></script></body></html>""",

  "pages/organizacion.html": """<!doctype html><html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>WilaYapa — Organización</title><link rel="stylesheet" href="../static/css/app.css"/></head><body data-page="organizacion"><header class="topbar"><div class="brand">WilaYapa</div><nav class="tabs"><a class="tab" href="./atencion.html">Atención</a><a class="tab" href="./diseno.html">Diseño</a><a class="tab tab--active" href="./organizacion.html">Organización</a><a class="tab" href="./usuarios.html">Usuarios</a></nav><div class="topbar__actions"><button id="btnNuevaCarpeta" class="btn btn--primary">+ Nueva carpeta</button></div></header><main class="layout"><aside class="sidebar"><ul id="listaCarpetas" class="list"></ul></aside><section class="content"><div id="detalleCarpeta" class="card card--placeholder"><p>Selecciona o crea una carpeta.</p></div></section></main><div id="modal" class="modal" hidden><div class="modal__dialog"><header class="modal__header"><h3 id="modalTitle">Título</h3><button class="icon-btn" data-modal-close>✕</button></header><div class="modal__body" id="modalBody"></div><footer class="modal__footer" id="modalFooter"></footer></div></div><script type="module" src="../static/js/pages/organizacion.js"></script></body></html>""",

  "pages/usuarios.html": """<!doctype html><html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>WilaYapa — Usuarios</title><link rel="stylesheet" href="../static/css/app.css"/></head><body data-page="usuarios"><header class="topbar"><div class="brand">WilaYapa</div><nav class="tabs"><a class="tab" href="./atencion.html">Atención</a><a class="tab" href="./diseno.html">Diseño</a><a class="tab" href="./organizacion.html">Organización</a><a class="tab tab--active" href="./usuarios.html">Usuarios</a></nav><div class="topbar__actions"><button id="btnNuevoUsuario" class="btn btn--primary">+ Nuevo</button></div></header><main class="layout"><aside class="sidebar"><ul id="listaUsuarios" class="list"></ul></aside><section class="content"><div id="detalleUsuario" class="card card--placeholder"><p>Selecciona o crea un usuario.</p></div></section></main><div id="modal" class="modal" hidden><div class="modal__dialog"><header class="modal__header"><h3 id="modalTitle">Título</h3><button class="icon-btn" data-modal-close>✕</button></header><div class="modal__body" id="modalBody"></div><footer class="modal__footer" id="modalFooter"></footer></div></div><script type="module" src="../static/js/pages/usuarios.js"></script></body></html>""",

  "static/js/core/config.js": """export const CONFIG = { baseURL: '' };
export function apiURL(path){ const b=(CONFIG.baseURL||'').replace(/\\/+$/,''); return b+path; }
export function wsURL(path){ const proto=location.protocol==='https:'?'wss':'ws'; const host = CONFIG.baseURL? new URL(CONFIG.baseURL).host : location.host; return `${proto}://${host}${path}`; }""",

  "static/js/core/api.js": """import { apiURL } from './config.js';
async function http(method, path, body, extra={}){ const opts={ method, headers:{'Accept':'application/json'}, ...extra };
 if(body && !(body instanceof FormData)){ opts.headers['Content-Type']='application/json'; opts.body=JSON.stringify(body); }
 else if(body instanceof FormData){ opts.body=body; }
 const res=await fetch(apiURL(path), opts); if(!res.ok) throw new Error(`${res.status} ${res.statusText}`);
 const ct=res.headers.get('content-type')||''; return ct.includes('application/json')?res.json():res.text(); }
export const Api = {
  listPedidos(){ return http('GET','/api/pedidos'); },
  getPedido(id){ return http('GET',`/api/pedidos/${id}?include=personalizados,imagenes`); },
  createPedido(p){ return http('POST','/api/pedidos',p); },
  uploadImagenes(endpoint, files){ const fd=new FormData(); [...files].forEach(f=>fd.append('files',f)); return http('POST',endpoint,fd); },
  deleteImagen(g, imgId){ return http('DELETE',`${g}/${imgId}`); },
  setEstadoPersonalizado(id, estado){ return http('PATCH',`/api/personalizados/${id}`,{estado}); },
  setProducto(id, producto_id){ return http('PATCH',`/api/personalizados/${id}`,{producto_id}); },
  saveGorro(id, gorro){ return http('PATCH',`/api/personalizados/${id}`,{gorro}); },
  listCarpetas(){ return http('GET','/api/organizacion/carpetas'); },
  createCarpeta(d){ return http('POST','/api/organizacion/carpetas',d); },
  getCarpeta(id){ return http('GET',`/api/organizacion/carpetas/${id}`); },
  listUsuarios(){ return http('GET','/api/usuarios'); },
  createUsuario(u){ return http('POST','/api/usuarios',u); },
  getUsuario(id){ return http('GET',`/api/usuarios/${id}`); },
  updateUsuario(id,u){ return http('PATCH',`/api/usuarios/${id}`,u); },
};""",

  "static/js/core/ws.js": """import { wsURL } from './config.js';
export function connectWS(path, { onEvent, onOpen, onClose, onError } = {}){
  const url = wsURL(path); let ws;
  function open(){ ws = new WebSocket(url);
    ws.addEventListener('open', e=>onOpen?.(e));
    ws.addEventListener('message', e=>{ try{ onEvent?.(JSON.parse(e.data)); }catch(err){ console.debug('WS JSON error', err); }});
    ws.addEventListener('error', e=>onError?.(e));
    ws.addEventListener('close', ()=>{ onClose?.(); setTimeout(open, 1500); });
  } open(); return { send:(o)=>ws?.send(JSON.stringify(o)), close:()=>ws?.close() };
}""",

  "static/js/utils/dom.js": """export const qs=(s,r=document)=>r.querySelector(s);
export const qsa=(s,r=document)=>[...r.querySelectorAll(s)];
export const el=(tag,attrs={},children=[])=>{ const n=document.createElement(tag);
 Object.entries(attrs).forEach(([k,v])=> k==='class'? n.className=v : n.setAttribute(k,v));
 (Array.isArray(children)?children:[children]).filter(Boolean).forEach(c=> n.append(c.nodeType?c:document.createTextNode(c)));
 return n; };""",

  "static/js/ui/accordion.js": """export function initAccordion(rootSel){
  const root=typeof rootSel==='string'?document.querySelector(rootSel):rootSel; if(!root) return;
  root.querySelectorAll('[data-acc-toggle]').forEach(btn=>{
    btn.addEventListener('click', ()=>{ const item=btn.closest('.accordion__item');
      const exp=item.getAttribute('aria-expanded')==='true'; item.setAttribute('aria-expanded',exp?'false':'true'); btn.textContent=exp?'Mostrar':'Ocultar'; });
  });
}""",

  "static/js/ui/modal.js": """const modal=document.getElementById('modal'); const body=document.getElementById('modalBody'); const footer=document.getElementById('modalFooter'); const title=document.getElementById('modalTitle');
export function openModal({title:t, body:b, footer:f, onOpen}){ title.textContent=t||''; body.innerHTML=b||''; footer.innerHTML=f||`<button class="btn" data-modal-close>Cerrar</button>`; modal.hidden=false;
  modal.addEventListener('click', handleBackdrop); modal.querySelectorAll('[data-modal-close]').forEach(btn=> btn.addEventListener('click', closeModal, { once:true })); onOpen?.(); }
function handleBackdrop(e){ if(e.target===modal) closeModal(); }
export function closeModal(){ modal.hidden=true; }""",

  "static/js/ui/dropzone.js": """export function initDropzones(Api, onUploaded){
  document.querySelectorAll('[data-drop]').forEach(drop=>{
    const input=drop.querySelector('input[type="file"]')||(()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.hidden=true;drop.appendChild(i);return i;})();
    const endpoint=drop.dataset.uploadEndpoint; const select=()=>input.click(); const handle=(files)=>{ if(!files?.length) return; Api.uploadImagenes(endpoint, files).then(()=>onUploaded?.()); };
    drop.addEventListener('click', select);
    drop.addEventListener('dragover', e=>{ e.preventDefault(); drop.classList.add('drop--over'); });
    drop.addEventListener('dragleave', ()=> drop.classList.remove('drop--over'));
    drop.addEventListener('drop', e=>{ e.preventDefault(); drop.classList.remove('drop--over'); handle(e.dataTransfer.files); });
    input.addEventListener('change', e=> handle(e.target.files));
  });
}""",

  "static/js/ui/gallery.js": """import { openModal } from './modal.js';
export function initGallery(Api){
  document.querySelectorAll('[data-gallery]').forEach(g=>{
    g.addEventListener('click', async (e)=>{
      const btn=e.target.closest('[data-view],[data-delete]'); if(!btn) return;
      const fig=e.target.closest('.thumb'); const imgId=fig?.dataset?.imgId; const galleryEndpoint=g.dataset.galleryEndpoint;
      if(btn.hasAttribute('data-view')){ openModal({ title:'Vista previa', body:`<img src="${btn.dataset.src}" style="max-width:100%;border-radius:12px">` }); }
      if(btn.hasAttribute('data-delete')){ if(!confirm('¿Eliminar imagen?')) return; await Api.deleteImagen(galleryEndpoint, imgId); fig.remove(); }
    });
  });
}""",

  "static/js/pages/atencion.js": """import { Api } from '../core/api.js';
import { connectWS } from '../core/ws.js';
import { initAccordion } from '../ui/accordion.js';
import { initDropzones } from '../ui/dropzone.js';
import { initGallery } from '../ui/gallery.js';
import { openModal } from '../ui/modal.js';

const state={ pedidos:[], pedidoSel:null };
const lista=document.getElementById('listaPedidos'); const detalle=document.getElementById('detallePedido');
const buscar=document.getElementById('inputBuscar'); const btnNuevo=document.getElementById('btnNuevoPedido');

init();
async function init(){
  try{ state.pedidos=await Api.listPedidos(); renderList(state.pedidos); }catch(e){ console.error(e); }
  connectWS('/ws/atencion', { onEvent: handleWS });
  buscar?.addEventListener('input', e=>{ const q=e.target.value.toLowerCase().trim(); renderList(state.pedidos.filter(p=>p.codigo.toLowerCase().includes(q)||p.cliente.toLowerCase().includes(q))); });
  btnNuevo?.addEventListener('click', openCrearPedidoModal);
}
function renderList(items){ lista.innerHTML=''; items.forEach(p=>{ const li=document.createElement('li'); li.className='order';
  li.innerHTML=`<div class="order__meta"><span class="order__code">${p.codigo}</span><span class="small">${p.cliente}</span></div><span class="badge">${p.estado}</span>`;
  li.addEventListener('click', async ()=>{ state.pedidoSel=await Api.getPedido(p.id); renderDetalle(state.pedidoSel); [...lista.children].forEach(x=>x.setAttribute('aria-selected','false')); li.setAttribute('aria-selected','true'); });
  lista.appendChild(li); }); }
function renderDetalle(p){ if(!p){ detalle.innerHTML=''; return; } detalle.classList.remove('card--placeholder');
  detalle.innerHTML=`<div class="section"><h2>Pedido ${p.codigo} <span class="small">• ${p.cliente}</span></h2></div><div class="accordion" id="accPers">${p.personalizados.map(renderPer).join('')}</div>`;
  initAccordion('#accPers'); initDropzones(Api, ()=>{}); initGallery(Api);
}
function renderPer(per){ const zipHref=`/api/pedidos/${per.pedido_id}/disenos/${per.id}/imagenes.zip`;
  return `<div class="accordion__item" data-per-id="${per.id}" aria-expanded="false"><div class="accordion__header"><div class="accordion__title"><strong>${per.codigo}</strong><span class="small">${per.producto?.nombre||'— sin producto —'}</span><span class="badge">${per.estado}</span></div><div><a class="btn btn--ghost" data-zip href="${zipHref}" download>Descargar .zip</a><button class="btn" data-acc-toggle>Mostrar</button></div></div><div class="accordion__body"><div class="grid grid--2"><section><h3 class="small">Imágenes</h3><div class="drop" data-drop data-upload-endpoint="/api/pedidos/${per.pedido_id}/disenos/${per.id}/imagenes">Arrastra aquí o haz click<input type="file" accept="image/*" multiple hidden></div><div class="gallery" data-gallery data-gallery-endpoint="/api/pedidos/${per.pedido_id}/disenos/${per.id}/imagenes">${(per.imagenes||[]).map(img=>`<figure class="thumb" data-img-id="${img.id}"><img src="${img.thumb_url}" alt="${img.nombre}"><div class="thumb__actions"><button class="btn btn--ghost" data-view data-src="${img.url}">Ampliar</button><a class="btn btn--ghost" href="${img.url}" download>Descargar</a><button class="btn btn--danger" data-delete>Eliminar</button></div></figure>`).join('')}</div></section><section><h3 class="small">Aplicación del producto</h3><div class="field"><label>Producto</label><select class="select" data-producto-select data-endpoint="/api/catalogo/productos">${per.producto?`<option value="${per.producto.id}" selected>${per.producto.nombre}</option>`:`<option value="">— Seleccionar —</option>`}</select></div><div class="field"><label>Datos de gorra</label><div class="kv"><span class="small">Nombre</span><input class="select" data-gorro-nombre value="${per.gorro?.nombre||''}"/><span class="small">Talla</span><input class="select" data-gorro-talla value="${per.gorro?.talla||''}"/><span class="small">Material</span><input class="select" data-gorro-material value="${per.gorro?.material||''}"/><span class="small">Notas</span><textarea class="textarea" data-gorro-notas>${per.gorro?.notas||''}</textarea></div></div><div class="field"><label>Estado</label><div class="grid grid--3">${['pendiente','espera','aprobado','modificacion','plantilla'].map(e=>`<button class="btn" data-set-estado="${e}">${e}</button>`).join('')}</div></div></section></div></div></div>`;
}
function handleWS({type, payload}){ if(type==='pedido.created'){ state.pedidos.unshift(payload); renderList(state.pedidos); } }
function openCrearPedidoModal(){ openModal({ title:'Crear pedido', body:`<div class="grid"><div class="field"><label>Cliente</label><input id="npCliente" class="select"></div><div class="field"><label>Notas</label><textarea id="npNotas" class="textarea"></textarea></div><div class="field"><label>Personalizados</label><input id="npCount" type="number" class="select" value="1" min="1"></div></div>`, footer:`<button class="btn" data-modal-close>Cancelar</button><button class="btn btn--primary" id="npCrear">Crear</button>`, onOpen(){ document.getElementById('npCrear').addEventListener('click', async ()=>{ const cliente=document.getElementById('npCliente').value.trim(); const notas=document.getElementById('npNotas').value.trim(); const personalizados=Math.max(1, Number(document.getElementById('npCount').value||1)); const nuevo=await Api.createPedido({ cliente, notas, personalizados }); state.pedidos.unshift(nuevo); renderList(state.pedidos); document.querySelector('[data-modal-close]').click(); }); } }); }""",

  "static/js/pages/diseno.js": """import { Api } from '../core/api.js'; import { connectWS } from '../core/ws.js';
const lista=document.getElementById('listaDisenos'); const detalle=document.getElementById('detalleDiseno');
init();
function init(){ connectWS('/ws/diseno', { onEvent:(e)=>{} }); lista.innerHTML='<li class="card">Cargar diseños…</li>'; }""",

  "static/js/pages/organizacion.js": """import { Api } from '../core/api.js'; import { openModal } from '../ui/modal.js';
const lista=document.getElementById('listaCarpetas'); const detalle=document.getElementById('detalleCarpeta'); const btnNueva=document.getElementById('btnNuevaCarpeta');
init();
async function init(){ btnNueva.addEventListener('click', nuevaCarpeta); try{ const carpetas=await Api.listCarpetas(); renderList(carpetas||[]); }catch(e){ console.error(e); } }
function renderList(items){ lista.innerHTML=''; items.forEach(c=>{ const li=document.createElement('li'); li.innerHTML=`<div class="order__meta"><span class="order__code">${c.codigo||('CARP-'+c.id)}</span><span class="small">${c.nombre}</span></div>`; li.addEventListener('click', async ()=>{ const data=await Api.getCarpeta(c.id); detalle.classList.remove('card--placeholder'); detalle.innerHTML=`<h2>${data.nombre}</h2><p class="small">${data.descripcion||''}</p>`; }); lista.appendChild(li); }); }
function nuevaCarpeta(){ openModal({ title:'Nueva carpeta', body:`<div class="grid"><div class="field"><label>Nombre</label><input id="carpNombre" class="select"/></div><div class="field"><label>Descripción</label><textarea id="carpDesc" class="textarea"></textarea></div></div>`, footer:`<button class="btn" data-modal-close>Cancelar</button><button class="btn btn--primary" id="carpCrear">Crear</button>`, onOpen(){ document.getElementById('carpCrear').addEventListener('click', async ()=>{ const nombre=document.getElementById('carpNombre').value.trim(); const descripcion=document.getElementById('carpDesc').value.trim(); await Api.createCarpeta({ nombre, descripcion }); location.reload(); }); } }); }""",

  "static/js/pages/usuarios.js": """import { Api } from '../core/api.js'; import { openModal } from '../ui/modal.js';
const lista=document.getElementById('listaUsuarios'); const detalle=document.getElementById('detalleUsuario'); const btnNuevo=document.getElementById('btnNuevoUsuario');
init();
async function init(){ btnNuevo.addEventListener('click', nuevoUsuario); try{ const users=await Api.listUsuarios(); render(users||[]); }catch(e){ console.error(e); } }
function render(items){ lista.innerHTML=''; items.forEach(u=>{ const li=document.createElement('li'); li.innerHTML=`<div class="order__meta"><span class="order__code">${u.nombre}</span><span class="small">${u.rol||'—'}</span></div>`; li.addEventListener('click', async ()=>{ const data=await Api.getUsuario(u.id); detalle.classList.remove('card--placeholder'); detalle.innerHTML=`<h2>${data.nombre}</h2><p class="small">${data.email||''}</p><div class="field"><label>Rol</label><input id="usrRol" class="select" value="${data.rol||''}"/></div><button class="btn" id="usrGuardar">Guardar</button>`; document.getElementById('usrGuardar').addEventListener('click', async ()=>{ await Api.updateUsuario(u.id, { rol: document.getElementById('usrRol').value.trim() }); alert('Actualizado'); }); }); lista.appendChild(li); }); }
function nuevoUsuario(){ openModal({ title:'Nuevo usuario', body:`<div class="grid"><div class="field"><label>Nombre</label><input id="nuNombre" class="select"/></div><div class="field"><label>Email</label><input id="nuEmail" class="select"/></div><div class="field"><label>Rol</label><input id="nuRol" class="select"/></div></div>`, footer:`<button class="btn" data-modal-close>Cancelar</button><button class="btn btn--primary" id="nuCrear">Crear</button>`, onOpen(){ document.getElementById('nuCrear').addEventListener('click', async ()=>{ const nombre=document.getElementById('nuNombre').value.trim(); const email=document.getElementById('nuEmail').value.trim(); const rol=document.getElementById('nuRol').value.trim(); await Api.createUsuario({ nombre, email, rol }); location.reload(); }); } }); }""",

  "static/css/app.css": textwrap.dedent("""\
    :root{--bg:#0b0d12;--panel:#131722;--muted:#a8b3cf;--ink:#e7ecf3;--brand:#27c3c3;--ok:#2ecc71;--warn:#f39c12;--error:#e74c3c;--info:#3498db;--shadow:0 8px 24px rgba(0,0,0,.25);--radius:14px;--gap:12px;font-synthesis-weight:none;}
    *{box-sizing:border-box} html,body{height:100%} body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.4 system-ui,Segoe UI,Roboto,Arial}
    .topbar{display:flex;align-items:center;gap:12px;padding:10px 14px;background:#0f1320;border-bottom:1px solid #1e2433;position:sticky;top:0;z-index:10}
    .brand{font-weight:700}
    .tabs{display:flex;gap:8px;margin-left:8px}
    .tab{padding:6px 10px;border-radius:999px;color:var(--muted);text-decoration:none;border:1px solid #232a3d}
    .tab--active{color:var(--ink);border-color:var(--brand)}
    .topbar__actions{margin-left:auto;display:flex;gap:8px}
    .input{background:#0c1020;border:1px solid #232a3d;color:var(--ink);padding:8px 10px;border-radius:10px;min-width:220px}
    .btn{border:1px solid #2b3247;background:#121831;color:var(--ink);border-radius:10px;padding:8px 12px;cursor:pointer}
    .btn--primary{border-color:transparent;background:linear-gradient(90deg,#1aa7a7,#27c3c3)}
    .btn--ghost{background:transparent;border:1px dashed #2b3247}
    .btn--danger{background:#2a0f13;border-color:#662a32;color:#ffd6d6}
    .btn--ok{background:#0f291b;border-color:#1d5b3a;color:#d5ffe8}
    .icon-btn{background:transparent;border:0;color:var(--muted);cursor:pointer;font-size:16px}
    .layout{display:grid;grid-template-columns:320px 1fr;gap:14px;padding:14px;max-width:1400px;margin:0 auto}
    .sidebar{background:var(--panel);border:1px solid #1e2433;border-radius:var(--radius);padding:10px;min-height:70vh}
    .content{min-height:70vh}
    .card{background:var(--panel);border:1px solid #1e2433;border-radius:var(--radius);box-shadow:var(--shadow);padding:12px}
    .card--placeholder{display:grid;place-items:center;min-height:200px;color:var(--muted)}
    .list{list-style:none;margin:0;padding:0}
    .list--orders li{display:flex;align-items:center;justify-content:space-between;padding:8px;border-radius:10px;border:1px solid #1e2433;margin-bottom:8px;cursor:pointer}
    .list--orders li[aria-selected="true"]{outline:2px solid var(--brand);background:#101424}
    .order__meta{display:flex;flex-direction:column;gap:2px}
    .order__code{font-weight:600}
    .badge{padding:2px 8px;border-radius:999px;font-size:12px;border:1px solid #24304b;color:#b9c6e2}
    .small{font-size:12px;color:var(--muted)}
    .section{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
    .section h2{margin:0;font-size:16px}
    .grid{display:grid;gap:10px}
    .grid--2{grid-template-columns:1fr 1fr}
    .grid--3{grid-template-columns:1fr 1fr 1fr}
    .accordion{border:1px solid #1e2433;border-radius:12px;overflow:hidden}
    .accordion__item + .accordion__item{border-top:1px solid #1e2433}
    .accordion__header{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:10px;cursor:pointer;background:#0f1424}
    .accordion__title{display:flex;align-items:center;gap:8px}
    .accordion__body{padding:10px;display:none}
    .accordion__item[aria-expanded="true"] .accordion__body{display:block}
    .drop{border:2px dashed #2b3247;border-radius:12px;padding:12px;text-align:center}
    .drop--over{background:#0f1324;border-color:#27c3c3}
    .gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}
    .thumb{position:relative;border:1px solid #25304a;border-radius:10px;overflow:hidden}
    .thumb img{display:block;width:100%;height:100%;object-fit:cover}
    .thumb__actions{position:absolute;inset:auto 6px 6px 6px;display:flex;gap:6px;justify-content:center}
    .kv{display:grid;grid-template-columns:130px 1fr;gap:6px;align-items:center}
    .field{display:flex;flex-direction:column;gap:6px}
    .select,.textarea{background:#0c1020;border:1px solid #232a3d;color:var(--ink);padding:8px;border-radius:10px;width:100%}
    .textarea{min-height:84px;resize:vertical}
    .modal{position:fixed;inset:0;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px}
    .modal[hidden]{display:none}
    .modal__dialog{width:min(940px,92vw);background:var(--panel);border:1px solid #1e2433;border-radius:14px;box-shadow:var(--shadow)}
    .modal__header,.modal__footer{display:flex;align-items:center;justify-content:space-between;padding:12px;border-bottom:1px solid #1e2433}
    .modal__footer{border-top:1px solid #1e2433;border-bottom:0}
    .modal__body{padding:12px}
    @media (max-width:980px){.layout{grid-template-columns:1fr}.sidebar{order:2}}
  """),
}

def write_file(base_dir, rel_path, content):
  path = os.path.join(base_dir, ROOT, rel_path)
  os.makedirs(os.path.dirname(path), exist_ok=True)
  if os.path.exists(path):
    print(f"SKIP (existe): {rel_path}")
    return
  with open(path, "w", encoding="utf-8", newline="\n") as f:
    f.write(content)
  print(f"CREATED: {rel_path}")

def main():
  ap = argparse.ArgumentParser()
  ap.add_argument("--dir", default=".", help="Directorio donde crear ./frontend")
  args = ap.parse_args()
  base = os.path.abspath(args.dir)
  for rel, content in FILES.items():
    write_file(base, rel, content)
  print("\nListo ✅  Estructura creada en:", os.path.join(base, ROOT))
  print("Ahora puedes servir /frontend como estático o integrarlo en FastAPI.")

if __name__ == "__main__":
  main()
