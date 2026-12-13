// Geometry helpers for "Isso me afeta?". Everything runs in the visitor's browser.
export type LL = [number, number] // [lon, lat]
const R = 6371008.8
const rad = Math.PI / 180

export function proj(p: LL, lat0: number): [number, number] {
  return [p[0] * rad * R * Math.cos(lat0 * rad), p[1] * rad * R]
}

export function inRing(pt: LL, ring: LL[]): boolean {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]!, b = ring[j]!
    if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c
  }
  return c
}

function segDist(p: [number, number], a: [number, number], b: [number, number]): number {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const l2 = dx * dx + dy * dy
  let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))
}

type Poly = LL[][] // rings: outer first
export function polysOf(g: any): Poly[] { return g.type === 'Polygon' ? [g.coordinates] : g.coordinates }

export function bbox(g: any): [number, number, number, number] {
  let x0 = 181, y0 = 91, x1 = -181, y1 = -91
  for (const poly of polysOf(g)) for (const p of poly[0]!) { if (p[0]! < x0) x0 = p[0]!; if (p[0]! > x1) x1 = p[0]!; if (p[1]! < y0) y0 = p[1]!; if (p[1]! > y1) y1 = p[1]! }
  return [x0, y0, x1, y1]
}

/** Distance in meters from pt to the polygon (0 when inside). */
export function distToGeom(pt: LL, g: any): { inside: boolean; m: number } {
  const lat0 = pt[1]
  const P = proj(pt, lat0)
  let inside = false
  let best = Infinity
  for (const poly of polysOf(g)) {
    const outer = poly[0]!
    if (inRing(pt, outer) && !poly.slice(1).some((h) => inRing(pt, h))) inside = true
    for (const ring of poly) {
      let prev = proj(ring[0]!, lat0)
      for (let i = 1; i < ring.length; i++) {
        const cur = proj(ring[i]!, lat0)
        const d = segDist(P, prev, cur)
        if (d < best) best = d
        prev = cur
      }
    }
  }
  return { inside, m: inside ? 0 : best }
}

/** Quick lower bound on the distance to a bbox, in meters. */
export function distToBox(pt: LL, b: [number, number, number, number]): number {
  const lat0 = pt[1]
  const dx = Math.max(b[0] - pt[0], 0, pt[0] - b[2]) * rad * R * Math.cos(lat0 * rad)
  const dy = Math.max(b[1] - pt[1], 0, pt[1] - b[3]) * rad * R
  return Math.hypot(dx, dy)
}

export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
