/* Server-side calls with a vk_ token (things that live on the server, not in a
 * tab). Base: the Worker that serves the site's API. */
const BASE = process.env.VULCAO_API_BASE || 'https://vulcao.org';
const TOKEN = process.env.VULCAO_TOKEN || '';

async function call(method, path, body) {
  const headers = { accept: 'application/json' };
  if (TOKEN) headers.authorization = 'Bearer ' + TOKEN;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 2000) }; }
  if (!res.ok) {
    const err = new Error(`API ${method} ${path} -> ${res.status}`);
    err.code = data && data.error ? String(data.error) : 'http_' + res.status;
    err.status = res.status;
    err.detail = data;
    throw err;
  }
  return data;
}

export const api = {
  configured: !!TOKEN,
  base: BASE,
  scopes: () => call('GET', '/api/scopes'),
  deckCreate: (title) => call('POST', '/api/slides/deck', { title }),
  deckGet: (id) => call('GET', '/api/slides/deck/' + encodeURIComponent(id)),
  deckUpdate: (id, data) => call('PUT', '/api/slides/deck/' + encodeURIComponent(id), data),
  deckDelete: (id) => call('DELETE', '/api/slides/deck/' + encodeURIComponent(id))
};
