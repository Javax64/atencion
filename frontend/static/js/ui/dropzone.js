export function mountDrop(el, { onFiles } = {}){
  const input = el.querySelector('input[type="file"]') || (()=> {
    const i = document.createElement('input'); i.type='file'; i.hidden=true; el.appendChild(i); return i;
  })();
  el.addEventListener('click', ()=> input.click());
  el.addEventListener('dragover', e=>{ e.preventDefault(); el.classList.add('drop--over'); });
  el.addEventListener('dragleave', ()=> el.classList.remove('drop--over'));
  el.addEventListener('drop', e=>{
    e.preventDefault(); el.classList.remove('drop--over');
    onFiles?.(e.dataTransfer.files);
  });
  input.addEventListener('change', e=> onFiles?.(e.target.files));
}
