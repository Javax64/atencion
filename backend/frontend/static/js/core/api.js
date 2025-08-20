const base = ''; // mismo origen; si sirves aparte, pon "http://localhost:8000"

async function http(method, path, body, extra={}) {
  const opts = { method, headers:{ 'Accept':'application/json' }, ...extra };
  if (body && !(body instanceof FormData)) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  if (body instanceof FormData) { opts.body = body; }
  const res = await fetch(base + path, opts);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json') ? res.json() : res.text();
}

export const Api = {
  // Pedidos
  listPedidos(){ return http('GET', '/api/pedidos'); },
  getPedido(id){ return http('GET', `/api/pedidos/${id}?include=personalizados,imagenes,catalogo`); },
  createPedido(data){ return http('POST','/api/pedidos', data); },

  // Personalizados (carpetas)
  createPersonalizado(pedidoId){ return http('POST', `/api/pedidos/${pedidoId}/disenos`, {}); },
  uploadImagenes(pedidoId, disenoId, files){
    const fd = new FormData(); [...files].forEach(f=>fd.append('files', f));
    return http('POST', `/api/pedidos/${pedidoId}/disenos/${disenoId}/imagenes`, fd);
  },
  deleteImagen(pedidoId, disenoId, imgId){ return http('DELETE', `/api/pedidos/${pedidoId}/disenos/${disenoId}/imagenes/${imgId}`); },
  zipDescargaURL(pedidoId, disenoId){ return `/api/pedidos/${pedidoId}/disenos/${disenoId}/imagenes.zip`; },

  patchPersonalizado(disenoId, payload){ return http('PATCH', `/api/personalizados/${disenoId}`, payload); },

  // Catálogo del pedido
  addCatalogItem(pedidoId, { file, codigo }){
    const fd = new FormData();
    if (file) fd.append('file', file);
    if (codigo) fd.append('codigo', codigo);
    return http('POST', `/api/pedidos/${pedidoId}/catalogo/items`, fd);
  },
  listCatalogItems(pedidoId){ return http('GET', `/api/pedidos/${pedidoId}/catalogo/items`); },
  deleteCatalogItem(pedidoId, itemId){ return http('DELETE', `/api/pedidos/${pedidoId}/catalogo/items/${itemId}`); },
};
