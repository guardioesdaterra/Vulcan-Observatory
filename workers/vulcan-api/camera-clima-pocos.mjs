const CLIMA_POCOS_EMBED = 'https://www.climaaovivo.com.br/embed/mg/pocos-de-caldas-minas-garden-hotel';
const CLIMA_POCOS_PLAYLIST = /https:\/\/streaming3\.climaaovivo\.com\.br\/[^\s"'<>]+playlist\.m3u8[^\s"'<>]*/;
async function handleClimaPocos() {
  function respond(body, status, cache) {
    return new Response(JSON.stringify(body), { status, headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': cache,
    } });
  }
  try {
    const page = await fetch(CLIMA_POCOS_EMBED, {
      redirect: 'error',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; VulcanObservatoryCamera/1.0)', accept: 'text/html' },
      signal: AbortSignal.timeout(8000),
    });
    if (page.ok) {
      const match = (await page.text()).match(CLIMA_POCOS_PLAYLIST);
      if (match) {
        const url = new URL(match[0].replace(/&amp;/g, '&'));
        if (url.protocol === 'https:' && url.hostname === 'streaming3.climaaovivo.com.br' && url.pathname.endsWith('/playlist.m3u8')) {
          return respond({ url: url.href }, 200, 'public, max-age=120');
        }
      }
    }
  } catch { /* The camera page keeps its external link available. */ }
  return respond({ error: 'playlist not found' }, 502, 'no-store');
}

export { handleClimaPocos };
