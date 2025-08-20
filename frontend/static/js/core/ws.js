export function connectWS(path, { onEvent } = {}){
  try{
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const url = `${proto}://${location.host}${path}`;
    let ws;
    const open = ()=>{
      ws = new WebSocket(url);
      ws.addEventListener('message', ev=>{
        try{ onEvent?.(JSON.parse(ev.data)); }catch{}
      });
      ws.addEventListener('close', ()=> setTimeout(open, 1500));
    };
    open();
    return { close:()=>ws?.close() };
  }catch(e){ console.debug('WS error', e); return {}; }
}
