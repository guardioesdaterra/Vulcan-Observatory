<template>
  <nav
    ref="rootEl"
    class="vdock"
    role="navigation"
    :aria-label="L('Navegação principal', 'Main navigation')"
    tabindex="0"
    @keydown="onKey"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="cancel"
    @contextmenu.prevent
  >
    <canvas ref="cvEl" class="vdock-cv" aria-hidden="true" />
    <svg ref="svgEl" class="vdock-svg" aria-hidden="true" />
    <Teleport to="body">
      <p class="vdock-tip mono" :style="{ opacity: tipShown ? 1 : 0 }" aria-hidden="true">{{ tipText }}</p>
      <div class="vdock-veil" :style="{ opacity: hold * 0.4 }" aria-hidden="true" />
      <p v-if="hintOn" class="vdock-hint mono" aria-hidden="true">
        <svg class="vdock-hint-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v11m0 0-4.5-4.5M12 16l4.5-4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        {{ L('Pressione e segure!', 'Hold me!') }}
      </p>
      <div class="vdock-list mono" :class="{ on: listOn }" aria-hidden="true">
        <div v-for="(sct, i) in SECTIONS" :key="sct.l" class="vdock-li" :class="{ a: secHi === i }">
          <span class="vdock-li-n">{{ L(sct.l, sct.en) }}</span>
          <span v-if="secHi === i" class="vdock-li-subs">
            <b v-for="(sub, j) in sct.subs" :key="sub.to" class="vdock-li-sub" :class="{ a: hiCell === i * 3 + j }">{{ L(sub.l, sub.en) }}</b>
          </span>
        </div>
      </div>
    </Teleport>
    <ul class="vdock-sr">
      <li v-for="s in SECTIONS" :key="s.l">
        <span>{{ L(s.l, s.en) }}</span>
        <ul>
          <li v-for="sub in s.subs" :key="sub.to"><NuxtLink :to="sub.to">{{ L(sub.l, sub.en) }}</NuxtLink></li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
// Dock vulcão: protótipo do usuário integrado ao site (branch de teste).
// 8 seções x 3 subseções, lava em shader 4 cores pixelada, segurar e soltar navega
// (a transição bloom cuida das trocas de rota; âncoras da mesma página rolam rápido).
const { locale } = useLocale()
const route = useRoute()
const router = useRouter()
const nuxtApp = useNuxtApp()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const reduced = import.meta.client ? matchMedia('(prefers-reduced-motion: reduce)').matches : false

