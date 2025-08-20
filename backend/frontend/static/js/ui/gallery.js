import { openModal } from './modal.js';
export function initGallery(Api){
  document.querySelectorAll('[data-gallery]').forEach(g=>{
    g.addEventListener('click', async (e)=>{
      const btn=e.target.closest('[data-view],[data-delete]'); if(!btn) return;
      const fig=e.target.closest('.thumb'); const imgId=fig?.dataset?.imgId; const galleryEndpoint=g.dataset.galleryEndpoint;
      if(btn.hasAttribute('data-view')){ openModal({ title:'Vista previa', body:`<img src="${btn.dataset.src}" style="max-width:100%;border-radius:12px">` }); }
      if(btn.hasAttribute('data-delete')){ if(!confirm('¿Eliminar imagen?')) return; await Api.deleteImagen(galleryEndpoint, imgId); fig.remove(); }
    });
  });
}