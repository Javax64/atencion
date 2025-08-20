import { Api } from '../core/api.js'; import { connectWS } from '../core/ws.js';
const lista=document.getElementById('listaDisenos'); const detalle=document.getElementById('detalleDiseno');
init();
function init(){ connectWS('/ws/diseno', { onEvent:(e)=>{} }); lista.innerHTML='<li class="card">Cargar diseños…</li>'; }