// Ícones 24x24 (traço fino, estilo do site)
const IC = [
  'M3.5 11 12 4l8.5 7M5.5 9.8V20h13V9.8M10 20v-5.5h4V20', // início
  'M12 12m-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M15.6 8.4l-2 5.2-5.2 2 2-5.2 5.2-2Z', // explorar
  'M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4zM9 4v14M15 6v14', // mapa
  'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', // água
  'M4 21V9l5-3v15M9 21V4l6 3v14M15 21v-9l5 2v7M3 21h18', // cidades
  'M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5', // projetos
  'M4 5h13v14H4V5zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7', // boletim
  'M12 12m-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M12 11v5.2M12 7.8v.2', // sobre
]
type Sub = { to: string; l: string; en: string }
const SECTIONS: { l: string; en: string; subs: Sub[] }[] = [
  { l: 'Início', en: 'Home', subs: [{ to: '/#manifesto', l: 'Manifesto', en: 'Manifesto' }, { to: '/#mapa-vivo', l: 'Mapa vivo', en: 'Living map' }, { to: '/#diretorio', l: 'Diretório vivo', en: 'Living directory' }] },
  { l: 'Explorar', en: 'Explore', subs: [{ to: '/explorar', l: 'Painéis', en: 'Panels' }, { to: '/pessoas', l: 'Pessoas', en: 'People' }, { to: '/boatos', l: 'Boatos e fatos', en: 'Rumors and facts' }] },
  { l: 'Mapa', en: 'Map', subs: [{ to: '/mapa', l: 'Mapa', en: 'Map' }, { to: '/isso-me-afeta', l: 'Isso me afeta?', en: 'Does this affect me?' }, { to: '/quem-bebe', l: 'Quem bebe daqui', en: 'Who drinks from here' }] },
  { l: 'Água', en: 'Water', subs: [{ to: '/agua-em-numeros', l: 'Água em números', en: 'Water in numbers' }, { to: '/leitor', l: 'Leitor de estudos', en: 'Study reader' }, { to: '/fontes', l: 'Fontes', en: 'Sources' }] },
  { l: 'Cidades', en: 'Cities', subs: [{ to: '/municipio/pocos-de-caldas', l: 'Poços de Caldas', en: 'Poços de Caldas' }, { to: '/municipio/caldas', l: 'Caldas', en: 'Caldas' }, { to: '/municipio/aguas-da-prata', l: 'Águas da Prata', en: 'Águas da Prata' }] },
  { l: 'Projetos', en: 'Projects', subs: [{ to: '/projetos', l: 'Projetos', en: 'Projects' }, { to: '/oportunidades', l: 'Oportunidades', en: 'Opportunities' }, { to: '/soberania', l: 'Soberania', en: 'Sovereignty' }] },
  { l: 'Boletim', en: 'Bulletin', subs: [{ to: '/boletim', l: 'Boletim', en: 'Bulletin' }, { to: '/conta', l: 'Sua conta', en: 'Your account' }, { to: '/jornal', l: 'Jornal do Vulcão', en: 'Volcano Journal' }] },
  { l: 'Sobre', en: 'About', subs: [{ to: '/sobre', l: 'Sobre', en: 'About' }, { to: '/perguntas', l: 'Perguntas sem resposta', en: 'Unanswered questions' }, { to: '/contribuir', l: 'Contribuir', en: 'Contribute' }] },
]
const FLAT = SECTIONS.flatMap((s) => s.subs)
const label = (k: number) => { const s = SECTIONS[(k / 3) | 0]; return `${L(s.l, s.en)} › ${L(s.subs[k % 3].l, s.subs[k % 3].en)}` }

// ---------- shader da lava (4 cores, pixelado, paleta do site) ----------
const S = 4
const FS = `precision mediump float;
uniform vec2 res,P,A;uniform float t,R,press,rip;
float prof(float a){float s=max(abs(sin(a)),.001),c=abs(cos(a));
 float rS=1.25/(c+.95*s),dip=.17*max(0.,1.-(c/s)/.26),rT=(1.-dip)/s;return min(rS,rT);}
float h(vec2 p){
 float v=.5*sin(p.x*.045+t*1.3)+.5*sin(p.y*.06-t*1.7)+.5*sin((p.x+p.y)*.03+t*.9);
 vec2 a=p-A,q=p-P;float k=t-rip;
 v+=2.2*exp(-dot(a,a)/2400.)+3.*press*exp(-dot(q,q)/5200.);
 v+=press*sin(length(q)*.22-k*14.)*exp(-k*2.5-length(q)*.012)*2.*step(0.,k);
 return v;}
void main(){
 vec2 p=gl_FragCoord.xy*${S}.-vec2(res.x*.5,12.);
 float d=length(p),ang=atan(p.y,p.x);vec2 q=p-P;
 float edge=R*prof(ang)+1.8*sin(ang*13.+t*2.)+press*12.*exp(-dot(q,q)/3000.);
 if(p.y<-5.||d>edge)discard;
 float e0=h(p),ex=h(p+vec2(3.,0.)),ey=h(p+vec2(0.,3.));
 vec3 n=normalize(vec3((e0-ex)*8.,(e0-ey)*8.,1.));
 vec3 Ld=normalize(vec3(-.4,.7,.6));
 float df=dot(n,Ld)*.5+.5,sp=pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),26.);
 vec2 u=p/R;float hy=clamp(u.y,0.,1.);
 float vf=sin(u.x*14.+sin(u.y*9.-t*2.)*1.6);
 float veins=smoothstep(.86,.98,vf)*smoothstep(.05,.9,u.y);
 vec2 cp=(u-vec2(0.,.86))*vec2(3.5,9.);
 float heat=.05+.12*hy+.05*df+.4*veins*(.3+.7*hy);
 heat+=1.2*exp(-dot(cp,cp))*(.85+.15*sin(t*3.));
 heat+=.7*exp(-dot(p-A,p-A)/2400.)+.5*press*exp(-dot(q,q)/5200.);
 heat+=.8*sp+smoothstep(edge-8.,edge,d)*.3;
 vec2 g=floor(p/22.),c=fract(p/22.)-.5;float hs=fract(sin(dot(g,vec2(12.9,78.2)))*43758.5);
 vec2 off=(vec2(fract(hs*7.),fract(hs*13.))-.5)*.5;
 float bead=step(hs,.35)*(1.-smoothstep(.12,.16,length(c-off)));
 heat+=bead*smoothstep(.06,0.,length(c-off-vec2(-.05,.05)))*.9+bead*.1;
 float dt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 float idx=floor(clamp(heat,0.,.999)*4.+dt*.8);
 vec3 col=idx<.5?vec3(0.):idx<1.5?vec3(.84,.23,.04):idx<2.5?vec3(1.,.29,.12):vec3(1.,.76,.29);
 gl_FragColor=vec4(col,1.);}`

