// Ring membership was supplied by the editor. The contours are illustrative, not to scale.
export const seatDocs = 'https://www.ibge.gov.br/estatisticas/sociais/populacao/27385-localidades.html'
const seatZip = 'https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/Localidades_do_Brasil/2022/Localidades_Municipios_kml.zip'
type Seat = { slug: string; name: string; uf: 'MG' | 'SP'; ibge: number; lat: number; lon: number }
export type SeatFile = { source: {url: string; documentation: string; edition: number}; cities: Seat[] }
export const originSlug = 'pocos-de-caldas'
export function checkSeats(value: unknown, previous?: SeatFile): SeatFile {
  const x = value as SeatFile
  if (x?.source?.url !== seatZip || x.source.documentation !== seatDocs || x.source.edition !== 2022 || !Array.isArray(x.cities) || x.cities.length !== 13) throw new Error('Invalid source metadata or seat count')
  if (new Set(x.cities.map(c=>c.slug)).size !== 13 || new Set(x.cities.map(c=>c.ibge)).size !== 13) throw new Error('Duplicate municipality')
  const valid = x.cities.every(c => typeof c.slug === 'string' && /^[a-z-]+$/.test(c.slug) && typeof c.name === 'string' && c.name.length > 0 && (c.uf === 'MG' || c.uf === 'SP') && Number.isInteger(c.ibge) && `${c.ibge}`.length === 7 && Number.isFinite(c.lat) && Number.isFinite(c.lon) && c.lat > -23 && c.lat < -20 && c.lon > -48 && c.lon < -45 && (!previous || previous.cities.some(p => p.slug === c.slug && p.ibge === c.ibge && p.uf === c.uf)))
  if (!valid || !x.cities.some(c => c.slug === originSlug && c.ibge === 3151800)) throw new Error('Invalid municipality seat')
  return x
}

// Vincenty's inverse on the GRS 80 ellipsoid used by SIRGAS 2000. Distances
// between nearby seats follow the ellipsoid, not roads or the drawn contours.
const rad = (n: number) => n * Math.PI / 180
export function geodesic(a: Seat, b: Seat) {
  if (a.lat === b.lat && a.lon === b.lon) return { km: 0, azimuth: 0 }
  const major=6378137, f=1/298.257222101, minor=major*(1-f)
  const u1=Math.atan((1-f)*Math.tan(rad(a.lat))), u2=Math.atan((1-f)*Math.tan(rad(b.lat)))
  const s1=Math.sin(u1), c1=Math.cos(u1), s2=Math.sin(u2), c2=Math.cos(u2), L=rad(b.lon-a.lon)
  let lambda=L, sigma=0, ss=0, cs=0, ca2=0, c2sm=0, settled=false
  for(let i=0;i<80;i++){
    const sl=Math.sin(lambda), cl=Math.cos(lambda)
    ss=Math.hypot(c2*sl,c1*s2-s1*c2*cl); cs=s1*s2+c1*c2*cl; sigma=Math.atan2(ss,cs)
    const sa=c1*c2*sl/ss; ca2=1-sa*sa; c2sm=ca2>1e-12?cs-2*s1*s2/ca2:0
    const C=f*ca2/16*(4+f*(4-3*ca2))
    const next=L+(1-C)*f*sa*(sigma+C*ss*(c2sm+C*cs*(-1+2*c2sm*c2sm)))
    if(Math.abs(next-lambda)<1e-12){lambda=next;settled=true;break}
    lambda=next
  }
  if(!settled) throw new Error('Distance did not converge')
  const usq=ca2*(major*major-minor*minor)/(minor*minor)
  const A=1+usq/16384*(4096+usq*(-768+usq*(320-175*usq)))
  const B=usq/1024*(256+usq*(-128+usq*(74-47*usq)))
  const d=B*ss*(c2sm+B/4*(cs*(-1+2*c2sm*c2sm)-B/6*c2sm*(-3+4*ss*ss)*(-3+4*c2sm*c2sm)))
  return { km:minor*A*(sigma-d)/1000, azimuth:Math.atan2(c2*Math.sin(lambda),c1*s2-s1*c2*Math.cos(lambda)) }
}

const grouping = [['Anel interno', 'Inner ring', 'Lower', 150, 7], ['Anel médio', 'Middle ring', 'Medium', 300, 14], ['Anel externo', 'Outer ring', 'Higher', 440, 20]] as const
const seeded = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let n = Math.imul(seed ^ seed >>> 15, 1 | seed); n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n; return ((n ^ n >>> 14) >>> 0) / 4294967296 }
const r = seeded(11), harmonics = [2, 3, 4, 7].map(i => ({ i, a: .04 + r() * .07, p: r() * 6.28 }))
type Point = [number, number]
function point(k: number, angle: number): Point {
  const f = harmonics.reduce((a, h) => a + h.a * Math.sin(h.i * angle + h.p + k * .11) * (.3 + k / 22), 1)
  const d = k / 22 * 480 * f
  return [500 + Math.cos(angle) * d * 1.08, 500 + Math.sin(angle) * d * .94]
}
// Os mesmos pontos do anel, exportados: a projeção 3D (/vulcan) desenha os três anéis
// do atlas da capa com a mesma geometria, em vez de um círculo.
export function contourRingPoints(k: number, samples = 140): Point[] {
  return Array.from({ length: samples }, (_, j) => point(k, j / samples * 6.2832))
}
function path(k: number) {
  const p = contourRingPoints(k); const f = (v: number) => v.toFixed(1)
  return 'M' + f(p[0]![0]) + ' ' + f(p[0]![1]) + p.map((b, j) => {
    const a = p[(j + 139) % 140]!, c = p[(j + 1) % 140]!, d = p[(j + 2) % 140]!
    return `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - b[0]) / 6)} ${f(c[1] - (d[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }).join('') + 'Z'
}
export const contourLines = Array.from({ length: 22 }, (_, i) => ({ k: i + 1, layer: Math.floor(i / 7) > 2 ? 2 : Math.floor(i / 7), d: path(i + 1) }))
const membership = [
  ['pocos-de-caldas', 'aguas-da-prata', 'caldas', 'andradas'],
  ['bandeira-do-sul', 'ibitiura-de-minas', 'sao-joao-da-boa-vista'],
  ['divinolandia', 'santo-antonio-do-jardim', 'botelhos', 'sao-sebastiao-da-grama', 'vargem-grande-do-sul', 'santa-rita-de-caldas'],
] as const
export function contourModel(input: SeatFile) {
  const origin: Seat = {...input.cities.find(c=>c.slug===originSlug)!,lat:-21.867,lon:-46.572}
  const groups = new Map<string, number>(membership.flatMap((slugs,index)=>slugs.map(slug=>[slug,index] as const)))
  const bearings = input.cities.map(c=>{
    const group=groups.get(c.slug)
    if(group==null) throw new Error('Seat is not assigned to a ring')
    return {...c,azimuth:geodesic(origin,c).azimuth,group}
  })
  const rings = grouping.map(([pt,en,level,radius,k],index)=>({pt,en,level,radius,k,d:path(k),index,count:bearings.filter(c=>c.group===index).length}))
  if (rings.some((ring,i)=>ring.count!==membership[i]!.length)) throw new Error('Unexpected ring count')
  const cities = bearings.map((c,index)=>{
    const {k}=rings[c.group]!
    const [x,y]=point(c.slug===originSlug?k-3:k,c.azimuth-Math.PI/2)
    return {...c,index,x:+x.toFixed(1),y:+y.toFixed(1)}
  })
  return {rings,cities}
}
