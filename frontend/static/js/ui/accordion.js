export function initAccordion(rootSel){
  const root=typeof rootSel==='string'?document.querySelector(rootSel):rootSel; if(!root) return;
  root.querySelectorAll('[data-acc-toggle]').forEach(btn=>{
    btn.addEventListener('click', ()=>{ const item=btn.closest('.accordion__item');
      const exp=item.getAttribute('aria-expanded')==='true'; item.setAttribute('aria-expanded',exp?'false':'true'); btn.textContent=exp?'Mostrar':'Ocultar'; });
  });
}