// Perfil do vulcão: raio da borda (em unidades de R) para o ângulo a
const prof = (a: number) => { const s = Math.max(Math.abs(Math.sin(a)), 0.001), c = Math.abs(Math.cos(a)); const rS = 1.25 / (c + 0.95 * s), dip = 0.17 * Math.max(0, 1 - (c / s) / 0.26), rT = (1 - dip) / s; return Math.min(rS, rT) }

const rootEl = ref<HTMLElement | null>(null)
const cvEl = ref<HTMLCanvasElement | null>(null)
const svgEl = ref<SVGSVGElement | null>(null)
const tipText = ref('')
const tipOn = ref(false)
const hold = ref(0)
// dica de primeiro uso (some depois da primeira navegação; localStorage)
const USED_KEY = 'vdock-used'
const used = ref(false)
// espelhos reativos de act/cur (são lets quentes do loop de animação)
const actR = ref(-1)
const curR = ref(-1)
const hiCell = computed(() => (actR.value >= 0 ? actR.value : curR.value))
const secHi = computed(() => (hiCell.value >= 0 ? (hiCell.value / 3) | 0 : -1))
const listOn = computed(() => tipOn.value)
const tipShown = computed(() => tipOn.value && actR.value < 0)
const hintOn = computed(() => mountedRef.value && !used.value && !tipOn.value)

let gl: WebGLRenderingContext | null = null
let U: Record<string, WebGLUniformLocation | null> = {}
let Rmax = 0, W = 0, H = 0, cx = 0, cy = 0, rect: DOMRect | null = null
let gg: SVGGElement | null = null, hubi: SVGPathElement | null = null, cells: SVGPathElement[] = []
let e = 0, tE = 0, ps = 0, drag = false, T = { x: 0, y: 0 }, P = { x: 0, y: 0 }, A = { x: 0, y: 0 }
let act = -1, cur = -1, Rc = 0, rip = -9, raf = 0, last = 0, visible = true, mounted = false, moved = false, sx = 0, sy = 0
const mountedRef = ref(false)
const PI = Math.PI
const t0 = performance.now()

