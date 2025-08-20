// Tabs "carpeta" del panel
document.addEventListener('click', (e)=>{
  const tab = e.target.closest('.foldertab'); if(!tab) return;
  const all = [...tab.parentElement.querySelectorAll('.foldertab')];
  all.forEach(t=>{
    const is = t===tab;
    t.classList.toggle('active', is);
    const panel = document.getElementById('tab-'+t.dataset.tab);
    if(panel) panel.hidden = !is;
  });
});

// Tabs del drawer (Notificaciones/Tareas)
document.addEventListener('click', (e)=>{
  const t = e.target.closest('.tabs.tabs--drawer .tab'); if(!t) return;
  const wrap = t.parentElement;
  wrap.querySelectorAll('.tab').forEach(x=>{
    const is = x === t;
    x.classList.toggle('tab--active', is);
    x.setAttribute('aria-selected', is?'true':'false');
    const pane = document.getElementById('tab-'+x.dataset.tab);
    if(pane) pane.hidden = !is;
  });
});
