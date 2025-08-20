import { openModal } from '../ui/modal.js';

/* ---------- Helpers ---------- */
const dayNames = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const fmtDate = iso => !iso ? '' : new Date(iso).toLocaleDateString('es-BO',{year:'numeric',month:'2-digit',day:'2-digit'});
const dayOf = iso => !iso ? '' : dayNames[new Date(iso).getDay()];
const preCode = n => `PRE-${String(n).padStart(4,'0')}`;
const nextPreCode = pedidos => {
  const nums = pedidos.map(p=>parseInt((p.pre_codigo||'').replace(/\D/g,''),10)).filter(n=>!isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return preCode(max+1);
};
const PRODUCTS = [
  {id:'polera',   name:'Polera'},
  {id:'taza',     name:'Taza'},
  {id:'gorra',    name:'Gorra'},
  {id:'buzo',     name:'Buzo'},
  {id:'llavero',  name:'Llavero'},
  {id:'bolso',    name:'Bolso'}
];
/* ---------- API (FastAPI) ---------- */
const API_BASE = 'http://localhost:8000/api';


const api = {
  async get(path){
    const r = await fetch(API_BASE + path, { credentials:'omit' });
    if(!r.ok) throw new Error(await r.text());
    return r.json();
  },
  async post(path, body){
    const r = await fetch(API_BASE + path, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body||{})
    });
    if(!r.ok) throw new Error(await r.text());
    return r.json();
  },
  async put(path, body){
    const r = await fetch(API_BASE + path, {
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body||{})
    });
    if(!r.ok) throw new Error(await r.text());
    return r.json();
  },
  async patch(path, body){
    const r = await fetch(API_BASE + path, {
      method:'PATCH',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body||{})
    });
    if(!r.ok) throw new Error(await r.text());
    return r.json();
  }
};

/* ---------- Estado (muestras) ---------- */
let state = {
  pedidos: [
    {
      id:1, pre_codigo:'PRE-0001', codigo:null, celular:'+591 700-12345', estado:'pre_pedido', entrega:null, tot:5, done:3,
      // Tabs
      tab_personalizados:{ estado:'en_diseno', mod:true },
      tab_catalogo:{ estado:'aprobado', mod:false },
      // Carpeta por defecto + otras
      personalizados:[
        { id:101, codigo:'DIS-0001', status:'pendiente', imagenes:0, default:true },
        { id:102, codigo:'DIS-0002', status:'modificacion', imagenes:2 },
        { id:103, codigo:'DIS-0003', status:'impresion', imagenes:1 },
      ],
      // Catálogo
      catalogo:[
        { id:9001, codigo:'CAT-001', estado:'aprobado' },
        { id:9002, codigo:'CAT-045', estado:'aprobado' }
      ]
    },
    { id:2, pre_codigo:'PRE-0002', codigo:'PED-1024', celular:'+591 722-33445', estado:'en_impresion', entrega:'2025-08-25', tot:4, done:1,
      tab_personalizados:{ estado:'en_impresion', mod:false },
      tab_catalogo:{ estado:'aprobado', mod:false },
      personalizados:[
        { id:201, codigo:'DIS-0001', status:'confirmado', imagenes:3, default:true },
        { id:202, codigo:'DIS-0002', status:'pendiente', imagenes:0 },
      ],
      catalogo:[]
    },
    { id:3, pre_codigo:'PRE-0003', codigo:'PED-1025', celular:'+591 765-44321', estado:'aprobado', entrega:'2025-08-22', tot:3, done:3,
      tab_personalizados:{ estado:'listo_para_entrega', mod:false },
      tab_catalogo:{ estado:'aprobado', mod:false },
      personalizados:[
        { id:301, codigo:'DIS-0001', status:'confirmado', imagenes:4, default:true },
        { id:302, codigo:'DIS-0002', status:'impresion', imagenes:1 },
        { id:303, codigo:'DIS-0003', status:'confirmado', imagenes:2 },
      ],
      catalogo:[]
    },
    { id:4, pre_codigo:'PRE-0004', codigo:'PED-1026', celular:'+591 699-22110', estado:'terminado', entrega:'2025-08-19', tot:15, done:15,
      tab_personalizados:{ estado:'terminado', mod:false },
      tab_catalogo:{ estado:'aprobado', mod:false },
      personalizados:[
        { id:401, codigo:'DIS-0001', status:'confirmado', imagenes:6, default:true }
      ],
      catalogo:[]
    }
  ],
  filtro: new Set(['todos']),
  selId: null
};

const STATUS_LABEL = {
  pre_pedido: 'Pre-pedido',
  aprobado: 'Aprobado',
  en_diseno: 'En diseño',
  en_impresion: 'En impresión',
  listo_para_entrega: 'Listo p/entrega',
  terminado: 'Terminado'
};

const STATUS_ORDER = [
  'pre_pedido','aprobado','en_diseno','en_impresion','listo_para_entrega','terminado'
];

// POR estas dos:
const stateBadge = s => `state--${s}`; // lista/estado lateral (span.state ...)
const stateTone  = s => `s-${s}`;      // botón de estado y badges redondos (rbadge/btn--state)

