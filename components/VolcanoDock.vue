<script setup lang="ts">
// @ts-nocheck — protótipo do usuário portado literalmente do branch de teste; a geometria dinâmica não foi tipada para não alterar o comportamento.
// Dock vulcão: protótipo A/B/C do usuário (3 triângulos na base, 9 opções, shader WebGL 8-bit),
// vindo do teste vulcan-dock-test.pages.dev. Aparece quando a navegação escolhida no onboarding é 'vulcao'.
// Segurar e arrastar escolhe a categoria e a opção; soltar navega (a cortina bloom cuida da troca de rota).
import { createDockPerformanceProbe } from '~/utils/dockPerformance'
const { locale } = useLocale()
const { useLightDock } = useDockMode()
const route = useRoute()
const router = useRouter()
const nuxtApp = useNuxtApp()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const LL = L // o protótipo tem seu próprio L (geometria)
const reduced = import.meta.client ? matchMedia('(prefers-reduced-motion: reduce)').matches : false

type Sub = { to: string; l: string; en: string }
// 3 categorias (A, B, C) x 3 opções. Edite aqui.
const SECTIONS: { l: string; en: string; subs: Sub[] }[] = [
  { l: 'Explorar', en: 'Explore', subs: [{ to: '/mapa', l: 'Mapa', en: 'Map' }, { to: '/explorar', l: 'Painéis', en: 'Panels' }, { to: '/agua-em-numeros', l: 'Água em números', en: 'Water in numbers' }] },
  { l: 'Cidades e ação', en: 'Cities and action', subs: [{ to: '/municipio/pocos-de-caldas', l: 'Cidades', en: 'Cities' }, { to: '/projetos', l: 'Projetos', en: 'Projects' }, { to: '/contribuir', l: 'Contribuir', en: 'Contribute' }] },
  { l: 'Notícias e sobre', en: 'News and about', subs: [{ to: '/boletim', l: 'Boletim', en: 'Bulletin' }, { to: '/jornal', l: 'Jornal do Vulcão', en: 'Vulcan Journal' }, { to: '/sobre', l: 'Sobre', en: 'About' }] },
]
const GI = [
  'M12 12m-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M15.6 8.4l-2 5.2-5.2 2 2-5.2 5.2-2Z', // explorar
  'M4 21V9l5-3v15M9 21V4l6 3v14M15 21v-9l5 2v7M3 21h18', // cidades
  'M4 5h13v14H4V5zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7', // notícias
]
const FLAT = SECTIONS.flatMap((s) => s.subs)
const clean = (p: string) => (p.replace(/\/+$/, '') || '/')
const mkD = (): [string, string[]][] => SECTIONS.map((s) => [L(s.l, s.en), s.subs.map((x) => L(x.l, x.en))])
const curOf = () => FLAT.findIndex((x) => clean(x.to.split('#')[0]) === clean(route.path))
const USED_KEY = 'vdock-used'
let used = false
try { used = !!localStorage.getItem(USED_KEY) } catch {}

function go(k: number) {
  if (k < 0) return
  used = true
  try { localStorage.setItem(USED_KEY, '1') } catch {}
  const to = FLAT[k].to
  const [path, hash] = to.split('#')
  if (clean(path || '/') === clean(route.path)) {
    const el = hash ? document.getElementById(hash) : null
    const lenis = (nuxtApp as any).$lenis
    if (el) { if (lenis) lenis.scrollTo(el, { duration: reduced ? 0 : 0.6 }); else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }) }
    else if (lenis) lenis.scrollTo(0, { duration: reduced ? 0 : 0.6 }); else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  } else {
    router.push(to) // a cortina bloom faz a transição a partir do toque
  }
}

const rootEl = ref<HTMLElement | null>(null)
const cvEl = ref<HTMLCanvasElement | null>(null)
const svgEl = ref<SVGSVGElement | null>(null)
let alive = true, raf = 0
const offs: (() => void)[] = []
const on = (t: any, ev: string, fn: any, o?: any) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)) }

