const modal = document.getElementById('modal');
const body  = document.getElementById('modalBody');
const foot  = document.getElementById('modalFooter');
const title = document.getElementById('modalTitle');

export function openModal({ title:t, body:html, footer, onOpen }){
  title.textContent = t || '';
  body.innerHTML = html || '';
  foot.innerHTML = footer || `<button class="btn" data-modal-close>Cerrar</button>`;
  modal.hidden = false;

  modal.addEventListener('click', onBackdrop);
  modal.querySelectorAll('[data-modal-close]').forEach(b => b.addEventListener('click', closeModal, { once:true }));
  onOpen?.();
}
function onBackdrop(e){ if(e.target === modal) closeModal(); }
export function closeModal(){ modal.hidden = true; }