const nowStr = ()=> new Date().toLocaleString('es-BO',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
const escapeHTML = s => (s||'').replace(/[&<>"']/g,m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));

/* ---------- DOM ---------- */
const edgeTab   = document.getElementById('edgeTab');
const edgePhone = document.getElementById('edgePhone');
const edgeDate  = document.getElementById('edgeDate');

const btnCollapseSidebar = document.getElementById('btnCollapseSidebar');

const btnDrawer = document.getElementById('btnDrawer');
const drawer = document.getElementById('drawer');
const btnDrawerClose = document.getElementById('btnDrawerClose');
const notifBadge = document.getElementById('notifBadge');
const notifList = document.getElementById('notifList');

const btnProfile = document.getElementById('btnProfile');
const profileMenu = document.getElementById('profileMenu');

const buscar = document.getElementById('buscarPedidos');
const chips = [...document.querySelectorAll('.chip')];
const btnNuevoPre = document.getElementById('btnNuevoPre');
const lista = document.getElementById('listaPedidos');
const pedidoHeader = document.getElementById('pedidoHeader');
const ctxMenu = document.getElementById('ctxMenu');


const panelBar   = document.getElementById('panelBar');
const pbPhone    = document.getElementById('pbPhone');
const pbCode     = document.getElementById('pbCode');
const pbEntrega  = document.getElementById('pbEntrega');
const pbEntregaDay = document.getElementById('pbEntregaDay');
const pbStateBtn = document.getElementById('pbStateBtn');

const perTiles   = document.getElementById('perTiles');
const perDetail  = document.getElementById('perDetail');

const tabPerBtn  = document.getElementById('tab-personalizados-btn');
const tabCatBtn  = document.getElementById('tab-catalogo-btn');
const panePer    = document.getElementById('pane-personalizados');
const paneCat    = document.getElementById('pane-catalogo');
const tabPerBadge= document.getElementById('tabPerBadge');
const tabCatBadge= document.getElementById('tabCatBadge');
const tabPerMod  = document.getElementById('tabPerMod');
const tabCatMod  = document.getElementById('tabCatMod');
const catList    = document.getElementById('catList');



/* SVG data: placeholder de boceto para la demo */
function svgSketch(label, view, v=1, bg='#e2e8f0'){
  const txt = encodeURIComponent(`${label} – ${view} – v${v}`);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>
    <rect width='100%' height='100%' fill='${bg}'/>
    <g font-family='system-ui,Segoe UI,Roboto' text-anchor='middle'>
      <text x='400' y='290' font-size='28' fill='#0b1324' font-weight='700'>${label}</text>
      <text x='400' y='330' font-size='20' fill='#334155'>${view} — v${v}</text>
      <text x='400' y='370' font-size='14' fill='#64748b'>Demo</text>
    </g>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + svg.replace(/\n/g,'').replace(/#/g,'%23').replace(/ /g,'%20');
}

const productName = id => (PRODUCTS.find(p=>p.id===id)?.name) || id;

/* ---- Vistas: normalización y alias ---- */
const VIEW_ALIASES = {
  'frontal':'frente', 'front':'frente', 'cara':'frente',
  'espalda':'espalda', 'back':'espalda', 'dorso':'espalda',
  'lado derecho':'lado_derecho', 'derecha':'lado_derecho', 'right':'lado_derecho',
  'lado izquierdo':'lado_izquierdo', 'izquierda':'lado_izquierdo', 'left':'lado_izquierdo'
};
function stripAccents(s){
  return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function normalizeView(view){
  const v = stripAccents(String(view||'vista'))
              .toLowerCase().trim().replace(/\s+/g,' ');
  const alias = VIEW_ALIASES[v];
  if (alias) return alias;
  return v
    .replace(/\blado\s+derecho\b/,'lado_derecho')
    .replace(/\blado\s+izquierdo\b/,'lado_izquierdo');
}
/* Debug opcional para ver la “key” normalizada en UI */
const DEBUG_SKETCH = false;

/* ---------- Init ---------- */
init();

async function init(){
  // Centro
  btnDrawer.addEventListener('click', ()=>{ drawer.classList.add('open'); notifBadge.hidden = true; });
  btnDrawerClose.addEventListener('click', ()=> drawer.classList.remove('open'));
  ['PED-1024 aprobado','Nueva nota en PRE-0001'].forEach(pushNotif);

  // Perfil
  btnProfile.addEventListener('click', ()=> profileMenu.hidden = !profileMenu.hidden);
  document.addEventListener('click', (e)=>{ if(!e.target.closest('#btnProfile') && !e.target.closest('#profileMenu')) profileMenu.hidden = true; });

  // Edge tab behavior
  edgeTab.addEventListener('click', ()=>{
    // móvil: abre/cierra; desktop: si está colapsado, mostrar
    if (window.matchMedia('(max-width:980px)').matches) {
      document.body.classList.toggle('orders-open');
    } else {
      document.body.classList.remove('orders-collapsed');
    }
  });

  // Botón de menú (desktop) para ocultar/mostrar
  btnCollapseSidebar.addEventListener('click', ()=>{
    if (window.matchMedia('(max-width:980px)').matches) {
      // Móvil: abre/cierra off-canvas
      document.body.classList.toggle('orders-open');
    } else {
      // Desktop: colapsa/expande sin dejar rebanadas
      document.body.classList.toggle('orders-collapsed');
      document.body.classList.remove('orders-open'); // por si acaso
    }
  });

  // Filtros + búsqueda
  chips.forEach(ch => ch.addEventListener('click', ()=> toggleChip(ch)));
  buscar.addEventListener('input', render);

  // Nuevo PRE
  btnNuevoPre.addEventListener('click', crearPrePedido);

  // Context menu global hide
  document.addEventListener('click', ()=> ctxMenu.hidden = true);
  document.addEventListener('contextmenu', (e)=>{ if(!e.target.closest('#listaPedidos')) ctxMenu.hidden = true; });

  // Primer render
  render();
  updateEdgeTab(null); // estado inicial
    // estilos responsive / anti-overflow
  if(!document.getElementById('sketchResponsiveStyles')){
    const sty = document.createElement('style');
    sty.id = 'sketchResponsiveStyles';
    sty.textContent = `
      .prod-sketch-block{min-width:0;max-width:100%;overflow:hidden;border-radius:12px;}
      .ps-head{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;min-width:0;}
      .ps-title,.ps-sub{min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      .ps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;}
      .ps-img img{display:block;width:100%;height:auto;max-width:100%;}
      .ps-carousel{display:flex;gap:8px;overflow:auto;padding:6px 2px;}
      .ps-carousel>*{flex:0 0 auto;}
      /* Modal imprimir: bloquea interacción sobre thumbs */
    .print-thumbs{display:flex;flex-wrap:wrap;gap:10px}
    .print-thumb{pointer-events:none;user-select:none;opacity:0.95}
    .print-thumb__img{width:96px;height:96px;border:1px solid var(--border);border-radius:10px;overflow:hidden}
    .print-thumb__img img{width:100%;height:100%;object-fit:cover;display:block}
    #panelBar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}

      @media (max-width:600px){
        .ps-grid{grid-template-columns:repeat(auto-fill,minmax(140px,1fr));}
      }
    `;
    document.head.appendChild(sty);
  }
  
}
// Al final de init()
try{
  const serverOrders = await api.get('/orders');
  if (Array.isArray(serverOrders) && serverOrders.length){
    // Mapea respuesta del backend a tu estructura mínima
    state.pedidos = serverOrders.map(o => ({
      id: o.id,
      pre_codigo: o.pre_codigo,
      codigo: o.codigo,
      celular: o.celular,
      estado: o.estado || 'pre_pedido',
      entrega: o.entrega || null,
      tot: 0, done: 0,
      tab_personalizados:{ estado:'pre', mod:false },
      tab_catalogo:{ estado:'pre', mod:false },
      personalizados: [],
      catalogo: []
    }));
    state.selId = null;
    render();
  }
}catch(e){
  console.warn('Backend no disponible aún, usando demo local.', e);
}

/* ---------- Notif demo ---------- */
function pushNotif(text){
  const li = document.createElement('li'); li.textContent = text;
  notifList.prepend(li); notifBadge.hidden = false;
}

/* ---------- Filtros ---------- */
function toggleChip(chip){
  const f = chip.dataset.filter;
  if (f==='todos'){
    state.filtro = new Set(['todos']);
  } else {
    state.filtro.delete('todos');
    state.filtro.has(f) ? state.filtro.delete(f) : state.filtro.add(f);
    if (state.filtro.size===0) state.filtro = new Set(['todos']);
  }
  chips.forEach(c=>{
    const on = state.filtro.has('todos') ? c.dataset.filter==='todos' : state.filtro.has(c.dataset.filter);
    c.classList.toggle('chip--active', on);
  });
  render();
}

/* ---------- Crear pre-pedido ---------- */
function crearPrePedido(){
  openModal({
    title:'Nuevo pre-pedido',
    body:`<div class="grid"><div class="field"><label>Celular</label><input id="npPhone" class="input" placeholder="+591 7xx-xxxxx"></div></div>`,
    footer:`<button class="btn" data-modal-close>Cancelar</button><button class="btn btn--primary" id="npCrear">Crear</button>`,
    onOpen(){
      // Dentro de onOpen() de crearPrePedido():
document.getElementById('npCrear').addEventListener('click', async ()=>{
  const phone = (document.getElementById('npPhone').value||'').trim();
  if(!phone){ alert('Ingresa un número de celular'); return; }

  try{
    const created = await api.post('/preorders', { celular: phone });
    // Inserta al principio
    state.pedidos.unshift({
      id: created.id,
      pre_codigo: created.pre_codigo,
      codigo: created.codigo,
      celular: created.celular,
      estado: created.estado || 'pre_pedido',
      entrega: created.entrega || null,
      tot: 0, done: 0,
      tab_personalizados:{ estado:'pre', mod:false },
      tab_catalogo:{ estado:'pre', mod:false },
      personalizados: [],
      catalogo: []
    });
    render();
    document.querySelector('[data-modal-close]').click();
    pushNotif(`Creado ${created.pre_codigo} para ${created.celular}`);
  }catch(err){
    alert('No se pudo crear el pre-pedido.\n' + err);
  }
});

    }
  });
}

/* ---------- Render de pedidos ---------- */
function render(){
  const q = (buscar.value||'').toLowerCase().trim();
  let items = state.pedidos
    .filter(p => !q || p.celular.toLowerCase().includes(q) || (p.codigo||'').toLowerCase().includes(q) || (p.pre_codigo||'').toLowerCase().includes(q))
    .filter(p => state.filtro.has('todos') || state.filtro.has(p.estado))
    .sort((a,b)=> STATUS_ORDER.indexOf(a.estado) - STATUS_ORDER.indexOf(b.estado));

  lista.innerHTML = '';
  items.forEach(p=>{
    const li = document.createElement('li'); li.dataset.id = p.id;
    li.innerHTML = `
      <div class="order-left">
        <div class="order-top">
          <div class="phone">${p.celular}</div>
          <span class="state ${stateBadge(p.estado)}">${STATUS_LABEL[p.estado] || p.estado}</span>
        </div>
        <div class="order-bottom">
          <div class="date">
            ${p.entrega ? `<span>${fmtDate(p.entrega)}</span><span class="daypill">${dayOf(p.entrega)}</span>` : `<span class="muted small">Sin fecha de entrega</span>`}
          </div>
          <div class="progress-pills" title="${p.done} de ${p.tot} personalizados">${renderPills(p.done,p.tot)}</div>
        </div>
        <div class="small muted" style="margin-top:6px">${p.codigo ? `Código: ${p.codigo}` : `Pre-pedido: ${p.pre_codigo}`}</div>
      </div>
    `;

    // Selección
    li.addEventListener('click', ()=>{
      [...lista.children].forEach(x=>x.setAttribute('aria-selected','false'));
      li.setAttribute('aria-selected','true');
      state.selId = p.id;
      updateHeader(p);
      updateEdgeTab(p);
      renderPanelBar(p);
      renderPanelTabs(p);
      renderPersonalizadosPane(p);
      renderCatalogoPane(p);

      // En móvil, cerrar panel al elegir
      document.body.classList.remove('orders-open');
      
    });

    // Context menu
    li.addEventListener('contextmenu', e=>{
      e.preventDefault(); openCtxMenu(e.pageX, e.pageY, p);
    });

    lista.appendChild(li);
  });

  // mantener selección
  if(state.selId){
    const sel = lista.querySelector(`li[data-id="${state.selId}"]`);
    if(sel) sel.setAttribute('aria-selected','true');
  }
}

function renderPills(done, tot){
  const n = Math.max(tot||0,0), d = Math.min(done||0,n);
  if(n===0) return `<span class="small muted">0/0</span>`;
  return Array.from({length:n},(_,i)=>`<span class="pill ${i<d?'on':''}"></span>`).join('');
}

/* ---------- Header y Edge Tab ---------- */
function updateHeader(p){
  // Si todavía tienes #pedidoHeader en tu HTML, lo actualiza:
  if (pedidoHeader) {
    pedidoHeader.innerHTML = `
      <div class="phead__title">${p.celular} ${p.codigo?`• ${p.codigo}`:''}</div>
      <div class="phead__meta">${p.entrega?`${fmtDate(p.entrega)} · ${dayOf(p.entrega)}`:'Sin entrega'} · ${STATUS_LABEL[p.estado]}</div>`;
    return;
  }
  // Si NO existe (tu caso actual), usa la barra del panel:
  renderPanelBar(p);
}

function renderPanelBar(p){
  // Cabecera básica
  pbPhone.textContent = p.celular || '—';
  pbCode.textContent  = p.codigo ? p.codigo : (p.pre_codigo || '—');
  if (p.entrega){
    pbEntrega.textContent = fmtDate(p.entrega);
    pbEntregaDay.hidden = false;
    pbEntregaDay.textContent = dayOf(p.entrega);
  } else {
    pbEntrega.textContent = 'Sin entrega';
    pbEntregaDay.hidden = true;
  }

  // ====== Estado (solo como etiqueta, NO como botón) ======
  pbStateBtn.textContent = STATUS_LABEL[p.estado] || p.estado;
  pbStateBtn.className = `btn btn--state ${stateTone(p.estado)}`;
  pbStateBtn.onclick = null;        // quitamos el ciclo de estados
  pbStateBtn.disabled = true;       // lo “desactivamos”
  pbStateBtn.style.pointerEvents = 'none';
  pbStateBtn.hidden = true;         // y lo ocultamos (si prefieres verlo, pon false)

  // ====== Contenedor de acciones (workflow) ======
  let actions = document.getElementById('pbActions');
  if(!actions){
    actions = document.createElement('div');
    actions.id = 'pbActions';
    actions.style.display = 'inline-flex';
    actions.style.gap = '8px';
    (panelBar).appendChild(actions);
  }

  // --- Botón: Enviar a Diseño ---
  let btnDesign = document.getElementById('pbSendDesignBtn');
  if(!btnDesign){
    btnDesign = document.createElement('button');
    btnDesign.id = 'pbSendDesignBtn';
    btnDesign.className = 'btn';
    actions.appendChild(btnDesign);
  }

  // --- Botón: Enviar modificación / Enviado a modificar ---
  let btnMod = document.getElementById('pbSendChangeBtn');
  if(!btnMod){
    btnMod = document.createElement('button');
    btnMod.id = 'pbSendChangeBtn';
    btnMod.className = 'btn';
    actions.appendChild(btnMod);
  }

  // --- Botón: Enviar TODO a impresión (ya lo tenías) ---
  let pbSendAllBtn = document.getElementById('pbSendAllBtn');
  if(!pbSendAllBtn){
    pbSendAllBtn = document.createElement('button');
    pbSendAllBtn.id = 'pbSendAllBtn';
    pbSendAllBtn.className = 'btn';
    actions.appendChild(pbSendAllBtn);
  }else if(pbSendAllBtn.parentElement !== actions){
    actions.appendChild(pbSendAllBtn); // muévelo al contenedor de acciones
  }

    // === Pintar lógica del flujo ===
  const isOrder     = isPedido(p);
  const sketches    = hasAnySketch(p);
  const allApproved = allApprovedEverywhere(p);
  const hasMods     = hasAnyPendingSolicitudes(p);

  // Flags demo persistentes
  if (typeof p.designSent !== 'boolean') p.designSent = false;
  if (typeof p.modSent    !== 'boolean') p.modSent    = false;

  // 1) Enviar a Diseño -> AHORA se activa en PRE-PEDIDO
  const isPre = (p.estado === 'pre_pedido' || !isOrder);
  btnDesign.hidden   = !(isPre && !p.designSent);
  btnDesign.textContent = 'Enviar a Diseño';
  btnDesign.disabled = !isPre;
  btnDesign.title    = isPre ? '' : 'Solo disponible para pre-pedido';

  btnDesign.onclick = ()=>{
    if(!isPre){ alert('Esta acción es para PRE-pedido.'); return; }
    const payload = buildOrderPayload(p);
    console.log('[DEMO] Enviar a Diseño:', payload);
    p.designSent = true;
    p.estado = 'en_diseno'; // refleja el paso del flujo
    pushNotif(`Enviado a diseño · ${p.pre_codigo || p.codigo}`);
    render(); // refresca lista y barra
  };

  // 2) Enviar modificación -> aparece si hay al menos una solicitud en algún producto
  btnMod.hidden = !hasMods;
  btnMod.textContent = p.modSent ? 'Enviado a modificar' : 'Enviar modificación';
  btnMod.className = 'btn' + (p.modSent ? ' btn--success' : '');
  btnMod.disabled = p.modSent === true; // si ya se envió, lo “bloqueamos”

  btnMod.onclick = ()=>{
    const mods = buildModPayload(p);
    if(!mods.modificaciones.length){
      alert('No hay solicitudes de modificación.');
      return;
    }
    // marca solicitudes como "enviado"
    (p.personalizados||[]).forEach(folder=>{
      (folder.products||[]).forEach(pid=>{
        const g = ensureSketchGroup(folder,pid);
        (g.history||[]).forEach(h=>{
          if(h.tipo==='solicitud' && h.estado==='pendiente'){ h.estado = 'enviado'; }
        });
      });
    });
    console.log('[DEMO] Enviar modificación:', mods);
    p.modSent = true;
    pushNotif(`Enviado a modificar · ${p.codigo || p.pre_codigo}`);
    renderPanelBar(p);
    renderPersonalizadosPane(p);
  };

  // 3) Enviar TODO a impresión:
  //   • Aparece cuando TODOS tienen al menos 1 aprobado (o descartados)
  //   • Se habilita solo si cada producto está ya marcado "en espera..." (printSelectedIds+qty)
  pbSendAllBtn.hidden = !(isOrder && allApproved);
  refreshSendAllBtn(p);

  pbSendAllBtn.onclick = ()=>{
    // Validación explícita: faltantes sin aprobación ni descarte
    const faltantes = findUnresolvedProducts(p);
    if (pedidoHasPendingMods(p)){
      const mods = listPendingMods(p);
      alert(
        'Aún no se realizaron todas las modificaciones.\n'
        + (mods.length ? mods.map(x=>'• '+x).join('\n') : '')
      );
      return;
    }
    if(faltantes.length){
      alert(
        'Los siguientes productos no tienen aprobados ni están descartados:\n'
        + faltantes.map(x=>'• '+x).join('\n')
        + '\n\nDescártalos o aprueba al menos una imagen.'
      );
      return;
    }
    
    if (!p.printAllSent){
      const enviados = sendAllToPrint(p);
      if (enviados === 0){
        alert('No hay imágenes lista(s) para enviar.');
        refreshSendAllBtn(p);
        return;
      }
      p.printAllSent = true;
      refreshSendAllBtn(p);
      pushNotif(`Enviado a impresión: ${p.codigo || p.pre_codigo} · ${enviados} producto(s)`);
      renderPanelTabs(p);
      renderPersonalizadosPane(p);
    } else {
      openModal({
        title:'Pedido ya enviado a impresión',
        body:`<p>Este pedido ya fue enviado a impresión. ¿Deseas desactivarlo?</p>`,
        footer:`<button class="btn" data-modal-close>Cancelar</button>
                <button class="btn btn--danger" id="unsendAllOK">Desactivar</button>`,
        onOpen(){
          document.getElementById('unsendAllOK').onclick = ()=>{
            p.printAllSent = false;
            document.querySelector('[data-modal-close]')?.click();
            refreshSendAllBtn(p);
            pushNotif(`Desactivado envío a impresión: ${p.codigo || p.pre_codigo}`);
          };
        }
      });
    }
    // --- Botón: Enviar a diseño (Modificación) ---
let btnDesignMods = document.getElementById('pbSendDesignChangesBtn');
if(!btnDesignMods){
  btnDesignMods = document.createElement('button');
  btnDesignMods.id = 'pbSendDesignChangesBtn';
  btnDesignMods.className = 'btn';
  actions.appendChild(btnDesignMods);
}

// asegurar estructura para diffs
ensureDiffLog(p);

// ¿hay cambios de diseño pendientes desde la última vez?
const hasDesignChanges = !!(p.designDirty && (p.designDiffs?.length || 0));

btnDesignMods.hidden = !hasDesignChanges;
btnDesignMods.textContent = 'Enviar a diseño (Mod.)';
btnDesignMods.disabled = !hasDesignChanges;

btnDesignMods.onclick = ()=>{
  const payload = buildDesignChangePayload(p);
  if(!payload.cambios.length){
    alert('No hay cambios de diseño pendientes.');
    return;
  }

  const list = `<ul style="margin:8px 0 0 18px">
    ${payload.cambios.map(c =>
      `<li>${escapeHTML(c.resumen)} <span class="small muted">· ${escapeHTML(c.ts)}</span></li>`
    ).join('')}
  </ul>`;

  openModal({
    title:'Enviar a diseño (Modificación)',
    body: `
      <div class="small muted">Se enviará el siguiente resumen de cambios:</div>
      ${list}
      <div class="field" style="margin-top:12px">
        <label>Nota adicional (opcional)</label>
        <textarea id="ddNote" class="input" rows="3" placeholder="Algo que quieras aclarar al diseñador…"></textarea>
      </div>
    `,
    footer: `
      <button class="btn" data-modal-close>Cancelar</button>
      <button class="btn btn--primary" id="ddSend">Enviar</button>
    `,
    onOpen(){
      document.getElementById('ddSend').onclick = ()=>{
        const nota = (document.getElementById('ddNote').value||'').trim();
        const out = { ...payload, nota };
        console.log('[DEMO] Enviar cambios de diseño:', out);

        // limpiar cambios enviados y re-pintar barra
        p.designDiffs = [];
        p.designDirty = false;

        document.querySelector('[data-modal-close]')?.click();
        pushNotif(`Enviado a diseño (Mod.): ${p.codigo || p.pre_codigo}`);
        renderPanelBar(p);
      };
    }
  });
};

  };

}


function renderPanelTabs(p){
  // Personalizados: hechos/total (hecho = confirmado o impresion)
  const per = p.personalizados || [];
  const totPer = per.length;
  const donePer = per.filter(x => x.status==='confirmado' || x.status==='impresion' || x.status==='terminado').length;
  tabPerBadge.textContent = `${donePer}/${totPer}`;
  tabPerBadge.className = `rbadge ${stateTone((p.tab_personalizados||{}).estado || 'pre')}`;
  tabPerMod.hidden = !(p.tab_personalizados && p.tab_personalizados.mod);

  // Catálogo: items/total (aquí total = items; “done” = aprobados)
  const cat = p.catalogo || [];
  const totCat = cat.length;
  const doneCat = cat.filter(x => (x.estado||'')==='aprobado').length;
  tabCatBadge.textContent = `${doneCat}/${totCat}`;
  tabCatBadge.className = `rbadge ${stateTone((p.tab_catalogo||{}).estado || 'pre')}`;
  tabCatMod.hidden = !(p.tab_catalogo && p.tab_catalogo.mod);

  // Cambiar entre pestañas
  const switchTo = (name)=>{
    const isPer = name==='personalizados';
    tabPerBtn.classList.toggle('active', isPer);
    tabCatBtn.classList.toggle('active', !isPer);
    panePer.hidden = !isPer; panePer.classList.toggle('active', isPer);
    paneCat.hidden = isPer;  paneCat.classList.toggle('active', !isPer);
  };
  tabPerBtn.onclick = ()=> switchTo('personalizados');
  tabCatBtn.onclick = ()=> switchTo('catalogo');
}
function isFolderResolved(folder){
  const prods = folder.products||[];
  if(!prods.length) return false;
  return prods.every(pid=>{
    const g = ensureSketchGroup(folder,pid);
    return g.discarded || Object.keys(g.approvedByView||{}).length>0;
  });
}

function isProductReadyForPrint(grp){
  return !grp.discarded && (grp.printSelectedIds?.length || 0) > 0 && (grp.printQty || 0) > 0;
}

function isFolderReadyForPrint(folder){
  const prods = folder.products || [];
  if(!prods.length) return false;
  return prods.every(pid=>{
    const g = ensureSketchGroup(folder, pid);
    return g.discarded || isProductReadyForPrint(g);
  });
}

function updateFolderProgress(folder){
  if(isFolderReadyForPrint(folder)){
    folder.status = 'impresion';
  } else {
    const someApproved = (folder.products||[]).some(pid=>{
      const g = ensureSketchGroup(folder, pid);
      return !g.discarded && (g.approvedIds?.length || 0) > 0;
    });
    folder.status = someApproved ? 'en_diseno' : 'pendiente';
  }
}
// ¿Hay alguna imagen aprobada en TODO el pedido?
function hasAnyApproved(p){
  return (p.personalizados || []).some(folder=>{
    const prods = (folder.products || []).filter(Boolean);
    return prods.some(pid=>{
      const g = ensureSketchGroup(folder, pid);
      return !g.discarded && (g.approvedIds?.length || 0) > 0;
    });
  });
}
// Es "pedido" cuando ya tiene código (PED-XXXX). Si prefieres, podrías chequear estado !== 'pre_pedido'.
function isPedido(p){
  return !!(p && p.codigo); // true si ya no es PRE (tiene código PED-XXXX)
}

// ¿Hay algún boceto del diseñador en TODO el pedido?
function hasAnySketch(p){
  return (p.personalizados||[]).some(folder =>
    (folder.products||[]).some(pid => {
      const g = ensureSketchGroup(folder, pid);
      return (g.history||[]).some(h => h.tipo === 'sketch');
    })
  );
}

// ¿Todas las personalizaciones (no descartadas) tienen al menos una imagen aprobada?
function allApprovedEverywhere(p){
  let hasAny = false;
  for (const folder of (p.personalizados||[])){
    const prods = (folder.products||[]).filter(Boolean);
    for (const pid of prods){
      const g = ensureSketchGroup(folder, pid);
      if (g.discarded) continue;
      hasAny = true;
      if (!(g.approvedIds && g.approvedIds.length)) return false;
    }
  }
  return hasAny; // true sólo si hay al menos un producto y todos con 1+ aprobado
}

// ¿Este producto tiene modificaciones PENDIENTES/ENVIADAS ligadas a alguna imagen?
function productHasPendingMods(grp){
  return (grp.history||[]).some(h =>
    h.tipo==='solicitud'
    && (h.estado==='pendiente' || h.estado==='enviado')
    && h.basedOn != null       // << clave: solo ligadas a una imagen
  );
}
function pedidoHasPendingMods(p){
  return (p.personalizados||[]).some(folder =>
    (folder.products||[]).some(pid => productHasPendingMods(ensureSketchGroup(folder,pid)))
  );
}
function listPendingMods(p){
  const out=[];
  (p.personalizados||[]).forEach(folder=>{
    (folder.products||[]).forEach(pid=>{
      const g=ensureSketchGroup(folder,pid);
      const n=(g.history||[])
        .filter(h => h.tipo==='solicitud'
                  && (h.estado==='pendiente' || h.estado==='enviado')
                  && h.basedOn != null).length;
      if(n) out.push(`${folder.codigo} · ${productName(pid)} (${n})`);
    });
  });
  return out;
}
// Última solicitud de modificación para un grupo (producto dentro de carpeta)
function latestSolicitudForGroup(grp){
  const req = (grp.history||[]).filter(h=>h.tipo==='solicitud');
  // en tu flujo insertas con unshift, así que la primera es la más reciente
  return req.length ? req[0] : null;
}
// Solicitud más reciente ligada a un sketch concreto
function getLatestSolicitudForSketch(grp, sketchId){
  const list = (grp.history||[])
    .filter(h => h.tipo==='solicitud' && h.basedOn === sketchId);
  return list.length ? list[0] : null; // unshift -> [0] es la más reciente
}

// ¿Hay al menos una solicitud de modificación en TODO el pedido?
// ¿El pedido tiene al menos una mod pendiente/ enviada y ligada?
function hasAnyPendingSolicitudes(p){
  return (p.personalizados||[]).some(folder =>
    (folder.products||[]).some(pid => {
      const g = ensureSketchGroup(folder,pid);
      return productHasPendingMods(g);
    })
  );
}

// Productos que NO tienen aprobados y NO están descartados (para validar "Enviar TODO")
function findUnresolvedProducts(p){
  const faltantes = [];
  (p.personalizados||[]).forEach(folder=>{
    (folder.products||[]).forEach(pid=>{
      const g = ensureSketchGroup(folder,pid);
      const sinAprobados = (g.approvedIds?.length||0) === 0;
      if (!g.discarded && sinAprobados){
        faltantes.push(`${folder.codigo} · ${productName(pid)}`);
      }
    });
  });
  return faltantes;
}
/* ====== DIFF LOG PARA CAMBIOS DE DISEÑO (nivel pedido) ====== */
function ensureDiffLog(p){
  if (!Array.isArray(p.designDiffs)) p.designDiffs = [];
  if (typeof p.designDirty !== 'boolean') p.designDirty = false;
}

/** Registrar un cambio estructural y marcar “pendiente” */
function pushDesignChange(p, change){
  ensureDiffLog(p);
  p.designDiffs.unshift({
    id: Date.now()+Math.random(),
    ts: nowStr(),
    ...change     // {kind, folderId, folderCode, productId, before, after, fileName, ...}
  });
  p.designDirty = true;
  try { renderPanelBar(p); } catch(_) {}
  try { pushNotif(`Cambios de diseño pendientes · ${p.codigo || p.pre_codigo}`); } catch(_) {}
}

/** Texto humano para cada cambio (se usa en el modal/resumen) */
function summarizeChange(ch){
  switch(ch.kind){
    case 'folder_added':   return `Se agregó carpeta ${ch.folderCode}`;
    case 'folder_removed': return `Se eliminó carpeta ${ch.folderCode}`;
    case 'product_added':  return `(${ch.folderCode}) + Producto ${productName(ch.productId)}`;
    case 'product_removed':return `(${ch.folderCode}) − Producto ${productName(ch.productId)}`;
    case 'product_discard_toggle':
      return `(${ch.folderCode}) ${productName(ch.productId)}: ${ch.after ? 'Descartado' : 'Reactivado'}`;
    case 'genero_changed':
      return `(${ch.folderCode}) Género: ${ch.before} → ${ch.after}`;
    case 'datos_toggle':
      return `(${ch.folderCode}) Datos personalizados: ${ch.after ? 'Activado' : 'Desactivado'}`;
    case 'dato_added':
      return `(${ch.folderCode}) + Fila de dato (${ch.tipo || '—'})`;
    case 'dato_removed':
      return `(${ch.folderCode}) − Fila de dato (${ch.tipo || '—'})`;
    case 'file_added':
      return `(${ch.folderCode}) + Archivo: ${ch.fileName}`;
    case 'file_removed':
      return `(${ch.folderCode}) − Archivo: ${ch.fileName}`;
    default:
      return `Cambio: ${ch.kind}`;
  }
}

/** Payload a enviar al equipo de diseño con el detalle */
function buildDesignChangePayload(p){
  ensureDiffLog(p);
  return {
    pedido: p.codigo || p.pre_codigo,
    isPedido: !!p.codigo,
    fecha: nowStr(),
    cambios: p.designDiffs.map(ch => ({
      ...ch, resumen: summarizeChange(ch)
    }))
  };
}


// Payloads de demo para "enviar a diseño" o "enviar modificación"
function buildOrderPayload(p){
  const per = (p.personalizados||[]).map(folder=>{
    const products = (folder.products||[]).map(pid=>{
      const g = ensureSketchGroup(folder, pid);
      return {
        productId: pid,
        approvedIds: [...(g.approvedIds||[])],
        printQty: g.printQty||0,
        discarded: !!g.discarded
      };
    });
    return {
      carpeta: folder.codigo,
      status: folder.status||'pendiente',
      products
    };
  });
  return {
    pedido: p.codigo || p.pre_codigo,
    isPedido: !!p.codigo,
    entrega: p.entrega || null,
    personalizados: per
  };
}

function buildModPayload(p){
  const mods = [];
  (p.personalizados||[]).forEach(folder=>{
    (folder.products||[]).forEach(pid=>{
      const g = ensureSketchGroup(folder, pid);
      (g.history||[]).forEach(h=>{
        if(h.tipo==='solicitud'){
          mods.push({
            carpeta: folder.codigo,
            productId: pid,
            notas: h.notas,
            basedOn: h.basedOn || null,
            fecha: h.fecha
          });
        }
      });
    });
  });
  return {
    pedido: p.codigo || p.pre_codigo,
    modificaciones: mods
  };
}


function areAllPersonalizadosReady(p){
  let hasAtLeastOne = false;
  for (const folder of (p.personalizados || [])){
    ensureFolderSchema(folder);
    const prods = (folder.products || []).filter(Boolean);
    for (const pid of prods){
      hasAtLeastOne = true;
      const g = ensureSketchGroup(folder, pid);
      if (g.discarded) continue;
      if (!isProductReadyForPrint(g)) return false; // debe tener printSelectedIds y qty > 0
    }
  }
  return hasAtLeastOne; // true sólo si hay al menos 1 producto y todos listos
}

// Refresca el botón global según aprobados y flag p.printAllSent
function refreshSendAllBtn(p){
  const btn = document.getElementById('pbSendAllBtn');
  if(!btn || !p) return;

  const isOrder = isPedido(p);
  const canSendAll = areAllPersonalizadosReady(p) && !pedidoHasPendingMods(p);

  btn.textContent = p.printAllSent
    ? 'Enviado a impresión'
    : (isOrder ? 'Enviar TODO a impresión' : 'No disponible en pre-pedido');

  btn.className = 'btn' + (p.printAllSent ? ' btn--success' : '');

  btn.disabled = !isOrder || (!p.printAllSent && !canSendAll);

  btn.title = !isOrder
    ? 'Convierte a PED-XXXX para poder imprimir'
    : (!p.printAllSent && pedidoHasPendingMods(p)
        ? 'Hay modificaciones pendientes'
        : (!p.printAllSent && !canSendAll ? 'Envía cada producto primero' : ''));
}


function iconForStatus(s){
  switch(s){
    case 'confirmado': return '✓';
    case 'modificacion': return '⚠';
    case 'impresion': return '🖨';
    case 'terminado': return '✓';
    default: return '⏳'; // pendiente u otros
  }
}
function ensureFolderSchema(folder){
  if (!folder) return;
  if (!Array.isArray(folder.products)) folder.products = [];
  folder.products = (folder.products||[])
    .map(x => typeof x==='string' ? x.trim() : (x && x.id ? String(x.id).trim() : ''))
    .filter(Boolean);
  if (!folder.genero) folder.genero = 'unisex';
  if (folder.datos_enabled === undefined) folder.datos_enabled = false;
  if (!Array.isArray(folder.datos)) folder.datos = [];
  if (!Array.isArray(folder.files)) folder.files = [];
  if (typeof folder.descripcion !== 'string') folder.descripcion = '';

  // NUEVO: bocetos por producto
  if (!folder.ps) folder.ps = {}; // { [productId]: { history: SketchItem[], approved: SketchItem|null } }
}

function newDatoBlock(){
  return {
    id: Date.now()+Math.random(),
    tipo: 'nombre',               // 'nombre'|'especialidad'|'dedicatoria'|'texto'
    ubicacion: 'debajo',          // 'encima'|'debajo'|'izquierda'|'derecha'|'posicion'
    etiqueta: '',                 // etiqueta visible, opcional
    notas: ''                     // instrucciones/posición específica
  };
}

function badgeClassForStatus(s){
  switch(s){
    case 'confirmado': return 'badge--ok';
    case 'modificacion': return 'badge--warn';
    case 'impresion': return 'badge--info';
    case 'terminado': return 'badge--muted';
    default: return 'badge--muted';
  }
}
function ensureSketchGroup(folder, pid){
  ensureFolderSchema(folder);
  if(!folder.ps) folder.ps = {};
  if(!folder.ps[pid]) folder.ps[pid] = {
    history: [],
    approvedIds: [],       // aprobaciones por IMAGEN (IDs)
    printSelectedIds: [],  // << NUEVO: selección concreta para el envío
    printQty: 0,
    discarded: false
  };
  const g = folder.ps[pid];
  if(!Array.isArray(g.approvedIds)) g.approvedIds = [];
  if(!Array.isArray(g.printSelectedIds)) g.printSelectedIds = [];
  if(typeof g.printQty!=='number') g.printQty = 0;
  if(typeof g.discarded!=='boolean') g.discarded = false;
  return g;
}


function hslToHex(h, s, l){
  s /= 100; l /= 100;
  const k = n => (n + h/30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n)-3, Math.min(9-k(n), 1)));
  const toHex = x => Math.round(255 * x).toString(16).padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

/* Demo: si no hay nada, rellenamos con bocetos de ejemplo por producto */
function seedSketchDemo(folder){
  if(!folder.products.length) folder.products = ['polera','taza','gorra'];

  folder.products.forEach((pid, idx)=>{
    const g = ensureSketchGroup(folder, pid);
    if(g.history.length) return;

    const pname = productName(pid);

    // Generador de color ÚNICO por boceto (sin repetir dentro del producto)
    const used = new Set();
    let colorCount = 0;
    const nextColor = ()=>{
      // pasos “quasi-dorados” para repartir tonos; variamos luz para más contraste
      for(let t=0; t<720; t++){
        const h = (idx*97 + (colorCount*137.508 + t)) % 360;
        const s = 62;
        const l = 88 - ((colorCount + t) % 4) * 6; // 88,82,76,70
        const hex = hslToHex(h, s, l);
        if(!used.has(hex)){
          used.add(hex);
          colorCount++;
          return hex;
        }
      }
      return '#e2e8f0'; // fallback
    };

    const addSketch = (view, labelV, v) => ({
      id: Date.now() + Math.random(),
      tipo: 'sketch',
      productId: pid,
      view: view ?? null,
      url: svgSketch(pname, labelV ?? (view || 'Imagen'), v, nextColor()),
      name: `${pname} ${labelV ?? (view || 'Imagen')}`,
      fecha: nowStr(),
      estado: 'propuesto',
      v
    });

    // Base: Frente/Espalda v1
    g.history.push(
      addSketch('Frente', 'Frente', 1),
      addSketch('Espalda', 'Espalda', 1),
    );

    // Nuevas versiones de las mismas vistas
    g.history.push(
      addSketch('Frente', 'Frente', 2),
      addSketch('Espalda', 'Espalda', 2),
    );

    // Colisiones de “nombres” (mismas vistas con variantes)
    g.history.push(
      addSketch('frente', 'frente', 3),
      addSketch('Frente  ', 'Frente  ', 4),
    );

    // Vistas adicionales + sin vista declarada
    g.history.push(
      addSketch('Lado izquierdo', 'Lado izq.', 1),
      addSketch('Lado derecho', 'Lado der.', 1),
      addSketch('', 'Sin vista', 1),
      addSketch(null, null, 2)
    );

    // Solicitudes en el historial
    g.history.push(
      {
        id: Date.now()+Math.random(),
        tipo: 'solicitud',
        productId: pid,
        notas: 'Aumentar logo 20% y centrar',
        fecha: nowStr(),
        estado: 'pendiente',
        basedOn: null
      },
      {
        id: Date.now()+Math.random(),
        tipo: 'solicitud',
        productId: pid,
        notas: 'Cambiar color a negro y quitar texto inferior',
        fecha: nowStr(),
        estado: 'pendiente',
        basedOn: null
      }
    );

    // Stress extra para “taza”
    if (pid === 'taza') {
      g.history.push(
        addSketch('Frente', 'Frente', 5),
        addSketch('Frente', 'Frente', 6),
        addSketch('Espalda', 'Espalda', 3),
        addSketch(null, 'Sin vista', 3)
      );
    }
  });
}


/* Mini tarjetas para carrusel */
function sketchPillHTML(it){
  
  return `<div class="pillimg" data-id="${it.id}" data-type="sketch" title="v${it.v||1} ${escapeHTML(it.view||'Vista')}">
    <img src="${it.url}" alt="v${it.v||1}">
    <span>v${it.v||1} · ${escapeHTML(it.view||'Vista')}</span>
  </div>`;
}

function sendToPrintModal(folder, productId){
  const cur = state.pedidos.find(pp=>pp.id===state.selId);
  if(!isPedido(cur)){
    alert('Este es un pre-pedido. Primero conviértelo a PED-XXXX para poder imprimir.');
    return;
  }
  const grp = ensureSketchGroup(folder, productId);
  if (productHasPendingMods(grp)){
    alert('Aún no se realizaron todas las modificaciones para este producto.');
    return;
  }
  const aps = grp.history.filter(h => h.tipo==='sketch' && grp.approvedIds.includes(h.id));
  if(!aps.length){ alert('Aprueba al menos una imagen antes de enviar a impresión.'); return; }

  const thumbs = aps.map(a=>`
    <div class="print-thumb" role="listitem" aria-hidden="true">
      <div class="print-thumb__img"><img src="${a.url}" alt=""></div>
      <div class="small muted">v${a.v||1}${a.view?` · ${escapeHTML(a.view)}`:''}</div>
    </div>
  `).join('');

  openModal({
    title:`Enviar a impresión · ${productName(productId)}`,
    body: `
      <div class="print-thumbs" role="list">${thumbs}</div>
      <div class="grid" style="margin-top:12px">
        <div class="field">
          <label>Cantidad de este producto</label>
          <input id="printQty" class="input" type="number" min="1" value="${grp.printQty||1}">
        </div>
      </div>
      <div class="small muted">Se enviarán las <b>${aps.length}</b> imágenes aprobadas mostradas arriba.</div>
    `,
    footer:`<button class="btn" data-modal-close>Cancelar</button>
            <button class="btn btn--primary" id="spOK">Enviar</button>`,
    onOpen(){
      // Nada que seleccionar: sólo cantidad y enviar
      document.getElementById('spOK').addEventListener('click', ()=>{
    const v = Math.max(1, parseInt(document.getElementById('printQty').value||'1',10));
    const grp = ensureSketchGroup(folder, productId);
    grp.printQty = v;

    // 👇 MARCA explícitamente lo enviado: todas las aprobadas de este producto
    const aps = grp.history.filter(h => h.tipo==='sketch' && grp.approvedIds.includes(h.id));
    grp.printSelectedIds = aps.map(a=>a.id);

    updateFolderProgress(folder);
    document.querySelector('[data-modal-close]')?.click();
    pushNotif(`Enviado a impresión: ${productName(productId)} · ${v}u`);

    // 👇 REFRESCA vista de personalizados y el botón global del pedido
    const cur = state.pedidos.find(pp=>pp.id===state.selId);
    renderPersonalizadosPane(cur);
    refreshSendAllBtn(cur);
  });
    }
  });
}

function sendAllToPrint(pedido){
  let productosContados = 0;
  (pedido.personalizados || []).forEach(folder=>{
    ensureFolderSchema(folder);
    const prods = (folder.products || []).filter(Boolean);
    let carpetaTieneAlgo = false;

    prods.forEach(pid=>{
      const g = ensureSketchGroup(folder, pid);
      if (g.discarded) return;
      const aprobadas = (g.approvedIds || []).length;
      if (!aprobadas) return;

      if (!g.printQty || g.printQty <= 0) g.printQty = 1; // default 1
      // si quieres llevar registro explícito de qué se envía:
      g.printSelectedIds = [...new Set(g.approvedIds)];   // opcional, útil para backend
      carpetaTieneAlgo = true;
      productosContados++;
    });

    // Marca estado de la carpeta
    if (carpetaTieneAlgo){
      folder.status = 'impresion';
    } else {
      updateFolderProgress(folder);
    }
  });

  return productosContados;
}

function openModifyModal(folder, productId, baseItem){
  openModal({
    title:`Modificar ${productName(productId)} · ${baseItem?.view||'Vista'}`,
    body:`<div class="field">
            <label>Describe los cambios</label>
            <textarea id="modTxt" class="input" placeholder="Detalle claro de lo que se debe ajustar…" rows="4"></textarea>
          </div>`,
    footer:`<button class="btn" data-modal-close>Cancelar</button>
            <button class="btn btn--primary" id="modOK">Enviar</button>`,
    onOpen(){
    document.getElementById('modOK').addEventListener('click', ()=>{
      const txt = (document.getElementById('modTxt').value||'').trim();
      if(!txt){ alert('Describe la modificación'); return; }
      const grp = ensureSketchGroup(folder, productId);
      grp.history.unshift({
        id: Date.now()+Math.random(),
        tipo:'solicitud',
        productId,
        notas: txt,
        fecha: nowStr(),
        basedOn: baseItem?.id || null,
        estado: 'pendiente'
      });
      folder.status = 'modificacion';

      // OJO: NO tocamos p.modSent aquí.
      // El badge y la nota aparecerán por latestSolicitudForGroup(grp).

      document.querySelector('[data-modal-close]').click();
      renderPersonalizadosPane(state.pedidos.find(pp=>pp.id===state.selId));
      // refrescamos barra por si el botón "Enviar modificación" debe aparecer
      const cur = state.pedidos.find(pp=>pp.id===state.selId);
      if (cur) renderPanelBar(cur);
    });
  }

  });
}
// === Visor con acciones (Aprobar / Modificar) ===
function viewSketchModal(folder, productId, item){
  const grp = ensureSketchGroup(folder, productId);
  const isApproved = grp.approvedIds.includes(item.id);

  openModal({
    title: `${productName(productId)} · v${item.v||1}`,
    body: `<div style="max-width:min(92vw,1000px);">
             <img style="width:100%;height:auto;max-height:70vh;object-fit:contain;border-radius:12px" src="${item.url}" alt="${escapeHTML(item.name||'Boceto')}">
           </div>
           ${isApproved ? '<div class="small" style="margin-top:6px;color:#16a34a">✅ Aprobado.</div>' : ''}`,
    footer: `
      <button class="btn" data-modal-close>Cerrar</button>
      <button class="btn" id="vMod">Modificar</button>
      <button class="btn ${isApproved?'btn--success':''}" id="vApprove">${isApproved?'Desaprobar':'Aprobar'}</button>
    `,
    onOpen(){
      document.getElementById('vMod').addEventListener('click', ()=>{
        document.querySelector('[data-modal-close]')?.click();
        openModifyModal(folder, productId, item);
      });
      document.getElementById('vApprove').addEventListener('click', ()=>{
        const idx = grp.approvedIds.indexOf(item.id);
        if (idx >= 0){
          grp.approvedIds.splice(idx,1);      // des-aprobar
          item.estado = 'propuesto';
        } else {
          grp.approvedIds.push(item.id);      // aprobar por ID
          item.estado = 'aprobado';
        }
        updateFolderProgress(folder);
        document.querySelector('[data-modal-close]')?.click();
        renderPersonalizadosPane(state.pedidos.find(pp=>pp.id===state.selId));
        const cur = state.pedidos.find(pp=>pp.id===state.selId);
        if (cur) renderPanelBar(cur);

      });
    }
  });
}




// === Util: convertir URL -> dataURL (para copiar varias imágenes como HTML) ===
function fetchAsDataURL(url){
  if (url.startsWith('data:')) return Promise.resolve(url);
  return fetch(url).then(r=>r.blob()).then(blob=>new Promise(res=>{
    const fr = new FileReader();
    fr.onload = ()=> res(fr.result);
    fr.readAsDataURL(blob);
  }));
}

async function copyLatestForProduct(folder, pid){
  const grp = ensureSketchGroup(folder, pid);
  const latest = grp.history.filter(h=>h.tipo==='sketch').slice(-3); // últimas 3
  if(!latest.length){ alert('No hay bocetos para copiar.'); return; }

  try{
    // Intento: copiar varios (requiere HTTPS + permisos)
    const items = await Promise.all(latest.map(async s=>{
      const r = await fetch(s.url);
      const b = await r.blob();
      const mime = b.type || 'image/png';
      return new ClipboardItem({ [mime]: b });
    }));
    await navigator.clipboard.write(items);
    pushNotif(`Copiado ${latest.length} boceto(s) de ${productName(pid)} al portapapeles`);
  }catch(err){
    console.error(err);
    alert('No se pudo copiar al portapapeles (navegador/permisos).');
  }
}


function ensureSelectedFolder(p){
  const per = p.personalizados || [];
  if (!per.length){
    // si no hay, crea la por defecto
    p.personalizados = [{ id: Date.now(), codigo:'DIS-0001', status:'pendiente', imagenes:0, default:true }];
  }
  if (!p.ui_selFolderId){
    const def = p.personalizados.find(x=>x.default) || p.personalizados[0];
    p.ui_selFolderId = def.id;
  }else{
    // si la actual ya no existe (p.ej. fue eliminada), selecciona la primera
    if (!p.personalizados.some(x=>x.id===p.ui_selFolderId)){
      const first = p.personalizados[0];
      p.ui_selFolderId = first?.id;
    }
  }
}

function renderPersonalizadosPane(p){
  if (!perTiles || !perDetail) return;
  ensureSelectedFolder(p);
  renderFolderTiles(p);
  renderFolderDetail(p);
}

function renderFolderTiles(p){
  const per = p.personalizados || [];
  perTiles.innerHTML = '';

  // 1) Carpeta por defecto siempre primero
  const def = per.find(x=>x.default) || per[0];
  if (def){
    perTiles.appendChild(makeTile(p, def, true));
  }

  // 2) Resto de carpetas
  per.filter(x=>!x.default).forEach(folder=>{
    perTiles.appendChild(makeTile(p, folder, false));
  });

  // 3) Tile “+”
  const add = document.createElement('div');
  add.className = 'ftile ftile--add glass';
  add.innerHTML = `<div class="add-plus">+</div>`;
  add.onclick = ()=>{
    const nextN = (per.map(x=>parseInt(String(x.codigo).replace(/\D/g,''),10)).filter(n=>!isNaN(n)).sort((a,b)=>b-a)[0]||0) + 1;
    const nuevo = { id: Date.now(), codigo:`DIS-${String(nextN).padStart(4,'0')}`, status:'pendiente', imagenes:0 };
    p.personalizados = [ ...per, nuevo ];
    p.ui_selFolderId = nuevo.id;

    pushDesignChange(p, { kind:'folder_added', folderId: nuevo.id, folderCode: nuevo.codigo });

    renderPanelTabs(p);
    renderPersonalizadosPane(p);
  };

  perTiles.appendChild(add);

}

function toneForFolderStatus(s){
  switch(s){
    case 'modificacion': return 't-modificacion';
    case 'impresion':    return 't-impresion';
    case 'confirmado':   return 't-confirmado';
    case 'terminado':    return 't-terminado';
    default:             return 't-pendiente';
  }
}

function pillToneForStatus(s){
  switch(s){
    case 'modificacion': return 'p-modificacion';
    case 'impresion':    return 'p-impresion';
    case 'confirmado':   return 'p-confirmado';
    case 'terminado':    return 'p-terminado';
    default:             return 'p-pendiente';
  }
}

function makeTile(p, folder, isDefault){
  const active = p.ui_selFolderId === folder.id;
  const tile = document.createElement('div');
  tile.className = `ftile glass ${active ? 'active' : ''}`;
  tile.dataset.id = folder.id;

  tile.innerHTML = `
    ${isDefault ? '' : `<button class="mini-x" title="Eliminar">✕</button>`}
    <div class="ft-code" title="${folder.codigo}">${folder.codigo}</div>
    <div class="fstatus-pill ${pillToneForStatus(folder.status)}">${folder.status}</div>
    <div class="status-icon" title="${folder.status}">${iconForStatus(folder.status)}</div>
    <div class="state-bar ${toneForFolderStatus(folder.status)}"></div>
  `;
    // después del innerHTML actual:
tile.innerHTML += `<div class="count-badge" title="Imágenes">${folder.files?.length || 0}</div>`;

  // Selección (evita si clic en X)
  tile.addEventListener('click', (e)=>{
    if (e.target.closest('.mini-x')) return;
    p.ui_selFolderId = folder.id;
    renderPersonalizadosPane(p);
  });

  // Eliminar (con modal)
  if (!isDefault){
    tile.querySelector('.mini-x').onclick = (e)=>{
      e.stopPropagation();
      openModal({
        title:`Eliminar ${folder.codigo}`,
        body:`<p>¿Seguro que deseas eliminar esta carpeta?</p>`,
        footer:`<button class="btn" data-modal-close>Cancelar</button>
                <button id="delOk" class="btn btn--danger">Eliminar</button>`,
        onOpen(){
          document.getElementById('delOk').onclick = ()=>{
            p.personalizados = (p.personalizados||[]).filter(x=>x.id!==folder.id);
            document.querySelector('[data-modal-close]').click();
            if (p.ui_selFolderId === folder.id) p.ui_selFolderId = null;
            pushDesignChange(p, { kind:'folder_removed', folderId: folder.id, folderCode: folder.codigo });

            renderPanelTabs(p);
            renderPersonalizadosPane(p);
          };
        }
      });
    };
  }

  // Accesibilidad
  tile.setAttribute('role','button');
  tile.setAttribute('tabindex','0');
  tile.addEventListener('keydown', (e)=>{
    if(e.key==='Enter' || e.key===' '){
      e.preventDefault();
      p.ui_selFolderId = folder.id;
      renderPersonalizadosPane(p);
    }
  });

  return tile;
}



function renderFolderDetail(p){
  const orderReady = isPedido(p);

  const folder = (p.personalizados||[]).find(x=>x.id===p.ui_selFolderId);
  if (!folder){ perDetail.innerHTML = `<div class="placeholder">Selecciona una carpeta…</div>`; return; }
  ensureFolderSchema(folder);
  
  if(!folder.ps || !Object.keys(folder.ps).length) seedSketchDemo(folder);
  const validProducts = (folder.products||[]).filter(Boolean);
  const bocetosHTML = validProducts.length
  
  ? validProducts.map(pid=>{
      const grp = ensureSketchGroup(folder, pid);
      const pending = grp.history.filter(h=>h.tipo==='sketch').slice(-3).reverse();
      return `
  <div class="prod-sketch-block ${grp.discarded?'is-discarded':''}" data-pid="${pid}">
    <div class="ps-head" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <div>
        <div class="ps-title" style="font-weight:700">${productName(pid)}</div>
        <div class="ps-sub small muted" style="margin-top:2px">
          ${
            (grp.approvedIds?.length||0)
            ? `Aprobados: ${grp.approvedIds.length} imagen${grp.approvedIds.length===1?'':'es'}`
            : (grp.discarded ? 'Descartado' : 'Sin aprobación')
          }
        </div>

        ${(()=>{ 
            const lastReq = latestSolicitudForGroup(grp);   /* NUEVO */
            if(!lastReq) return '';
            const nota = escapeHTML(lastReq.notas||'');
            return `
              <div style="margin-top:6px">
                <span class="badge badge--warn">Enviado a modificar</span>
                ${nota ? `<div class="small muted" style="margin-top:4px;max-width:560px;white-space:pre-wrap">${nota}</div>` : ''}
              </div>
            `;
        })()}

      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">
        <button class="btn btn--ghost" data-action="copy" title="Copiar últimos bocetos">Copiar últimas</button>
        <button
  class="btn ${isProductReadyForPrint(grp)?'btn--success':''}"
  data-action="send-print"
  title="${
    !orderReady
      ? 'No disponible en pre-pedido'
      : productHasPendingMods(grp)
        ? 'Hay modificaciones pendientes'
        : (isProductReadyForPrint(grp)
            ? 'Ya enviado; esperando confirmación total'
            : 'Enviar a impresión')
  }"
  ${
    (!orderReady || productHasPendingMods(grp))
      ? 'disabled'
      : (isProductReadyForPrint(grp)
          ? 'disabled'
          : ((grp.approvedIds?.length||0) ? '' : 'disabled'))
  }>
  ${ isProductReadyForPrint(grp) ? 'En espera de confirmación total' : 'Enviar a impresión' }
</button>


        <button class="btn ${grp.discarded?'':'btn--danger'}" data-action="reject-toggle">${grp.discarded?'Reactivar':'Descartar'}</button>
      </div>
    </div>

    <div class="ps-grid" style="
  margin-top:8px;
  display:grid;
 grid-template-columns:repeat(auto-fill,minmax(180px,1fr));
  gap:12px; ">
      ${
        (()=>{
  const sketches = grp.history.filter(h => h.tipo==='sketch');

  const ap   = sketches.filter(s => grp.approvedIds.includes(s.id));
  const mods = sketches.filter(s => getLatestSolicitudForSketch(grp, s.id)); // tiene solicitud ligada

  const last = sketches.slice(-6).reverse();

  const seen = new Set();
  const addUnique = arr => arr.filter(it => !seen.has(String(it.id)) && seen.add(String(it.id)));

  // Los "modificados" suben primero, luego aprobados, luego recientes
  const grid = [
    ...addUnique(mods),
    ...addUnique(ap),
    ...addUnique(last),
  ];

  return grid.length
    ? grid.map(it=>{
        const isAp  = grp.approvedIds.includes(it.id);
        const sol   = getLatestSolicitudForSketch(grp, it.id);
        const hasMod= !!sol;

        return `
          <div class="ps-card ${isAp?'approved':''}" data-id="${it.id}" ${hasMod?'style="outline:2px dashed #f59e0b;border-radius:12px"':''}>
            <div class="ps-viewtag">${escapeHTML(it.view||'Vista')}</div>
            <div class="ps-img">
              <img src="${it.url}" alt="${escapeHTML(it.name||'Boceto')}" style="cursor:pointer">
            </div>

            ${hasMod ? `
              <div class="pillnote" style="margin-top:6px;display:flex;flex-direction:column;gap:4px;align-items:flex-start">
                <span class="badge badge--warn">Enviado a modificar</span>
                ${sol.notas ? `<div class="small muted" style="white-space:pre-wrap">${escapeHTML(sol.notas)}</div>` : ''}
              </div>
            ` : ``}

            <div class="ps-actions">
              <button class="btn ${isAp?'btn--success':''}" data-action="approve" data-id="${it.id}">
                ${isAp?'Desaprobar':'Aprobar'}
              </button>
              <button class="btn" data-action="modify" data-id="${it.id}" ${grp.discarded?'disabled':''}>
                ${hasMod ? 'Modificando…' : 'Modificar'}
              </button>
            </div>
          </div>`;
      }).join('')
    : `<div class="small muted">Sin bocetos todavía para este producto.</div>`;
})()

      }
    </div>

    <div class="ps-subtitle small muted" style="margin-top:8px">Historial</div>
    <div class="ps-carousel">
      ${ 
  grp.history.length
    ? grp.history
        .filter(h => h.tipo==='sketch')
        .filter(h => !grp.approvedIds.includes(h.id))
        .filter(h => !getLatestSolicitudForSketch(grp, h.id))   // << NUEVO
        .map(sketchPillHTML).join('')
    : `<div class="small muted">Sin historial.</div>`
}
    </div>
  </div>`;



    }).join('')
  : `<div class="small muted">Agrega productos para ver/gestionar bocetos por cada uno.</div>`;

  perDetail.innerHTML = `
    <section class="formsec">
      <div class="formsec__head"><div class="sectitle">Configuración</div></div>

      <div class="cfggrid2">
        <!-- IZQUIERDA: Productos + Género + Check -->
        <div>
          <div class="field">
            <label>Producto(s) para personalizar</label>
            <div class="combobox" id="cbProducts">
              <input id="cbInput" class="input cbox-input" placeholder="Buscar y seleccionar…">
              <ul id="cbList" class="cbox-list" hidden></ul>
            </div>

            <div id="selChips" class="selchips" style="margin-top:8px">
              ${
                folder.products.length
                ? folder.products.map(id =>
                    `<span class="schip" data-id="${id}">${productName(id)} <button class="x" title="Quitar">✕</button></span>`
                  ).join('')
                : `<span class="small muted">Aún no has agregado productos.</span>`
              }
            </div>
          </div>

          <div class="field" style="margin-top:12px">
            <label>Género y datos</label>
            <div class="seg" id="segGenero" style="margin-bottom:8px">
              <button type="button" data-val="unisex" class="${folder.genero==='unisex'?'active':''}">Sin especificar</button>
              <button type="button" data-val="mujer"  class="${folder.genero==='mujer'?'active':''}">Mujer</button>
              <button type="button" data-val="varon"  class="${folder.genero==='varon'?'active':''}">Varón</button>
            </div>

            <label class="inline" style="gap:8px">
              <input type="checkbox" id="chkDatos" ${folder.datos_enabled?'checked':''}>
              ¿Llevará datos?
            </label>
          </div>
        </div>

        <!-- DERECHA: Datos por FILAS -->
        <div id="datosCol">
          ${
            folder.datos_enabled
              ? `
                <div class="formsec__head" style="margin-bottom:8px; display:flex; align-items:center; justify-content:space-between">
                  <div class="sectitle">Datos a aplicar</div>
                  <button id="btnAddDatoInline" class="btn btn--ghost">+ Añadir dato</button>
                </div>
                <div id="datosList" class="datarows">
                  ${ folder.datos.length ? folder.datos.map(d => datoRowHTML(d)).join('') : `<div class="small muted">No hay datos aún. Usa “+ Añadir dato”.</div>` }
                </div>
              `
              : `<div class="small muted">Activa “¿Llevará datos?” para configurar nombre, especialidad, dedicatoria, etc.</div>`
          }
        </div>
      </div>
    </section>
    <!-- ====== Descripción general (llamativo) ====== -->
    <section class="formsec">
  <div class="sectitle" style="margin-bottom:6px">Imágenes / recursos</div>
  <div id="drop" class="drop">
    <input id="fileInput" type="file" multiple>
    <div class="drop__header">
      <span>Arrastra y suelta aquí, pega con Ctrl/Cmd+V, o</span>
      <a href="#" id="filePick">haz clic para elegir</a>
    </div>
    <div id="imgGrid" class="drop__grid">
      ${folder.files.length ? folder.files.map(fileCardHTML).join('') : ''}
    </div>
  </div>
</section>

    <!-- ====== Bocetos ====== -->
          <section class="formsec">
  <div class="sectitle" style="margin-bottom:6px">Bocetos por producto</div>
  ${bocetosHTML}
</section>


  `;
    /* === Descripción general (bind) === */
const descTA = perDetail.querySelector('#descGeneral');
if(descTA){
  descTA.value = folder.descripcion||'';
  descTA.addEventListener('input', ()=>{ folder.descripcion = descTA.value; });
}
// Delegación por bloque/producto
// Delegación por bloque/producto
perDetail.querySelectorAll('.prod-sketch-block').forEach(block=>{
  const pid = block.dataset.pid;

  block.addEventListener('click', async (e)=>{
    const el = e.target.closest('button[data-action], .pillimg, .pillnote, .ps-img img');
    if(!el) return;

    const grp = ensureSketchGroup(folder, pid);
    let item = null;

    // localizar item si trae data-id
    const idFromBtn = el.dataset.id;
    if (idFromBtn) item = grp.history.find(x=>String(x.id)===String(idFromBtn));

    // Copiar últimas
    if (el.dataset.action === 'copy'){
      await copyLatestForProduct(folder, pid);
      return;
    }

    // Enviar a impresión
    if (el.dataset.action === 'send-print'){
      sendToPrintModal(folder, pid);
      return;
    }

    // Descartar / Reactivar
    if (el.dataset.action === 'reject-toggle'){
      const prev = !!grp.discarded;
      grp.discarded = !grp.discarded;

      pushDesignChange(p, {
        kind:'product_discard_toggle',
        folderId: folder.id,
        folderCode: folder.codigo,
        productId: pid,
        before: prev,
        after: grp.discarded
      });

      if (grp.discarded){
        grp.approvedIds = [];
        grp.printSelectedIds = [];
        grp.printQty = 0;
      }
      updateFolderProgress(folder);
      const cur = state.pedidos.find(pp=>pp.id===state.selId);
      renderPersonalizadosPane(cur);
      if (cur) refreshSendAllBtn(cur);
      return;
    }



    // Historial: miniatura -> visor
    if (el.classList.contains('pillimg')){
      const pillId = el.dataset.id;
      const its = grp.history.find(x=>String(x.id)===String(pillId));
      if (its) viewSketchModal(folder, pid, its);   // <--- usa SIEMPRE el visor
      return;
    }

    

    // Imagen grande de tarjeta -> visor
    if (el.matches('.ps-img img')){
      const card = el.closest('.ps-card');
      const cid = card?.dataset?.id;
      const it = grp.history.find(x=>String(x.id)===String(cid));
      if (it) viewSketchModal(folder, pid, it);
      return;
    }

    // Aprobar / Desaprobar (toggle) desde la tarjeta
    if (el.dataset.action === 'approve'){
      if (el.dataset.action === 'approve'){
        if(!item) return;
        const idx = grp.approvedIds.indexOf(item.id);
        if (idx >= 0){
          // Desaprobar
          grp.approvedIds.splice(idx, 1);
          item.estado = 'propuesto';
        } else {
          // Aprobar esta imagen exacta
          grp.approvedIds.push(item.id);
          item.estado = 'aprobado';
        }
        updateFolderProgress(folder);
        renderPersonalizadosPane(state.pedidos.find(pp=>pp.id===state.selId));
        return;
      }
    }

    // Modificar
    // Modificar (toggle)
    if (el.dataset.action === 'modify'){
      const base = item || grp.history.find(h=>h.tipo==='sketch') || null;
      if(!base){ return; }

      const activeSol = getLatestSolicitudForSketch(grp, base.id);
      if (activeSol){
        // Desactivar modificación -> eliminar la última solicitud ligada a esta imagen
        const idx = grp.history.findIndex(h => h.id === activeSol.id);
        if (idx >= 0) grp.history.splice(idx,1); // elimina también la descripción
        updateFolderProgress(folder);
        const cur = state.pedidos.find(pp=>pp.id===state.selId);
        renderPersonalizadosPane(cur);
        if (cur) renderPanelBar(cur);
        return;
      }else{
        // Crear solicitud normal
        openModifyModal(folder, pid, base);
        return;
      }
    }

  });
});



  /* === Combobox Productos (cerrado por defecto) === */
  const cbInp  = perDetail.querySelector('#cbInput');
  const cbList = perDetail.querySelector('#cbList');

  function rebuildList(){
    const q = (cbInp.value||'').toLowerCase().trim();
    const avail = PRODUCTS.filter(pr => !folder.products.includes(pr.id) && (!q || pr.name.toLowerCase().includes(q)));
    cbList.innerHTML = avail.length
      ? avail.map(pr => `<li class="cbox-item" data-id="${pr.id}">${pr.name}<span class="small muted">Añadir</span></li>`).join('')
      : `<li class="cbox-empty">Sin coincidencias</li>`;
    cbList.hidden = false;

    cbList.querySelectorAll('.cbox-item').forEach(it=>{
      it.addEventListener('mousedown', (e)=>{
        e.preventDefault(); // evita blur antes de seleccionar
        folder.products.push(it.dataset.id);
        pushDesignChange(p, { kind:'product_added', folderId: folder.id, folderCode: folder.codigo, productId: it.dataset.id });
        cbInp.value = '';
        

        renderPersonalizadosPane(p);
      });
    });
  }

  cbInp.addEventListener('focus', rebuildList);
  cbInp.addEventListener('input', rebuildList);
  cbInp.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter' && !cbList.hidden){
      const first = cbList.querySelector('.cbox-item');
      if(first){
        

        folder.products.push(first.dataset.id);
        pushDesignChange(p, { kind:'product_added', folderId: folder.id, folderCode: folder.codigo, productId: first.dataset.id });
        cbInp.value = '';
        renderPersonalizadosPane(p);
      }
    }
  });
  cbInp.addEventListener('blur', ()=>{ setTimeout(()=>{ cbList.hidden = true; }, 80); });

  // Quitar producto
  perDetail.querySelectorAll('#selChips .schip .x').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.parentElement.dataset.id;
      folder.products = folder.products.filter(x=>x !== id);
      pushDesignChange(p, { kind:'product_removed', folderId: folder.id, folderCode: folder.codigo, productId: id });

      renderPersonalizadosPane(p);
    });
  });

  /* === Género === */
  perDetail.querySelectorAll('#segGenero button').forEach(b=>{
  b.addEventListener('click', ()=>{
    const prevGen = folder.genero;
    const nextGen = b.dataset.val;
    if (nextGen === prevGen) return;

    folder.genero = nextGen;
    pushDesignChange(p, {
      kind:'genero_changed',
      folderId: folder.id,
      folderCode: folder.codigo,
      before: prevGen,
      after: nextGen
    });

    renderPersonalizadosPane(p);
  });
});


  /* === Toggle datos === */
  const chk = perDetail.querySelector('#chkDatos');
  chk.addEventListener('change', (e)=>{
    const prev = !!folder.datos_enabled;
    folder.datos_enabled = !!e.target.checked;
    pushDesignChange(p, { kind:'datos_toggle', folderId: folder.id, folderCode: folder.codigo, before: prev, after: folder.datos_enabled });

    renderPersonalizadosPane(p);
  });

  /* === Añadir dato (fila) === */
  const btnAdd = perDetail.querySelector('#btnAddDatoInline');
  if(btnAdd){
    btnAdd.addEventListener('click', ()=>{
      
      const d = newDatoBlock();
      folder.datos.push(d);
      pushDesignChange(p, { kind:'dato_added', folderId: folder.id, folderCode: folder.codigo, tipo: d.tipo });

      renderPersonalizadosPane(p);
    });
  }

  /* === Eventos filas de datos === */
  perDetail.querySelectorAll('.drow').forEach(row=>{
    const id = row.dataset.id;
    const d = folder.datos.find(x=>String(x.id)===String(id));
    if(!d) return;
    row.querySelector('.sel-tipo').addEventListener('change', e=>{ d.tipo=e.target.value; });
    row.querySelector('.sel-ubi').addEventListener('change', e=>{ d.ubicacion=e.target.value; });
    row.querySelector('.inp-etq').addEventListener('input', e=>{ d.etiqueta=e.target.value; });
    row.querySelector('.inp-notas').addEventListener('input', e=>{ d.notas=e.target.value; });
    row.querySelector('.btn-del').addEventListener('click', ()=>{
      
      folder.datos = folder.datos.filter(x=>x.id!==d.id);
      pushDesignChange(p, { kind:'dato_removed', folderId: folder.id, folderCode: folder.codigo, tipo: d.tipo });

      renderPersonalizadosPane(p);
    });
  });

  /* === Drag & Drop imágenes === */
