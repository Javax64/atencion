export const qs=(s,r=document)=>r.querySelector(s);
export const qsa=(s,r=document)=>[...r.querySelectorAll(s)];
export const el=(tag,attrs={},children=[])=>{ const n=document.createElement(tag);
 Object.entries(attrs).forEach(([k,v])=> k==='class'? n.className=v : n.setAttribute(k,v));
 (Array.isArray(children)?children:[children]).filter(Boolean).forEach(c=> n.append(c.nodeType?c:document.createTextNode(c)));
 return n; };