onMounted(async () => {
  await nextTick()
  if (!rootEl.value || !cvEl.value || !svgEl.value) return


// Edite os nomes aqui: 3 categorias (A, B, C) × 3 opções. A ordem dos .panel segue esta lista.
const $=s=>document.querySelector(s),S=4;
const dock=rootEl.value,cv=cvEl.value,svg=svgEl.value,tip=document.querySelector(".vdock-tip"),veil=document.querySelector(".vdock-veil"),hint=document.querySelector(".vdock-hint"),REST=innerWidth<800?.46:.31;
let D=mkD();

// ---------- Geometria (unidades de R, y para cima) ----------
// Base: 3 triângulos (A, B, C). Casca: 9 células. A sobe pela esquerda, B cruza o topo, C desce pela direita.
const L=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
const oL=[[-1.2,0],[-.5,1]],iL=[[-.9,0],[-.4,.62]],oT=[[-.5,1],[.5,1]],iT=[[-.4,.62],[.4,.62]];
const band=(o,i,k)=>[L(o[0],o[1],k/3),L(o[0],o[1],(k+1)/3),L(i[0],i[1],(k+1)/3),L(i[0],i[1],k/3)];
const mir=p=>p.map(([x,y])=>[-x,y]);
const polys=[
 [[-.9,0],[-.4,.62],[0,0]],[[-.4,.62],[.4,.62],[0,0]],[[0,0],[.4,.62],[.9,0]]
].map((u,g)=>({g,s:-1,u}));
for(let g=0;g<3;g++)for(let k=0;k<3;k++)
 polys.push({g,s:k,u:g===0?band(oL,iL,k):g===1?band(oT,iT,k):mir(band(oL,iL,2-k))});
const regs=polys.map(r=>{const n=r.u.length;let a=0,cx=0,cy=0;
 r.u.forEach((p,i)=>{const q=r.u[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1];cx+=p[0]/n;cy+=p[1]/n});
 return{...r,sg:a>0?1:-1,cx,cy}});

// ---------- WebGL: vulcão com floresta, montanhas e cachoeiras (pixel art) ----------
// Em tela de telefone a paisagem ocupa metade da largura e cobre os cartoes das
// paginas: o dock leve (barra de icones) ja e o desenho de reposicao da marca,
// entao em tela estreita ele entra direto, sem tentar o WebGL.
let gl;
if(innerWidth<=600){ useLightDock(); return; }
try { gl=cv.getContext("webgl",{antialias:false,powerPreference:"low-power",failIfMajorPerformanceCaveat:true}); } catch {}
if(!gl){ useLightDock(); return; }
// máscara de cada categoria, gerada a partir das mesmas regiões usadas no toque
const f=v=>v.toFixed(4);
const inPoly=r=>r.u.map(([x0,y0],i)=>{const[x1,y1]=r.u[(i+1)%r.u.length];
 return `step(-.002,${f(r.sg)}*(${f(x1-x0)}*(u.y-(${f(y0)}))-(${f(y1-y0)})*(u.x-(${f(x0)}))))`}).join("*");
const MASK=[0,1,2].map(g=>`if(G==${g}.)return ${regs.filter(r=>r.g===g).map(inPoly).join("+")};`).join("\n ");
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res,P,A;uniform float t,R,press,rip,G,dim,lift;
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float inG(vec2 u){
 ${MASK}
 return 0.;}
// montanha ao fundo, com neve no pico
void peak(vec2 u,float x,float hh,float w,vec3 c,inout vec3 col,inout float al){
 float d=abs(u.x-x)/w, top=hh*(1.-d)+.018*sin(u.x*47.+x*9.);
 if(u.y<top){al=1.;col=u.x<x?c*1.25:c*.8;
  if(u.y>hh*.7+.035*sin(u.x*60.))col=u.x<x?vec3(.96,.98,1.):vec3(.68,.76,.88);}
}
// pinheiros em grade; devolve 1 se o pixel é parte de uma árvore
float tree(vec2 p,float sz,out float shade){
 vec2 g=p/vec2(sz,sz*.8);float row=floor(g.y);g.x+=mod(row,2.)*.5;
 vec2 id=vec2(floor(g.x),row),c=fract(g)-vec2(.5,0.);
 float h=rnd(id);c.x+=(h-.5)*.2;
 float w=.5*(1.-c.y)*(.65+.35*fract(c.y*3.));
 shade=(c.x<0.?1.:.62)*(.8+.4*h);
 return step(abs(c.x),w)*step(.08,c.y);}
// cachoeira: x no topo, x na base, largura
float fall(vec2 u,float x0,float x1,float w){
 float k=clamp(1.-u.y,0.,1.);
 float x=mix(x0,x1,k*k*.5+k*.5)+.025*sin(u.y*13.+x0*20.);
 return abs(u.x-x)/(w*(.55+.9*k));}
void main(){
 vec2 p=gl_FragCoord.xy*${S}.-vec2(res.x*.5,12.);
 vec2 u=p/R,q=p-P;
 if(p.y<-6.)discard;
 vec3 col=vec3(0.);float al=0.,sh;
 // cordilheira
 peak(u,-1.30,.66,.34,vec3(.30,.36,.52),col,al);
 peak(u, 1.32,.72,.34,vec3(.30,.36,.52),col,al);
 peak(u,-1.03,.46,.40,vec3(.24,.30,.40),col,al);
 peak(u, 1.07,.43,.44,vec3(.24,.30,.40),col,al);
 // vulcão
 float edge=1.2-.7*u.y-abs(u.x)+.014*sin(u.y*38.);
 float rim=1.+.022*sin(u.x*31.)+.012*sin(u.x*67.);
 if(edge>0.&&u.y<rim){
  al=1.;
  float light=u.x<0.?1.1:.82;
  // rocha
  col=vec3(.36,.27,.23)*light;
  if(sin(u.x*23.+sin(u.y*11.)*2.5)>.55)col*=.72;
  if(rnd(floor(p/8.))>.86)col*=1.28;
  // mata
  float line=.70+.09*sin(u.x*9.)+.05*sin(u.x*23.+1.);
  if(u.y<line){
   col=vec3(.10,.42,.16)*light;
   if(rnd(floor(p/12.))>.7)col=vec3(.20,.55,.17)*light;
   float tr=tree(p,max(14.,R*.075),sh);
   if(tr>0.)col=vec3(.04,.30,.15)*sh*1.25;
  } else if(u.y<line+.1&&rnd(floor(p/10.))>.55)col=vec3(.22,.50,.18)*light;
  // lava só na cratera, com poucos filetes
  float glow=rim-u.y;
  float drip=.07+.09*pow(max(sin(u.x*19.+2.),0.),6.);
  if(glow<drip)col=vec3(.88,.1,0.);
  if(glow<drip*.55)col=vec3(1.,.55,0.);
  if(glow<.035+.012*sin(t*3.+u.x*17.))col=vec3(1.,.88,.1);
  if(edge<.025)col*=.55;
 }
 // cachoeiras saindo da cratera
 float d=min(min(fall(u,-.27,-.60,.030),fall(u,.07,.17,.034)),fall(u,.34,.80,.028));
 if(u.y<rim+.012&&d<1.){
  al=1.;
  float flow=fract(u.y*7.+t*1.8+rnd(vec2(floor(p.x/4.),1.))*.9);
  col=flow<.22?vec3(.92,.98,1.):flow<.6?vec3(.30,.72,.98):vec3(.10,.50,.88);
  if(d>.72)col=vec3(.75,.93,1.);
 }
 // lagos e espuma na base
 float pool=min(min(length((u-vec2(-.60,0.))*vec2(1.,2.6)),length((u-vec2(.17,0.))*vec2(1.,2.6))),length((u-vec2(.80,0.))*vec2(1.,2.6)));
 float wave=.17+.012*sin(p.x*.16+t*5.);
 if(pool<wave){al=1.;col=sin(pool*70.-t*7.)>.5?vec3(.55,.85,1.):vec3(.08,.45,.82);}
 if(pool<.085&&rnd(floor(p/6.)+floor(t*8.))>.45){al=1.;col=vec3(1.);}
 // floresta no pé das montanhas
 float ground=.09+.035*sin(u.x*17.)+.02*sin(u.x*41.);
 if(abs(u.x)>1.02&&abs(u.x)<1.55&&u.y<ground+.07){
  float tr=tree(p+vec2(5.,0.),max(16.,R*.09),sh);
  if(u.y<ground||tr>0.){al=1.;col=tr>0.?vec3(.05,.36,.16)*sh*1.2:vec3(.07,.30,.12);}
 }
 // brasas subindo da cratera
 vec2 sp=floor(vec2(p.x,p.y-t*18.)/6.);
 if(u.y>rim&&u.y<1.1&&abs(u.x)<.46&&rnd(sp)>.95){al=1.;col=rnd(sp+3.)>.5?vec3(1.,.84,0.):vec3(.95,.25,0.);}
 if(al<.5)discard;
 // brilho do toque e da seção atual
 float k=t-rip;
 col+=.22*press*exp(-dot(q,q)/3200.)+.10*exp(-dot(p-A,p-A)/2400.);
 col+=.3*press*step(.75,sin(length(q)*.2-k*14.))*exp(-k*3.-length(q)*.012)*step(0.,k);
 // fora da categoria escolhida: cinza e apagado
 if(G>=0.){
  float gray=dot(col,vec3(.3,.59,.11));
  float lit=min(inG(u),1.);
  col=mix(col,vec3(.10+gray*.28),dim*(1.-lit));
  col*=1.+lit*lift*(.16+.04*sin(t*4.));
 }
 gl_FragColor=vec4(col,1.);}`;
let U={};
function initGL(){
 const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s};
 const pr=gl.createProgram();
 const vert=sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"),frag=sh(gl.FRAGMENT_SHADER,FS);
 gl.attachShader(pr,vert);gl.attachShader(pr,frag);gl.linkProgram(pr);
 gl.deleteShader(vert);gl.deleteShader(frag);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){ gl.deleteProgram(pr); return false; }
 gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 ["res","P","A","t","R","press","rip","G","dim","lift"].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
 gl.clearColor(0,0,0,0);
 offs.push(()=>{gl.deleteBuffer(b);gl.deleteProgram(pr);});
 return true;
}
try { if (!initGL()) { useLightDock(); return; } } catch { useLightDock(); return; }
on(cv,"webglcontextlost",()=>useLightDock());

// ---------- Dock ----------
let Rmax,W,H,cx,cy,sel=[],els=[],gs=[],hv=-1,hs=0,hz=0,home=0,ox=0,oy=0,z=REST,pid=null,drawn=0;
function build(){
 const q=Rmax,pt=([x,y])=>`${(x*q).toFixed(1)} ${(-y*q).toFixed(1)}`;
 let s=`<ellipse class="hit" cx="${cx}" cy="${cy}" rx="${q*1.25+10}" ry="${q+12}"/><g transform="translate(${cx} ${cy})">`;
 regs.forEach(r=>{
  const X=r.cx*q,Y=-r.cy*q;
  // Cada ícone é um alvo de clique de verdade: sem role/aria-label ele não existe na
  // árvore de acessibilidade (é SVG), e leitor de tela e teste automatizado não o alcançam.
  const _lb = r.s < 0 ? String(D[r.g][0]).replace(/"/g, "&quot;") : "";
  s+=`<g class="k"${r.s < 0 ? ` role="button" tabindex="0" aria-label="${_lb}"` : ""}><path class="c" d="M${r.u.map(pt).join("L")}Z"/>`;
  if(r.s<0){const ks=q*.11/24,b=q*.17;s+=`<rect class="badge" x="${(X-b/2).toFixed(1)}" y="${(Y-b/2).toFixed(1)}" width="${b.toFixed(1)}" height="${b.toFixed(1)}"/><g transform="translate(${(X-12*ks).toFixed(1)} ${(Y-12*ks).toFixed(1)}) scale(${ks.toFixed(3)})"><path class="ic" d="${GI[r.g]}"/></g><text class="lb" x="${X.toFixed(1)}" y="${(Y+b/2+q*.075).toFixed(1)}" font-size="${Math.max(10,q*.062).toFixed(1)}">${D[r.g][0]}</text>`}
  else s+=`<text class="num" x="${X.toFixed(1)}" y="${Y.toFixed(1)}" font-size="${Math.max(15,q*.09).toFixed(1)}">${r.s+1}</text>`;
  s+="</g>";});
 svg.innerHTML=s+`<path id="selb" d=""/><path id="sel" d=""/></g>`;
 gs=[...svg.querySelectorAll(".k")];els=gs.map(g=>g.firstChild);sel=[...svg.querySelectorAll("#selb,#sel")];mark();
}
function size(){
 // Rmax é o tamanho segurando; em repouso o dock é reduzido por REST
 Rmax=Math.max(120,Math.min(innerWidth*.405,innerHeight*.56,360));
 W=Math.ceil((3.3*Rmax)/S)*S;H=Math.ceil((Rmax+26)/S)*S;cx=W/2;cy=H-12;
 dock.style.width=W+"px";dock.style.height=H+"px";
 cv.width=W/S;cv.height=H/S;if(gl)gl.viewport(0,0,cv.width,cv.height);
 svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 build();drawHint();
 const b=dock.getBoundingClientRect();ox=b.left+b.width/2;oy=b.bottom; // fixos em qualquer escala (origem na base)
 syncCanvas(b);
 document.documentElement.style.setProperty("--dock-h",Math.round(H*REST)+"px");document.documentElement.style.setProperty("--vdock-full-h",H+"px");
 dirty=true;
}

// ---------- Aviso curvo "CLICK AND HOLD" ----------
function drawHint(){
 const r=Rmax*REST,w=Math.ceil(r*2.6),h=Math.ceil(r*1.2+40),base=h-12*REST,y=base-r*.5;
 const rx=Math.max(r*.95,118),ry=r*.68+4;
 hint.setAttribute("width",w);hint.setAttribute("height",h);
 hint.innerHTML=`<defs><path id="arc" d="M${w/2-rx} ${y}A${rx} ${ry} 0 0 1 ${w/2+rx} ${y}"/></defs><g><text text-anchor="middle"><textPath href="#arc" startOffset="50%">${LL("SEGURE E ARRASTE","CLICK AND HOLD")}</textPath></text></g>`;
}

// ---------- Estado: categoria G (A/B/C), opção S (1/2/3) ----------
let e=0,tE=0,ps=0,drag=false,T={x:0,y:0},P={x:0,y:0},A={x:0,y:0},G=-1,S_=-1,act=-1,cur=-1,nav=-1,rip=-9,dirty=true,last=performance.now();
const t0=performance.now();
// distância (px) para dentro do polígono: >0 dentro, <0 fora
function inD(r,R){const u=r.u,n=u.length;let m=1e9;
 for(let i=0;i<n;i++){const[x0,y0]=u[i],[x1,y1]=u[(i+1)%n],ex=(x1-x0)*R,ey=(y1-y0)*R;
  m=Math.min(m,r.sg*(ex*(T.y-y0*R)-ey*(T.x-x0*R))/Math.hypot(ex,ey));}
 return m;}
// Histerese: só troca de categoria quando o ponteiro entra "th" px na região nova;
// troca de opção dentro da categoria com "ts" px. Evita mudar por tremor.
function pick(){
 const R=Rmax,th=Math.max(14,R*.08),ts=Math.max(6,R*.03);
 // arrastar para cima ou para longe cancela
 if(T.y>R*1.3||Math.hypot(T.x,T.y)>R*1.9){G=-1;S_=-1;return}
 const d=regs.map(r=>inD(r,R));
 if(G<0){let b=-1,bd=0;d.forEach((v,k)=>{if(v>bd){bd=v;b=k}});
  if(b>=0){G=regs[b].g;S_=Math.max(regs[b].s,0)}return}
 let b=-1,bd=th;
 d.forEach((v,k)=>{if(regs[k].g!==G&&v>=bd){bd=v;b=k}});
 if(b>=0){G=regs[b].g;S_=Math.max(regs[b].s,0);return}
 d.forEach((v,k)=>{const r=regs[k];if(r.g===G&&v>=ts)S_=Math.max(r.s,0)});
}

function mark(){
 act=G>=0?G*3+S_:-1;
 // V/VS: o que está destacado, seja segurando ou só passando o mouse
 const V=drag?G:hv,VS=drag?S_:hs,vis=V>=0?V*3+VS:-1;
 dock.classList.toggle("live",drag||hv>=0);
 const w=V>=0?V:(Math.max(cur,0)/3|0);
 regs.forEach((r,k)=>{const c=els[k].classList,cell=r.s>=0,on=V>=0&&r.g===V;
  c.toggle("w",on);
  c.toggle("u",cell&&k-3===cur);
  gs[k].classList.toggle("w",on&&!cell);
  gs[k].classList.toggle("dm",V>=0&&r.g!==V);});
 sel.forEach(p=>p.setAttribute("d",vis>=0?els[3+vis].getAttribute("d"):""));
 const off=drag&&G<0;
 tip.classList.toggle("x",off);
 const msg=off?LL("✕ Solte para cancelar","✕ Release to cancel"):drag?LL("Solte para abrir · arraste para cima cancela","Release to open · drag up to cancel"):LL("Clique para abrir · segure para explorar","Click to open · hold to explore");
 tip.innerHTML=`<b><svg viewBox="0 0 24 24"><path d="${GI[w]}"/></svg>${D[w][0]}</b><div>${D[w][1].map((n,j)=>`<span class="o${w*3+j===vis?" a":""}${w*3+j===cur?" u":""}"><i>${j+1}</i>${n}</span>`).join("")}</div><em>${msg}</em>`;
}
function hover(ev){
 upd(ev);let b=-1,bd=0;
 regs.forEach((r,k)=>{const v=inD(r,Rmax);if(v>bd){bd=v;b=k}});
 const g=b<0?-1:regs[b].g,o=b<0?0:Math.max(regs[b].s,0);
 if(g!==hv||o!==hs){hv=g;hs=o;hint.classList.toggle("off",g>=0);mark();}
}
function unhover(){if(hv<0)return;hv=-1;hint.classList.remove("off");mark();}
function upd(ev){T.x=(ev.clientX-ox)/z;T.y=(oy-(H-cy)*z-ev.clientY)/z;}
// o vulcão cresce sob o dedo: a escolha só muda depois que o ponteiro realmente se move
let down=null;
function move(){const g=G,s=S_;pick();if(g!==G||s!==S_){mark();if(G>=0&&navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(8);}}
dock.addEventListener("pointerdown",ev=>{
 if(drag||ev.button>0)return;pid=ev.pointerId;svg.setPointerCapture(pid);home=scrollY;hv=-1;drag=true;tE=1;nav=-1;G=-1;S_=-1;rip=(performance.now()-t0)/1e3;upd(ev);down={x:ev.clientX,y:ev.clientY};ev.preventDefault();
 move();mark();dock.classList.add("on");hint.classList.add("off");document.documentElement.classList.add("vdock-hold");document.documentElement.style.setProperty("--vdock-oy",(ev.clientY+scrollY)+"px");});
dock.addEventListener("pointermove",ev=>{if(drag&&ev.pointerId!==pid)return;if(!drag){if(ev.pointerType==="mouse")hover(ev);return;}
 if(down){if(Math.hypot(ev.clientX-down.x,ev.clientY-down.y)<10)return;down=null;}
 upd(ev);move();});
function end(ok){
 if(!drag)return;
 document.documentElement.classList.remove("vdock-hold");if(ok&&act>=0)go(act);
 drag=false;tE=0;G=-1;S_=-1;dock.classList.remove("on");hint.classList.remove("off");document.documentElement.classList.remove("vdock-hold");mark();}
dock.addEventListener("pointerup",ev=>{if(drag&&ev.pointerId!==pid)return;end(true);if(ev.pointerType==="mouse")hover(ev);});
dock.addEventListener("pointerleave",()=>{if(!drag)unhover();});
on(window,"keydown",ev=>{if(ev.key==="Escape")end(false);});
const abort=ev=>{if(ev.pointerId===pid)end(false);};
dock.addEventListener("pointercancel",abort);
svg.addEventListener("lostpointercapture",abort);
dock.addEventListener("contextmenu",ev=>ev.preventDefault());
on(window,"blur",()=>end(false));
on(window,"scroll",()=>dirty=true,{passive:true});
let resizePending=false,rz=0;
on(window,"resize",()=>{
 resizePending=true;
 cancelAnimationFrame(rz);
 rz=requestAnimationFrame(()=>{
  if(document.hidden||document.documentElement.matches('.menu-open,.cm-lock'))return;
  resizePending=false;size();
 });
});
offs.push(()=>cancelAnimationFrame(rz));

const seen=new Map();
const measure=createDockPerformanceProbe();
const initializedAt=performance.now();
let sampleAfter=initializedAt+2500;
on(document,"visibilitychange",()=>{measure(performance.now(),false);sampleAfter=performance.now()+1000;});
watch(()=>route.fullPath,()=>{measure(performance.now(),false);sampleAfter=performance.now()+1200;});
function css(el,p,v){const k=el.id+p;if(seen.get(k)!==v){seen.set(k,v);el.style[p]=v;}}
// A paisagem saiu de dentro do <nav> para poder ficar atrás do conteúdo (o nav tem
// z-index 90 e transform, o que cria um contexto de empilhamento próprio). Como ela
// não é mais filha do dock, a geometria tem que ser copiada do nav a cada mudança de
// escala ou recolhimento; sem isso a paisagem descola dos ícones.
let cvBox={w:0,h:0,l:0,t:0};
function syncCanvas(b?:DOMRect){
 const r=b||dock.getBoundingClientRect();
 if(r.width===cvBox.w&&r.height===cvBox.h&&Math.abs(r.left-cvBox.l)<.5&&Math.abs(r.top-cvBox.t)<.5)return;
 cvBox={w:r.width,h:r.height,l:r.left,t:r.top};
 cv.style.width=r.width+"px";cv.style.height=r.height+"px";cv.style.left=r.left+"px";cv.style.top=r.top+"px";
}

function frame(now){
 if(!alive)return;
 syncCanvas();
 // Do not render behind overlays that hide the dock. Keep sampling frames so
 // the next visible frame resumes without remounting or resetting navigation.
 const covered=document.hidden||document.documentElement.matches('.menu-open,.cm-lock');
 const eligible=!covered&&now>=sampleAfter&&!drag&&!document.documentElement.matches('.mapa-pg,.vdock-hold')&&!document.querySelector('.onb-bd');
 if(measure(now,eligible)){ useLightDock(); return; }
 raf=requestAnimationFrame(frame);
 if(covered)return;
 if(resizePending){cancelAnimationFrame(rz);resizePending=false;size();}
 const busy=drag||e>0||hz>0||hv>=0||dirty;
 if(!busy&&now-drawn<32)return;
 drawn=now;
 const dt=Math.min(.05,(now-last)/1e3);last=now;const t=(now-t0)/1e3;
 const k1=1-Math.exp(-dt*16),k2=1-Math.exp(-dt*10),R=Rmax;
 e+=(tE-e)*k1;ps+=((drag?1:0)-ps)*k2;
 const th=!drag&&hv>=0?1:0;hz+=(th-hz)*k1;
 // encerra as transições para o loop voltar ao repouso
 if(Math.abs(tE-e)<.002)e=tE;if(Math.abs(th-hz)<.002)hz=th;
 if(dirty){dirty=false;}
 const ci=act>=0?act:hv>=0?hv*3+hs:cur,tp=drag?T:{x:0,y:R*.55},ta=ci>=0?{x:regs[3+ci].cx*R,y:regs[3+ci].cy*R}:{x:0,y:R*.5};
 P.x+=(tp.x-P.x)*k2*1.5;P.y+=(tp.y-P.y)*k2*1.5;
 A.x+=(ta.x-A.x)*k2;A.y+=(ta.y-A.y)*k2;
 z=REST+(1-REST)*e+.07*hz*(1-e);
 css(dock,"transform",`translateX(-50%) scale(${z.toFixed(4)})`);
 const op=Math.min(1,Math.max(e,hz)*1.4);
 css(tip,"opacity",op.toFixed(3));
 if(op>0)css(tip,"transform",`translate(-50%,${-((Rmax+12)*z+14).toFixed(1)}px)`);
 css(veil,"opacity",(e*.4).toFixed(3));
 if(gl){
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(U.res,W,H);gl.uniform2f(U.P,P.x,P.y);gl.uniform2f(U.A,A.x,A.y);
  gl.uniform1f(U.t,t);gl.uniform1f(U.R,R);gl.uniform1f(U.press,ps);gl.uniform1f(U.rip,rip);gl.uniform1f(U.G,drag?G:hv);gl.uniform1f(U.dim,drag?Math.min(1,e*1.5):.6*hz);gl.uniform1f(U.lift,drag?e:hz);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
}
size();raf=requestAnimationFrame(frame);

  if (used) hint.style.display = 'none'
  // A dica "SEGURE E ARRASTE" ensina uma vez e nao volta: some no primeiro uso do
  // dock ou sozinha depois de alguns segundos, e a partir dai fica desligada.
  // Enquanto esta de pe ela apenas sai da frente quando a pagina desce.
  const semDica = () => used
  const tuckHint = () => { if (hint && hint.style.display !== 'none') hint.style.opacity = (semDica() || scrollY > innerHeight * 0.5) ? '0' : '' }
  addEventListener('scroll', tuckHint, { passive: true }); tuckHint()
  let dicaTimer = 0
  if (!used && hint) {
    dicaTimer = window.setTimeout(() => {
      used = true
      try { localStorage.setItem(USED_KEY, '1') } catch {}
      if (!hint) return
      hint.style.opacity = '0'
      window.setTimeout(() => { if (hint) hint.style.display = 'none' }, 500)
    }, 7000)
  }
  offs.push(() => clearTimeout(dicaTimer))
  offs.push(() => removeEventListener('scroll', tuckHint))
  // Recolhe a paisagem quando a pagina desce e devolve quando sobe. O dock nunca
  // some: encostar o ponteiro, tocar ou arrastar traz de volta na hora.
  let ultimoY = scrollY
  const tuckDock = () => {
    const y = scrollY, dy = y - ultimoY
    if (Math.abs(dy) < 8) return
    ultimoY = y
    if (drag) { dock.classList.remove('tucked'); return }
    dock.classList.toggle('tucked', dy > 0 && y > innerHeight * 0.4)
  }
  addEventListener('scroll', tuckDock, { passive: true })
  offs.push(() => removeEventListener('scroll', tuckDock))
  const destuck = () => dock.classList.remove('tucked')
  // Encostar na faixa do rodape tambem traz a paisagem de volta (o dock tem
  // pointer-events:none, entao o gatilho confiavel e a posicao do ponteiro).
  const faixa = (ev) => { if (ev.clientY > innerHeight - 150) destuck() }
  addEventListener('pointermove', faixa, { passive: true })
  offs.push(() => removeEventListener('pointermove', faixa))
  dock.addEventListener('pointerenter', destuck)
  dock.addEventListener('pointerdown', destuck)
  dock.addEventListener('focusin', destuck)
  offs.push(() => { dock.removeEventListener('pointerenter', destuck); dock.removeEventListener('pointerdown', destuck); dock.removeEventListener('focusin', destuck) })
  cur = curOf(); mark()
  watch(() => route.path, () => { cur = curOf(); mark(); dirty = true })
  watch(locale, () => { D = mkD(); build(); mark(); drawHint() })

})
onBeforeUnmount(() => {
  alive = false
  cancelAnimationFrame(raf)
  offs.forEach((f) => f())
  const h = document.documentElement
  h.classList.remove('vdock-hold')
  h.style.removeProperty('--dock-h'); h.style.removeProperty('--vdock-full-h'); h.style.removeProperty('--vdock-oy')
})
</script>

<template>
 <div class="vdock-root">
  <canvas ref="cvEl" class="vdock-cv" aria-hidden="true" />
  <nav ref="rootEl" class="vdock" role="navigation" :aria-label="L('Navegação principal', 'Main navigation')">
    <svg ref="svgEl" class="vdock-svg" aria-hidden="true" />
    <Teleport to="body">
      <div class="vdock-tip" aria-hidden="true" />
      <div class="vdock-veil" aria-hidden="true" />
      <svg class="vdock-hint" aria-hidden="true" />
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
 </div>
</template>

<style>
.vdock-root{display:contents}
.vdock-veil{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:89}
.vdock{position:fixed;left:50%;bottom:env(safe-area-inset-bottom,0px);transition:transform .42s cubic-bezier(.22,.61,.36,1),opacity .3s ease;transform:translateX(-50%) scale(.68);transform-origin:50% 100%;pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;z-index:90}
.vdock-cv{position:fixed;left:0;top:0;z-index:1;pointer-events:none;image-rendering:pixelated}
.vdock-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.vdock .hit{fill:transparent;pointer-events:all;cursor:grab}
.vdock.on .hit{cursor:grabbing}
/* Ao descer a pagina a paisagem recolhe ate sobrar a copa: o dock continua ali e
   volta ao subir, ao encostar o ponteiro ou ao tocar. Evita cobrir texto no meio da rolagem. */
.vdock.tucked{translate:0 56%;opacity:.92}
@media (prefers-reduced-motion:reduce){.vdock{transition:none}}
.vdock.nogl .c{fill:#14521f;stroke-opacity:.5}
.vdock-hint{position:fixed;left:50%;bottom:env(safe-area-inset-bottom,0px);transform:translateX(-50%);z-index:91;pointer-events:none;overflow:visible;transition:visibility .15s, opacity .25s ease}
.vdock-hint text{font:900 17px ui-monospace,Menlo,monospace;letter-spacing:.22em;fill:#ffd500;stroke:#000;stroke-width:5px;paint-order:stroke;stroke-linejoin:round}
.vdock-hint g{animation:vd-pisca 2.2s ease-in-out infinite}
.vdock-hint.off{visibility:hidden}
@keyframes vd-pisca{0%,100%{opacity:0;transform:translateY(5px)}30%,75%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.vdock-hint g,.vdock #sel{animation:none!important}}
/* repouso: só a paisagem e os ícones; a grade aparece ao passar o mouse ou segurar */
.vdock .c{fill:transparent;stroke:#fff;stroke-width:1.2;stroke-opacity:0;vector-effect:non-scaling-stroke;stroke-linejoin:round;transition:fill .15s,stroke-opacity .15s}
.vdock.live .c{stroke-opacity:.18}
.vdock.live .c.w{stroke:#ffd500;stroke-opacity:.85;fill:rgba(255,213,0,.07)}
.vdock .c.u{fill:rgba(255,213,0,.16)}
.vdock #sel{fill:rgba(255,255,255,.16);stroke:#fff;stroke-width:3.5;stroke-dasharray:9 5;vector-effect:non-scaling-stroke;stroke-linejoin:round;animation:vd-marcha .6s linear infinite}
.vdock #selb{fill:none;stroke:#000;stroke-width:6;vector-effect:non-scaling-stroke;stroke-linejoin:round}
@keyframes vd-marcha{to{stroke-dashoffset:-14}}
.vdock .badge{fill:rgba(0,0,0,.72);stroke:#fff;stroke-width:2;vector-effect:non-scaling-stroke;shape-rendering:crispEdges;transition:fill .15s}
.vdock .ic{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vdock .lb,.vdock .num{font-family:ui-monospace,Menlo,monospace;font-weight:800;fill:#fff;stroke:#000;stroke-width:4px;paint-order:stroke;stroke-linejoin:round;text-anchor:middle;opacity:0;transition:opacity .15s}
.vdock.live .lb,.vdock.live .num{opacity:1}
.vdock .num{dominant-baseline:central}
.vdock .k.w .badge{fill:#ffd500;stroke:#000}
.vdock .k.w .ic{stroke:#000}
.vdock .k.w .lb{fill:#ffd500}
.vdock .k.dm .badge{stroke:#777}
.vdock .k.dm .ic{stroke:#8a8a8a}
.vdock .k.dm .lb,.vdock .k.dm .num{fill:#999}
.vdock-tip{position:fixed;left:50%;bottom:env(safe-area-inset-bottom,0px);width:max-content;transform:translateX(-50%);z-index:91;padding:8px 10px;background:#000;color:#fff;font:700 13px ui-monospace,Menlo,monospace;opacity:0;pointer-events:none;max-width:96vw;box-sizing:border-box;border:2px solid #fff;box-shadow:3px 3px 0 #e11b00}
.vdock-tip b{display:flex;align-items:center;gap:6px;color:#ffd500;font-size:14px;margin-bottom:6px}
.vdock-tip svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vdock-tip div{display:flex;gap:6px}
.vdock-tip i{font-style:normal;margin-right:6px;opacity:.7}
.vdock-tip .o{padding:6px 9px;border:2px solid #ffd500;color:#fff;white-space:nowrap}
.vdock-tip .o.u{border-color:#fff;border-style:dashed}
.vdock-tip .o.a{background:#ffd500;color:#000;border-color:#fff;border-style:solid}
.vdock-tip em{display:block;margin-top:7px;font-style:normal;font-weight:400;font-size:11px;color:#bbb;text-align:center;white-space:nowrap}
.vdock-tip.x{border-color:#e11b00}
.vdock-tip.x .o{opacity:.4}
.vdock-tip.x em{color:#fff;font-weight:700}
.vdock-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; margin:0; padding:0; list-style:none }
.vdock-sr ul { list-style:none }
html.vdock-hold .page-wrap { transform:scale(.9); transform-origin:50% var(--vdock-oy, 60vh) }
.page-wrap { transition:transform .35s ease }
html.menu-open .vdock, html.cm-lock .vdock { display:none }
html.menu-open .vdock-hint, html.cm-lock .vdock-hint { display:none }

@media (prefers-reduced-motion: reduce) { .page-wrap { transition:none } html.vdock-hold .page-wrap { transform:none } }
</style>