const dz   = perDetail.querySelector('#drop');
const inp  = perDetail.querySelector('#fileInput');
const pick = perDetail.querySelector('#filePick');
const grid = perDetail.querySelector('#imgGrid');


  pick.addEventListener('click', (e)=>{ e.preventDefault(); inp.click(); });
inp.addEventListener('change', ()=> handleFiles(inp.files));

['dragenter','dragover'].forEach(ev=>{
  dz.addEventListener(ev, (e)=>{ e.preventDefault(); e.stopPropagation(); dz.classList.add('drag'); });
});
['dragleave','dragend'].forEach(ev=>{
  dz.addEventListener(ev, ()=> dz.classList.remove('drag'));
});
dz.addEventListener('drop', (e)=>{
  e.preventDefault(); e.stopPropagation(); dz.classList.remove('drag');
  const fl = e.dataTransfer?.files || [];
  if (fl.length) handleFiles(fl);
});

// NUEVO: pegar (Ctrl/Cmd + V) archivos o texto
dz.addEventListener('paste', (e)=>{
  const items = e.clipboardData?.items || [];
  if(!items.length) return;

  const files = [];
  let pendingText = 0;

  for (const it of items){
    if(it.kind==='file'){
      const f = it.getAsFile();
      if (f) files.push(f);
    } else if(it.kind==='string' && it.type==='text/plain'){
      pendingText++;
      it.getAsString(str=>{
        const blob = new Blob([str], {type:'text/plain'});
        const f = new File([blob], `pegado-${Date.now()}.txt`, {type:'text/plain'});
        handleFiles([f]); // cada texto se sube como archivo aparte
      });
    }
  }
  if(files.length) handleFiles(files);
});