const pt = (u: number, a: number): [number, number] => { const r = u * Rmax * prof(a); return [r * Math.cos(a), r * Math.sin(a)] }
const fx = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`

function build() {
  let s = '<g id="vdock-gg">'
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) {
    const u0 = 0.3 + 0.7 * j / 3, u1 = 0.3 + 0.7 * (j + 1) / 3, a0 = PI + i * PI / 8, N = 6
    let d = 'M' + fx(pt(u1, a0))
    for (let k = 1; k <= N; k++) d += 'L' + fx(pt(u1, a0 + k * PI / 8 / N))
    for (let k = N; k >= 0; k--) d += 'L' + fx(pt(u0, a0 + k * PI / 8 / N))
    s += `<path class="vdock-c" d="${d}Z"/>`
  }
  const ks = Rmax * 0.12 / 24
  for (let i = 0; i < 8; i++) { const [x, y] = pt(0.415, PI + (i + 0.5) * PI / 8); s += `<g transform="translate(${(x - 12 * ks).toFixed(1)} ${(y - 12 * ks).toFixed(1)}) scale(${ks.toFixed(3)})"><path class="vdock-ic" d="${IC[i]}"/></g>` }
  let hd = 'M' + fx(pt(0.3, PI)); for (let k = 1; k <= 24; k++) hd += 'L' + fx(pt(0.3, PI + k * PI / 24))
  const kh = Rmax * 0.16 / 24
  s += `<path class="vdock-hub" d="${hd}Z"/><g transform="translate(${(-12 * kh).toFixed(1)} ${(-Rmax * 0.13 - 12 * kh).toFixed(1)}) scale(${kh.toFixed(3)})"><path id="vdock-hubi" class="vdock-ic" d=""/></g></g>`
  const svg = svgEl.value!; svg.innerHTML = s
  gg = svg.querySelector('#vdock-gg'); hubi = svg.querySelector('#vdock-hubi')
  cells = [...svg.querySelectorAll('.vdock-c')] as SVGPathElement[]
  mark()
  syncCur()
}

function size() {
  if (!rootEl.value || !cvEl.value || !svgEl.value) return
  Rmax = Math.max(80, Math.min(innerWidth * 0.3, innerHeight * 0.5, 220))
  W = Math.ceil((2.5 * Rmax + 28) / S) * S; H = Math.ceil((Rmax + 26) / S) * S; cx = W / 2; cy = H - 12
  rootEl.value.style.width = W + 'px'; rootEl.value.style.height = H + 'px'
  cvEl.value.width = W / S; cvEl.value.height = H / S
  if (gl) gl.viewport(0, 0, cvEl.value.width, cvEl.value.height)
  svgEl.value.setAttribute('viewBox', `0 0 ${W} ${H}`)
  build()
  rect = rootEl.value.getBoundingClientRect()
  document.documentElement.style.setProperty('--dock-h', Math.round(Rmax * 0.5 + 20) + 'px')
  document.documentElement.style.setProperty('--vdock-full-h', H + 'px')
}

// seção atual pela rota (hub + célula)
function syncCur() {
  const p = route.path.replace(/\/+$/, '') || '/'
  let sec = -1, cell = -1
  FLAT.forEach((sub, k) => {
    const [sp, sh] = sub.to.split('#')
    const clean = (sp || '/').replace(/\/+$/, '') || '/'
    if (clean === p) { sec = (k / 3) | 0; if (sh && route.hash === '#' + sh) cell = k }
  })
  if (sec < 0 && p.startsWith('/municipio/')) sec = 4
  if (sec < 0 && p === '/') sec = 0
  const prev = cur
  cur = cell >= 0 ? cell : -1
  if (hubi) hubi.setAttribute('d', sec >= 0 ? IC[sec] : '')
  if (prev !== cur) mark()
}
function mark() {
  actR.value = act; curR.value = cur
  cells.forEach((c, k) => { c.classList.toggle('a', k === act); c.classList.toggle('u', k === cur) })
  tipText.value = act >= 0 ? label(act) : L('Segure e arraste até uma seção', 'Hold and drag to a section')
}

function hit(R: number): number {
  const d = Math.hypot(T.x, T.y)
  const a = T.y < 0 ? (T.x < 0 ? PI : 0) : Math.atan2(T.y, T.x)
  const u = d / (R * prof(a)); if (u < 0.3 || u > 1.5) return -1
  const i = Math.min(7, Math.max(0, Math.floor((PI - a) / (PI / 8))))
  const j = Math.min(2, Math.floor((u - 0.3) / 0.7 * 3))
  return i * 3 + j
}

function go(k: number) {
  if (k < 0) return
  used.value = true
  try { localStorage.setItem(USED_KEY, '1') } catch {}
  const to = FLAT[k].to
  const [path, hash] = to.split('#')
  const clean = (p: string) => (p.replace(/\/+$/, '') || '/')
  if (clean(path || '/') === clean(route.path)) {
    // mesma página: rolagem rápida até a âncora (sem cortina)
    const el = hash ? document.getElementById(hash) : null
    const lenis = (nuxtApp as any).$lenis
    if (el) { if (lenis) lenis.scrollTo(el, { duration: reduced ? 0 : 0.6 }); else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }) }
    else if (lenis) lenis.scrollTo(0, { duration: reduced ? 0 : 0.6 }); else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    if (hash) history.replaceState(null, '', '#' + hash)
  } else {
    router.push(to) // a cortina bloom faz a transição (900ms) a partir do toque
  }
}

function upd(ev: PointerEvent) { if (!rect) return; T.x = ev.clientX - (rect.left + cx); T.y = (rect.top + cy) - ev.clientY }
function down(ev: PointerEvent) {
  rootEl.value?.setPointerCapture(ev.pointerId)
  drag = true; tE = 1; rip = (performance.now() - t0) / 1e3; moved = false; sx = ev.clientX; sy = ev.clientY; upd(ev); ev.preventDefault()
  act = hit(Rc); mark(); tipOn.value = true
  // origem da escala no ponto do toque (coordenadas da página, não da tela)
  document.documentElement.style.setProperty('--vdock-oy', (ev.clientY + window.scrollY) + 'px')
  document.documentElement.classList.add('vdock-hold')
  try { navigator.vibrate?.(10) } catch {}
}
function move(ev: PointerEvent) { if (drag) { upd(ev); if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moved = true; if (reduced && moved) { const a = hit(Rc); if (a !== act) { act = a; mark() } } } }
function end(ok: boolean) {
  if (!drag) return
  if (ok) { if (moved) act = hit(Rc); go(act) }
  drag = false; tE = 0; act = -1; mark(); tipOn.value = false
  document.documentElement.classList.remove('vdock-hold')
  document.documentElement.style.removeProperty('--vdock-oy')
}
function up() { end(true) }
function cancel() { end(false) }

// teclado: setas escolhem a célula, Enter navega, Esc solta
function onKey(ev: KeyboardEvent) {
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' ', 'Escape']
  if (!keys.includes(ev.key)) return
  ev.preventDefault()
  if (ev.key === 'Escape') { act = -1; tipOn.value = false; mark(); return }
  if (ev.key === 'Enter' || ev.key === ' ') { if (act >= 0) { go(act); act = -1; tipOn.value = false; mark() } return }
  let k = act < 0 ? (cur >= 0 ? cur : 0) : act
  let i = (k / 3) | 0, j = k % 3
  if (ev.key === 'ArrowLeft') i = (i + 7) % 8
  if (ev.key === 'ArrowRight') i = (i + 1) % 8
  if (ev.key === 'ArrowUp') j = Math.min(2, j + 1)
  if (ev.key === 'ArrowDown') j = Math.max(0, j - 1)
  act = i * 3 + j; tipOn.value = true; tE = 1; setTimeout(() => { if (!drag) { tE = 0 } }, 600)
  mark()
}

function initGl(): boolean {
  if (gl) return true
  const cv = cvEl.value!
  gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
  if (!gl) return false
  cv.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); gl = null })
  const mk = (ty: number, src: string) => { const s = gl!.createShader(ty)!; gl!.shaderSource(s, src); gl!.compileShader(s); return s }
  const pr = gl.createProgram()!
  gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
  gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return false }
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  for (const n of ['res', 'P', 'A', 't', 'R', 'press', 'rip']) U[n] = gl.getUniformLocation(pr, n)
  gl.clearColor(0, 0, 0, 0)
  return true
}

function drawGl(t: number, R: number) {
  if (!gl) return
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform2f(U.res!, W, H); gl.uniform2f(U.P!, P.x, P.y); gl.uniform2f(U.A!, A.x, A.y)
  gl.uniform1f(U.t!, t); gl.uniform1f(U.R!, R); gl.uniform1f(U.press!, ps); gl.uniform1f(U.rip!, rip)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

function frame(now: number) {
  if (!mounted) return
  raf = 0
  const dt = Math.min(0.05, (now - last) / 1e3); last = now; const t = (now - t0) / 1e3
  const k1 = 1 - Math.exp(-dt * 16), k2 = 1 - Math.exp(-dt * 10)
  e += (tE - e) * k1; ps += ((drag ? 1 : 0) - ps) * k2
  hold.value = reduced ? (drag ? 1 : 0) : e
  const R = Rc = Rmax * (0.5 + 0.5 * e)
  if (drag && moved) { const a = hit(R); if (a !== act) { act = a; mark() } }
  const cen = (k: number) => { const a = PI + (((k / 3) | 0) + 0.5) * PI / 8, r = R * prof(a) * (0.3 + 0.7 * ((k % 3) + 0.5) / 3); return { x: r * Math.cos(a), y: -r * Math.sin(a) } }
  const tp = drag ? T : { x: 0, y: R * 0.55 }, ta = cen(act >= 0 ? act : Math.max(cur, 0))
  P.x += (tp.x - P.x) * k2 * 1.5; P.y += (tp.y - P.y) * k2 * 1.5
  A.x += (ta.x - A.x) * k2; A.y += (ta.y - A.y) * k2
  gg?.setAttribute('transform', `translate(${cx} ${cy}) scale(${R / Rmax})`)
  if (rootEl.value) rootEl.value.style.clipPath = `ellipse(${R * 1.28 + 8}px ${R + 8}px at 50% ${cy}px)`
  drawGl(t, R)
  if (visible && !reduced) raf = requestAnimationFrame(frame)
}

function kick() { if (!raf && mounted && visible && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame) } }
function onVis() { visible = document.visibilityState === 'visible'; if (visible) { size(); kick() } }

watch(() => route.fullPath, () => syncCur())

onMounted(() => {
  mounted = true
  mountedRef.value = true
  try { used.value = localStorage.getItem(USED_KEY) === '1' } catch {}
  initGl()
  size()
  syncCur()
  document.documentElement.classList.add('has-dock')
  if (reduced) { e = 0; Rc = Rmax * 0.5; drawGl(0, Rmax * 0.5); if (gg) gg.setAttribute('transform', `translate(${cx} ${cy}) scale(0.5)`) }
  else { last = performance.now(); raf = requestAnimationFrame(frame) }
  addEventListener('resize', size)
  document.addEventListener('visibilitychange', onVis)
})
onBeforeUnmount(() => {
  mounted = false
  mountedRef.value = false
  cancelAnimationFrame(raf)
  removeEventListener('resize', size)
  document.removeEventListener('visibilitychange', onVis)
  document.documentElement.classList.remove('has-dock')
  document.documentElement.classList.remove('vdock-hold')
  document.documentElement.style.removeProperty('--dock-h')
  document.documentElement.style.removeProperty('--vdock-full-h')
})
</script>

<style>
.vdock { position:fixed; z-index:90; left:50%; bottom:env(safe-area-inset-bottom, 0px); transform:translateX(-50%); touch-action:none; user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent; cursor:grab; color:#fff; outline:none }
.vdock:focus-visible { outline:2px solid var(--acc); outline-offset:4px; border-radius:12px }
.vdock-cv { position:absolute; inset:0; width:100%; height:100%; image-rendering:pixelated }
.vdock-svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible }
.vdock-c { fill:rgba(0,0,0,0); stroke:rgba(255,75,31,.55); stroke-width:1.2; vector-effect:non-scaling-stroke; transition:fill .12s; shape-rendering:crispEdges }
.vdock-c.u { fill:rgba(255,75,31,.18) }
.vdock-c.a { fill:rgba(255,194,74,.4); stroke:#ffc24a }
.vdock-hub { fill:#000; stroke:#ff4b1f; vector-effect:non-scaling-stroke }
.vdock-ic { fill:none; stroke:#fff; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; pointer-events:none }
.vdock-tip { position:fixed; left:50%; bottom:calc(var(--vdock-full-h, 160px) + 10px + env(safe-area-inset-bottom, 0px)); transform:translateX(-50%); z-index:91; margin:0; padding:8px 14px; background:#000; color:#ffc24a; font:700 15px ui-monospace, Menlo, monospace; white-space:nowrap; border:2px solid #fff; box-shadow:3px 3px 0 #ff4b1f; pointer-events:none; transition:opacity .15s }
.vdock-veil { position:fixed; inset:0; z-index:89; background:#000; pointer-events:none }
.vdock-hint { position:fixed; left:50%; bottom:calc(var(--vdock-full-h, 160px) + 12px + env(safe-area-inset-bottom, 0px)); transform:translateX(-50%); z-index:91; display:flex; align-items:center; gap:8px; margin:0; padding:8px 14px; background:#000; color:#ffc24a; font:700 15px ui-monospace, Menlo, monospace; white-space:nowrap; border:2px solid #fff; box-shadow:3px 3px 0 #ff4b1f; pointer-events:none; animation:vdock-hint-bob 1.8s ease-in-out infinite }
.vdock-hint-ic { width:17px; height:17px; flex:none }
@keyframes vdock-hint-bob { 0%, 100% { transform:translateX(-50%) translateY(0) } 50% { transform:translateX(-50%) translateY(-6px) } }
html.menu-open .vdock-hint, html.cm-lock .vdock-hint { display:none }
.vdock-list { position:fixed; left:50%; bottom:calc(var(--vdock-full-h, 160px) + 58px + env(safe-area-inset-bottom, 0px)); transform:translateX(-50%) translateY(8px); z-index:91; width:min(92vw, 430px); max-height:calc(100dvh - var(--vdock-full-h, 160px) - 140px); overflow:auto; overscroll-behavior:contain; display:flex; flex-direction:column; gap:2px; margin:0; padding:10px; background:#000; color:#fff; border:2px solid #fff; box-shadow:4px 4px 0 #ff4b1f; opacity:0; pointer-events:none; transition:opacity .18s, transform .18s }
.vdock-list.on { opacity:1; transform:translateX(-50%) translateY(0) }
.vdock-li { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 10px; padding:7px 10px; border-radius:8px }
.vdock-li-n { font:700 clamp(15px, 4.4vw, 18px)/1.25 ui-monospace, Menlo, monospace; letter-spacing:.04em }
.vdock-li.a { background:#ff4b1f }
.vdock-li.a .vdock-li-n { color:#000 }
.vdock-li-subs { display:flex; flex-wrap:wrap; gap:6px; width:100%; padding-top:3px }
.vdock-li-sub { font:600 clamp(13px, 3.9vw, 15px)/1.2 ui-monospace, Menlo, monospace; padding:4px 9px; border:1.5px solid rgba(255,255,255,.85); border-radius:999px; color:#fff }
.vdock-li.a .vdock-li-sub { border-color:#000; color:#000 }
.vdock-li-sub.a { background:#ffc24a; border-color:#ffc24a; color:#000 }
.vdock-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; margin:0; padding:0; list-style:none }
.vdock-sr ul { list-style:none }
html.vdock-hold .page-wrap { transform:scale(.9); transform-origin:50% var(--vdock-oy, 60vh) }
.page-wrap { transition:transform .35s ease }
html.menu-open .vdock, html.cm-lock .vdock { display:none }
/* com o dock vulcão em repouso, o cartão de destaques da home sobe para não ficar embaixo do vulcão */
@media (max-width: 800px) { html.has-dock .hs-card { bottom: calc(clamp(1.5rem, 4vw, 3rem) + var(--dock-h, 0px)) } }
@media (prefers-reduced-motion: reduce) { .page-wrap { transition:none } html.vdock-hold .page-wrap { transform:none } .vdock-hint { animation:none } .vdock-list { transition:none } }
</style>
