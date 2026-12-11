// Bloom page transition: a WebGL fragment shader draws a 24-fold mandala web with growing vines, leaves and a glowing edge
// from the point that was pressed (dock, header or any link). The canvas is transparent: only the linework is drawn, the page
// shows through. The route swaps while the web is fully grown, then it fades away once the new page has rendered.
// Light by design: one triangle, ~40% resolution (adaptive), render loop only while playing, hidden at rest, never blocks input.
// Reduced motion or no WebGL: no animation, navigation is immediate. Hard timeouts mean a stuck animation never lingers.
const FRAG = `
precision highp float;
uniform vec2 uRes, uOrigin;
uniform float uP, uRM, uT;
uniform vec3 uLine, uAccent, uNode;
#define TAU 6.2831853
#define PI 3.1415927
float eo(float t){ t = 1. - t; return 1. - t*t*t; }
float eio(float t){ return t < .5 ? 4.*t*t*t : 1. - pow(-2.*t + 2., 3.) / 2.; }
float bayer2(vec2 a){ a = floor(a); return fract(a.x/2. + a.y*a.y*.75); }
float bayer4(vec2 a){ return bayer2(.5*a)*.25 + bayer2(a); }
float ln(float d, float w, float px){ return 1. - smoothstep(w, w + px, d); }
float vine(float bv, float x, float r, float ph, float fq, float del, float g, float px, out float tip){
  float sv = TAU / 8.;
  float head = eio(clamp((g - del) / (1. - del), 0., 1.));
  float vis = step(x, head);
  float c = sv*.25 + sv*.17*sin(x*fq + ph);
  float slopeT = x * sv*.17*fq * cos(x*fq + ph);
  float sl = (bv - c) * r / sqrt(1. + slopeT*slopeT);
  float lat = abs(sl);
  float stem = ln(lat, px*(.5 + .9*(1. - x)), px);
  float glow = exp(-lat*80.) * .22;
  float lp = .045;
  float cell = floor(x / lp), rr = fract(x / lp);
  float side = mod(cell, 2.)*2. - 1.;
  float lw = .8*lp*uRM*sin(PI*rr) * clamp((head - x)/.1, 0., 1.);
  float leaf = step(0., sl*side) * step(.05, x) * (ln(abs(lat - lw), px*.6, px) + .12*step(lat, lw));
  float d2 = length(vec2((x - head)*uRM, lat));
  tip = (1. - smoothstep(px*1.5, px*4.5, d2)) * step(head, .995) * step(.01, head);
  return vis * (stem + leaf*.85 + glow);
}
void main(){
  vec2 fc = gl_FragCoord.xy;
  float px = 1. / uRes.y;
  vec2 p = (fc - uOrigin) / uRes.y;
  float g = min(uP, 1.), q = max(uP - 1., 0.), rev = step(1., uP);
  float r = length(p), x = r / uRM;
  float rad = eo(g)*1.05, hr = eio(q)*1.08;
  float rimAmt = mix(smoothstep(0., .06, g)*(1. - smoothstep(.9, 1., g)), smoothstep(0., .06, q)*(1. - smoothstep(.8, 1., q)), rev);
  float rim = exp(-abs(x - mix(rad, hr, rev))*60.) * rimAmt;
  float fa = pow(1. - q, 1.5);
  float a = atan(p.y, p.x) - uP*.35;
  float rs = r / (1. + q*.12), xs = rs / uRM;
  // early-out: pixels that show nothing skip all the mandala/vine math
  if ((xs > 1.02 || fa < .01) && rim*.85 < .05) { gl_FragColor = vec4(0.); return; }
  vec3 c = vec3(0.); float w = 0.;
  if (xs < 1.02 && fa > .01) {
  float xm = xs / .62, sp = .1, N = 24., sa = TAU / N;
  float aa = mod(a + sa*.5, sa) - sa*.5;
  float t = aa / (sa*.5);
  float xr = xm / (1. - .1*t*t);
  float af = fract((a + PI) / TAU);
  float k = floor(xr/sp + .5);
  float pj = g*1.7 - (k - 1.)*.09;
  float sweep = step(af, clamp(pj, 0., 1.)) * step(.001, pj);
  float ringI = ln(abs(xr - k*sp)*.62*uRM, .5*px, px) * sweep * step(.5, k) * step(k, 10.5);
  float spokeI = ln(abs(sin(aa))*rs, .5*px, px) * step(xm, eo(clamp(g*1.5, 0., 1.))) * step(xm, 1.);
  float k0 = floor(xr/sp), u = fract(xr/sp);
  float dP = abs(abs(t) - .9*sin(PI*u)) * rs*sa*.5;
  float pp = g*1.7 - k0*.09;
  float petal = ln(dP, .5*px, px) * step(af, clamp(pp, 0., 1.)) * step(.001, pp) * (1. - mod(k0, 2.)) * step(0., k0) * step(k0, 8.5) * step(xm, 1.);
  float altAcc = step(mod(k0, 4.), .5);
  vec2 pf = rs * vec2(cos(aa), sin(aa));
  float dN = length(pf - vec2(k*sp*.62*uRM, 0.));
  float id = floor((a + sa*.5) / sa);
  float node = (1. - smoothstep(px*.8, px*2.2, dN)) * (.55 + .45*sin(uT*5. + k*1.3 + id*1.7)) * sweep * step(.5, k) * step(k, 10.5);
  float sv = TAU / 8.;
  float bv = abs(mod(a, sv) - sv*.5);
  float tip1, tip2;
  float v1 = vine(bv, xs, rs, 1.3, 18., 0., g, px, tip1);
  float v2 = vine(bv, xs, rs, 4.0, 23., .12, g, px, tip2);
  // transparent output: colour is the weighted line colour, alpha is the line intensity (no background fill)
  c = uLine*(ringI + petal*(1. - altAcc)*.8 + v1) + uAccent*(spokeI*.5 + petal*altAcc + v2) + uNode*(node + tip1 + tip2);
  w = ringI + spokeI*.5 + petal + node + v1 + v2 + tip1 + tip2;
  }
  vec3 col = c / max(w, .001);
  float al = clamp(fa*w*.6, 0., 1.);  // sparse on purpose: the page stays readable under the linework
  col = mix(col, uLine, clamp(rim*.7, 0., 1.));
  al = clamp(al + rim*.72, 0., 1.);
  float th = bayer4(fc);
  float on = step(th*.9 + .05, al);
  gl_FragColor = vec4(col*on, on);
}`

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let cv: HTMLCanvasElement | null = null, gl: WebGLRenderingContext | null = null, U: Record<string, WebGLUniformLocation | null> = {}
  let settleGrow: (() => void) | undefined
  let disabled = false
  let raf = 0, safety: ReturnType<typeof setTimeout> | undefined, playing = false, scale = 0.4 * (matchMedia('(pointer: coarse)').matches ? 0.8 : 1)
  let CW = 0, CH = 0, origin: [number, number] = [0.5, 0.5], lastPress = 0, phase: 'idle' | 'grow' | 'hold' | 'reveal' = 'idle', pendingReveal = false, resumeReveal: (() => void) | undefined
  const GROW = 400, REVEAL = 500

  // colours come from the site's own tokens (editorial palette, light and dark): ink for the line, the accent for details
  const rgb = (v: string): [number, number, number] => {
    const d = document.createElement('i'); d.style.color = `var(${v})`; d.style.display = 'none'; document.body.appendChild(d)
    const m = getComputedStyle(d).color.match(/[\d.]+/g) || ['20', '18', '15']; d.remove()
    return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255]
  }

  // theme colours are read once and cached: re-reading them at nav time forces a sync style pass in the middle of the transition
  let colLine: [number, number, number] | null = null, colAcc: [number, number, number] | null = null
  const readCols = () => { colLine = rgb('--ink'); colAcc = rgb('--acc') }
  let dark = document.documentElement.classList.contains('dark')
  new MutationObserver(() => {
    const next = document.documentElement.classList.contains('dark')
    if (next !== dark) { dark = next; colLine = colAcc = null }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  let pausedVids: HTMLVideoElement[] = []

  function init(): boolean {
    if (disabled) return false
    if (gl) return true
    cv = document.createElement('canvas'); cv.className = 'bloom-cv'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv)
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' })
    if (!gl) { cv.remove(); cv = null; disabled = true; return false }
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; cv?.remove(); cv = null; disabled = true; stop() })
    const mk = (type: number, src: string) => { const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); return s }
    const pr = gl.createProgram()!
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; cv.remove(); cv = null; disabled = true; return false }
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    for (const n of ['uRes', 'uOrigin', 'uP', 'uRM', 'uT', 'uLine', 'uAccent', 'uNode']) U[n] = gl.getUniformLocation(pr, n)
    // warm-up draw: many drivers only compile the shader on first use, which would stall the first navigation
    cv.width = cv.height = 2; gl.viewport(0, 0, 2, 2)
    gl.uniform2f(U.uRes!, 2, 2); gl.uniform2f(U.uOrigin!, 1, 1); gl.uniform1f(U.uRM!, 1); gl.uniform1f(U.uP!, 0.5); gl.uniform1f(U.uT!, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    readCols()
    return true
  }
  function setup() {
    if (!gl || !cv) return
    const W = innerWidth, H = innerHeight
    CW = Math.max(64, Math.round(W * scale)); CH = Math.max(64, Math.round(H * scale))
    cv.width = CW; cv.height = CH; gl.viewport(0, 0, CW, CH)
    const cx = origin[0] * CW, cy = (1 - origin[1]) * CH
    gl.uniform2f(U.uRes!, CW, CH); gl.uniform2f(U.uOrigin!, cx, cy)
    gl.uniform1f(U.uRM!, Math.max(Math.hypot(cx, cy), Math.hypot(CW - cx, cy), Math.hypot(cx, CH - cy), Math.hypot(CW - cx, CH - cy)) / CH)
    if (!colLine || !colAcc) readCols()
    gl.uniform3fv(U.uLine!, colLine!); gl.uniform3fv(U.uAccent!, colAcc!); gl.uniform3fv(U.uNode!, colAcc!)
  }
  function stop() {
    cancelAnimationFrame(raf); clearTimeout(safety); playing = false; phase = 'idle'; pendingReveal = false
    const finish = settleGrow; settleGrow = undefined; resumeReveal = undefined; finish?.()
    cv?.classList.remove('on'); document.documentElement.classList.remove('bloom-busy')
    if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) }
    const vids = pausedVids; pausedVids = []; vids.forEach((v) => { if (!v.isConnected) return; try { v.play().catch(() => {}) } catch {} })
  }
  function draw(p: number, now: number) { if (!gl) return; gl.uniform1f(U.uP!, p); gl.uniform1f(U.uT!, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3) }

  // Starts the animation and resolves once the web is fully grown (the route swaps now). The reveal runs when the new page is ready.
  function start(): Promise<void> {
    return new Promise((ok) => {
      if (motion.matches || document.hidden) return ok()
      try { if (!init()) return ok() } catch { disabled = true; cv?.remove(); cv = null; gl = null; stop(); return ok() }
      stop(); settleGrow = ok; playing = true; phase = 'grow'
      try { setup() } catch { stop(); return }
      cv!.classList.add('on')
      // Pause decoding during the transition; do not resume videos from a page already removed from the DOM.
      pausedVids = [...document.querySelectorAll('video')].filter((v) => !v.paused)
      pausedVids.forEach((v) => { try { v.pause() } catch {} })
      document.documentElement.classList.add('bloom-busy')
      safety = setTimeout(stop, 7000)
      let tg = 0, tr = 0, last = performance.now(), n = 0, sum = 0
      const frame = () => {
        if (!playing) return
        const now = performance.now(), dt = now - last; last = now
        if (phase === 'grow') {
          if (n > 1 && dt < 100) { sum += dt; if (n === 11 && sum / 10 > 22 && scale > 0.22) { scale *= 0.78; setup() } }
          n++
          tg += Math.min(dt, 50); const g = Math.min(1, tg / GROW); draw(g, now)
          if (g >= 1) {
            phase = 'hold'; raf = 0; settleGrow = undefined; ok()
            // Keep the held frame on screen without a frame loop until Nuxt finishes mounting.
            if (pendingReveal) resumeReveal?.()
            return
          }
        } else if (phase === 'reveal') {
          tr += Math.min(dt, 50); const q = Math.min(1, tr / REVEAL); draw(1 + q, now)
          if (q >= 1) return stop()
        }
        raf = requestAnimationFrame(frame)
      }
      resumeReveal = () => {
        if (phase !== 'hold') return
        phase = 'reveal'; last = performance.now(); raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    })
  }

  // the web grows from the thing that was pressed (dock, header, any link); otherwise from the centre
  window.addEventListener('pointerdown', (e) => {
    const el = e.target as Element | null
    // dock vulcão: a teia cresce do ponto do toque no vulcão
    if (el?.closest?.('.vdock')) { origin = [e.clientX / innerWidth, e.clientY / innerHeight]; lastPress = performance.now(); return }
    const a = el?.closest?.('a, button')
    if (!a) return
    const r = a.getBoundingClientRect()
    // start fetching the destination's code on press, so the swap finds it ready instead of waiting after the web has grown
    const href = (a as HTMLAnchorElement).getAttribute?.('href')
    if (href && href.startsWith('/') && !href.startsWith('//')) preloadRouteComponents(href.split('#')[0]!).catch(() => {})
    origin = [(r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight]; lastPress = performance.now()
  }, { capture: true, passive: true })

  // hover gives the prefetch a head start before the press lands (desktop)
  addEventListener('pointerover', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return
    const href = ((e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null)?.getAttribute?.('href')
    if (href && href.startsWith('/') && !href.startsWith('//')) preloadRouteComponents(href.split('#')[0]!).catch(() => {})
  }, { passive: true })

  // compile the shader and warm the canvas while the page is idle, not in the middle of the first navigation
  nuxtApp.hook('app:mounted', () => {
    if (motion.matches) return
    const warm = () => { try { init() } catch {} }
    if ('requestIdleCallback' in window) (window as any).requestIdleCallback(warm, { timeout: 2000 })
    else setTimeout(warm, 900)
  })

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  motion.addEventListener('change', () => { if (motion.matches) stop() })

  router.beforeEach(async (to, from) => {
    if (!from.matched.length || to.path === from.path) return
    if (performance.now() - lastPress > 2500) origin = [0.5, 0.5]
    await start()
  })
  router.afterEach((_to, _from, failure) => { if (failure) stop() })
  router.onError(stop)
  nuxtApp.hook('page:finish', () => {
    if (!playing) return
    ;(nuxtApp as any).$lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0)
    // the new page's mount work (hydration, observers, data parse) runs while the web is still fully grown.
    // the reveal starts only once the main thread is actually calm (two smooth frames in a row, capped),
    // so it never plays its first frames into a blocked thread and stutters.
    const reveal = resumeReveal
    const t0 = performance.now()
    let calm = 0, last = t0
    const tick = () => {
      if (!playing || pendingReveal || reveal !== resumeReveal) return
      const now = performance.now(), dt = now - last; last = now
      calm = dt < 34 ? calm + 1 : 0
      if (calm >= 2 || now - t0 > 1200) { pendingReveal = true; reveal?.(); return }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
})