function handleFiles(fileList){
  const arr = Array.from(fileList);
  if(!arr.length) return;

  arr.forEach(file=>{
    const url = URL.createObjectURL(file);
    folder.files.push({
      id: Date.now()+Math.random(),
      url,
      name: file.name || ('archivo.'+(file.type?.split('/')[1]||'bin')),
      desc: '',
      type: file.type || 'application/octet-stream',
      size: file.size || 0
    });
    // registra el cambio UNA VEZ por archivo
    pushDesignChange(p, { kind:'file_added', folderId: folder.id, folderCode: folder.codigo, fileName: file.name || 'archivo' });
  });

  folder.imagenes = (folder.files||[]).filter(x=>/^image\//.test(x.type||'')).length;

  // 👇 NO agregues más pushes aquí (el de arriba ya añadió los archivos)
  renderPersonalizadosPane(p);
}

// (vista / borrar / descripción) — genérico para filecard
grid.querySelectorAll('.filecard').forEach(card=>{
  const id = card.dataset.id;
  const item = folder.files.find(x=>String(x.id)===String(id));
  if(!item) return;

  const isImg = /^image\//.test(item.type||'');
  const clickEl = isImg ? card.querySelector('.imgwrap img') : card.querySelector('.filewrap');

  if(clickEl){
    clickEl.addEventListener('click', ()=>{
      // Modal de vista genérico
      let bodyHtml = '';
      if(/^image\//.test(item.type||'')){
        bodyHtml = `<div style="max-width:min(92vw,1000px);">
                      <img style="width:100%;height:auto;max-height:80vh;object-fit:contain;border-radius:12px" src="${item.url}" alt="${escapeHTML(item.name||'archivo')}">
                    </div>`;
      }else if(item.type==='application/pdf'){
        bodyHtml = `<div style="width:min(92vw,1000px);height:80vh">
                      <iframe src="${item.url}" style="width:100%;height:100%;border:0;border-radius:12px"></iframe>
                    </div>`;
      }else{
        bodyHtml = `<div class="small">Tipo: ${escapeHTML(item.type||'desconocido')}</div>
                    <div style="margin-top:8px"><a class="btn" href="${item.url}" target="_blank" rel="noopener">Abrir / descargar</a></div>`;
      }
      openModal({
        title: item.name || 'Archivo',
        body: bodyHtml,
        footer: `<button class="btn" data-modal-close>Cerrar</button>`
      });
    });
  }

  card.querySelector('.x').addEventListener('click', ()=>{
    try{ URL.revokeObjectURL(item.url); }catch(_){}
    folder.files = folder.files.filter(x=>x.id!==item.id);
    folder.imagenes = (folder.files||[]).filter(x=>/^image\//.test(x.type||'')).length;
    pushDesignChange(p, { kind:'file_removed', folderId: folder.id, folderCode: folder.codigo, fileName: item.name || 'archivo' });

    renderPersonalizadosPane(p);
  });

  card.querySelector('textarea').addEventListener('input', e=>{
    item.desc = e.target.value;
  });
});

}

// ----- sub-templates -----
function datoBlockHTML(d){
  return `
  <div class="dblock" data-id="${d.id}">
    <div class="dblock__row--3 dblock__row">
      <div class="field">
        <label>Tipo</label>
        <select class="input sel-tipo">
          <option value="nombre" ${d.tipo==='nombre'?'selected':''}>Nombre</option>
          <option value="especialidad" ${d.tipo==='especialidad'?'selected':''}>Especialidad</option>
          <option value="dedicatoria" ${d.tipo==='dedicatoria'?'selected':''}>Dedicatoria</option>
          <option value="texto" ${d.tipo==='texto'?'selected':''}>Texto libre</option>
        </select>
      </div>
      <div class="field">
        <label>Ubicación</label>
        <select class="input sel-ubi">
          <option value="encima" ${d.ubicacion==='encima'?'selected':''}>Encima del diseño</option>
          <option value="debajo" ${d.ubicacion==='debajo'?'selected':''}>Debajo del diseño</option>
          <option value="izquierda" ${d.ubicacion==='izquierda'?'selected':''}>A la izquierda</option>
          <option value="derecha" ${d.ubicacion==='derecha'?'selected':''}>A la derecha</option>
          <option value="posicion" ${d.ubicacion==='posicion'?'selected':''}>Posición específica</option>
        </select>
      </div>
      <div class="field">
        <label>Etiqueta (opcional)</label>
        <input class="input inp-etq" placeholder="Ej: Nombre" value="${d.etiqueta||''}">
      </div>
    </div>
    <div class="field">
      <label>Instrucciones / posición exacta</label>
      <textarea class="input inp-notas" placeholder="Describe cómo y dónde colocar este dato…">${d.notas||''}</textarea>
    </div>
    <div class="actions">
      <button class="btn btn--danger btn-del">Eliminar</button>
    </div>
  </div>`;
}
function datoRowHTML(d){
  return `
  <div class="drow" data-id="${d.id}">
    <select class="input sel-tipo">
      <option value="nombre" ${d.tipo==='nombre'?'selected':''}>Nombre</option>
      <option value="especialidad" ${d.tipo==='especialidad'?'selected':''}>Especialidad</option>
      <option value="dedicatoria" ${d.tipo==='dedicatoria'?'selected':''}>Dedicatoria</option>
      <option value="texto" ${d.tipo==='texto'?'selected':''}>Texto libre</option>
    </select>

    <select class="input sel-ubi">
      <option value="encima" ${d.ubicacion==='encima'?'selected':''}>Encima</option>
      <option value="debajo" ${d.ubicacion==='debajo'?'selected':''}>Debajo</option>
      <option value="izquierda" ${d.ubicacion==='izquierda'?'selected':''}>Izquierda</option>
      <option value="derecha" ${d.ubicacion==='derecha'?'selected':''}>Derecha</option>
      <option value="posicion" ${d.ubicacion==='posicion'?'selected':''}>Posición específica</option>
    </select>

    <input class="input inp-etq" placeholder="Etiqueta (opcional)" value="${d.etiqueta||''}">
    <input class="input inp-notas" placeholder="Instrucciones / posición exacta" value="${(d.notas||'').replace(/"/g,'&quot;')}">
    <button class="btn btn--danger btn-del" title="Eliminar">✕</button>
  </div>`;
}

function fileCardHTML(f){
  const isImg = /^image\//.test(f.type||'');
  const ext = (f.name||'').split('.').pop()?.toUpperCase() || (f.type?.split('/')[1]?.toUpperCase() || 'FILE');
  return `
    <div class="filecard glass ${isImg?'filecard--img':'filecard--other'}" data-id="${f.id}">
      <div class="${isImg?'imgwrap':'filewrap'}">
        ${
          isImg
          ? `<img src="${f.url}" alt="${escapeHTML(f.name||'archivo')}">`
          : `
            <div class="fileicon">${ext}</div>
            <div class="filename">${escapeHTML(f.name||'archivo')}</div>
          `
        }
      </div>
      <button class="x" title="Eliminar">✕</button>
      <textarea placeholder="Descripción de uso / notas…">${f.desc||''}</textarea>
    </div>
  `;
}



function renderFolderCard(p, folder, isDefault){
  const card = document.createElement('div');
  card.className = 'fcard glass' + (isDefault ? ' fcard--default' : '');
  const bcls = badgeClassForStatus(folder.status);

  card.innerHTML = `
    <div class="fcard__head">
      <div class="fcode">${folder.codigo}</div>
      <div class="fbadges">
        <span class="badge ${bcls}">${folder.status}</span>
        <span class="badge">${folder.imagenes||0} img</span>
      </div>
    </div>
    <div class="fpin" title="Estado">${iconForStatus(folder.status)}</div>
    ${isDefault ? '' : `<button class="fclose" title="Eliminar">✕</button>`}
    <div class="fcard__body">
      <div class="gallery">
        ${Array.from({length:Math.min(folder.imagenes||0, 3)}).map(()=>`<div class="thumb"></div>`).join('') || `<div class="small muted">Sin imágenes</div>`}
      </div>
      <div class="actions" style="display:flex;gap:8px">
        <button class="btn">Abrir</button>
        <button class="btn">Subir</button>
        <button class="btn">ZIP</button>
      </div>
    </div>
  `;

  // X -> confirmar eliminación
  if (!isDefault){
    card.querySelector('.fclose').onclick = ()=>{
      openModal({
        title:`Eliminar ${folder.codigo}`,
        body:`<p>¿Seguro que deseas eliminar esta carpeta?</p>`,
        footer:`<button class="btn" data-modal-close>Cancelar</button><button id="delOk" class="btn btn--danger">Eliminar</button>`,
        onOpen(){
          document.getElementById('delOk').onclick = ()=>{
            p.personalizados = (p.personalizados||[]).filter(x=>x.id!==folder.id);
            document.querySelector('[data-modal-close]').click();
            renderPanelTabs(p);
            renderPersonalizadosPane(p);
          };
        }
      });
    };
  }

  // Abrir (placeholder)
  card.querySelector('.btn').onclick = ()=> {
    // Aquí luego abriremos el detalle de la carpeta
    alert(`Abrir ${folder.codigo} (placeholder)`);
  };

  return card;
}

function renderCatalogoPane(p){
  catList.innerHTML = '';
  (p.catalogo||[]).forEach(it=>{
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="cat-thumb"></div>
      <div>
        <div style="font-weight:700">${it.codigo||'—'}</div>
        <div class="small muted">${p.codigo || p.pre_codigo}</div>
      </div>
      <span class="cat-state">${STATUS_LABEL[it.estado||'pre_pedido']||it.estado||'—'}</span>
    `;
    catList.appendChild(li);
  });
}

function updateEdgeTab(p){
  if(!p){ edgePhone.textContent='Pedidos'; edgeDate.textContent=''; return; }
  edgePhone.textContent = p.celular;
  edgeDate.textContent  = p.entrega ? `${fmtDate(p.entrega)}  ${dayOf(p.entrega)}` : '';
}

/* ---------- Context menu (placeholders) ---------- */
function openCtxMenu(x,y,pedido){
  ctxMenu.style.left = x+'px'; ctxMenu.style.top = y+'px'; ctxMenu.hidden = false;
  ctxMenu.onclick = (e)=>{
    const li = e.target.closest('li[data-action]'); if(!li) return;
    ctxMenu.hidden = true;
    switch(li.dataset.action){
      case 'open':
        state.selId = pedido.id;
        // updateHeader(pedido);  // <- quítalo o déjalo, ya es "safe"
        renderPanelBar(pedido);
        renderPanelTabs(pedido);
        renderPersonalizadosPane(pedido);
        renderCatalogoPane(pedido);
        break;

      case 'approve': aprobarPedido(pedido); break;
      case 'set-delivery': establecerEntrega(pedido); break;
      case 'edit-code': editarCodigo(pedido); break;
      case 'duplicate': duplicarPedido(pedido); break;
      case 'delete': if(confirm('Eliminar (backend). ¿Continuar?')){ state.pedidos = state.pedidos.filter(x=>x.id!==pedido.id); if(state.selId===pedido.id) state.selId=null; render(); } break;
    }
  };
}

/* ---------- Acciones (modales demo) ---------- */
function aprobarPedido(p){
  openModal({
    title:`Aprobar ${p.pre_codigo}`,
    body:`<div class="grid">
      <div class="field"><label>Código de pedido</label><input id="apCode" class="input" placeholder="PED-XXXX"></div>
      <div class="field"><label>Fecha de entrega</label><input id="apDate" class="input" type="date"></div>
    </div>`,
    footer:`<button class="btn" data-modal-close>Cancelar</button><button class="btn btn--primary" id="apOK">Aprobar</button>`,
    onOpen(){
      // Dentro de onOpen() en aprobarPedido():
document.getElementById('apOK').addEventListener('click', async ()=>{
  const code=(document.getElementById('apCode').value||'').trim();
  const date=(document.getElementById('apDate').value||'').trim();
  if(!code || !date){ alert('Completa código y fecha'); return; }

  try{
    const updated = await api.put(`/orders/${p.id}/approve`, {
      codigo: code,
      entrega: date  // yyyy-mm-dd
    });
    // Refleja en el estado local
    p.codigo  = updated.codigo;
    p.entrega = updated.entrega;
    p.estado  = updated.estado || 'aprobado';
    render();
    document.querySelector('[data-modal-close]').click();
    pushNotif(`Aprobado ${updated.codigo}`);
  }catch(err){
    alert('No se pudo aprobar el pedido.\n' + err);
  }
});

    }
  });
}
function establecerEntrega(p){
  openModal({
    title:`Entrega para ${p.codigo||p.pre_codigo}`,
    body:`<div class="grid"><div class="field"><label>Fecha</label><input id="dDate" class="input" type="date" value="${p.entrega||''}"></div></div>`,
    footer:`<button class="btn" data-modal-close>Cancelar</button><button class="btn btn--primary" id="dOK">Guardar</button>`,
    onOpen(){ 
      document.getElementById('dOK').addEventListener('click', async ()=>{
  const d=(document.getElementById('dDate').value||'').trim();
  if(!d){alert('Selecciona una fecha');return;}
  try{
    const updated = await api.patch(`/orders/${p.id}`, { entrega: d });
    p.entrega = updated.entrega;
    render();
    document.querySelector('[data-modal-close]').click();
  }catch(err){
    alert('No se pudo actualizar entrega.\n' + err);
  }
});
}
  });
}
function editarCodigo(p){
  openModal({
    title:`Código para ${p.celular}`,
    body:`<div class="grid"><div class="field"><label>Código</label><input id="cCode" class="input" placeholder="PED-XXXX" value="${p.codigo||''}"></div></div>`,
    footer:`<button class="btn" data-modal-close>Cancelar</button><button class="btn btn--primary" id="cOK">Guardar</button>`,
    onOpen(){ document.getElementById('cOK').addEventListener('click', ()=>{ const code=(document.getElementById('cCode').value||'').trim(); if(!code){alert('Ingresa un código');return;} p.codigo=code; render(); document.querySelector('[data-modal-close]').click(); }); }
  });
}
function duplicarPedido(p){
  const id = Date.now(); const copy = JSON.parse(JSON.stringify(p));
  copy.id=id; copy.pre_codigo=nextPreCode(state.pedidos); copy.codigo=null; copy.estado='pre_pedido';
  state.pedidos.unshift(copy); render();
}
