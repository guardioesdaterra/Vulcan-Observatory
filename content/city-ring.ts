// Distance and direction from a fixed reference point at the middle of the Poços de Caldas caldera to each of the thirteen cities.
// Coordinates are the ones on each municipality page of this site (public/data/municipios/<slug>.json). Distances are computed here.
export const RING_CENTER = { lat: -21.867, lon: -46.572 }
export const RING_KM = 16.5 // caldera radius: 33 km diameter (see MAPC statement on the municipality pages)
export const RING_CITIES = [
  { slug: 'pocos-de-caldas', name: 'Poços de Caldas', uf: 'MG', lat: -21.7878, lon: -46.5619 },
  { slug: 'aguas-da-prata', name: 'Águas da Prata', uf: 'SP', lat: -21.9319, lon: -46.7178 },
  { slug: 'caldas', name: 'Caldas', uf: 'MG', lat: -21.9167, lon: -46.3833 },
  { slug: 'andradas', name: 'Andradas', uf: 'MG', lat: -22.0711, lon: -46.5703 },
  { slug: 'ibitiura-de-minas', name: 'Ibitiúra de Minas', uf: 'MG', lat: -22.0514, lon: -46.4586 },
  { slug: 'santa-rita-de-caldas', name: 'Santa Rita de Caldas', uf: 'MG', lat: -22.0289, lon: -46.3311 },
  { slug: 'sao-joao-da-boa-vista', name: 'São João da Boa Vista', uf: 'SP', lat: -21.9697, lon: -46.7939 },
  { slug: 'bandeira-do-sul', name: 'Bandeira do Sul', uf: 'MG', lat: -21.7278, lon: -46.3858 },
  { slug: 'divinolandia', name: 'Divinolândia', uf: 'SP', lat: -21.6614, lon: -46.7392 },
  { slug: 'santo-antonio-do-jardim', name: 'Santo Antônio do Jardim', uf: 'SP', lat: -22.1158, lon: -46.68 },
  { slug: 'botelhos', name: 'Botelhos', uf: 'MG', lat: -21.6424, lon: -46.3937 },
  { slug: 'sao-sebastiao-da-grama', name: 'São Sebastião da Grama', uf: 'SP', lat: -21.7108, lon: -46.8208 },
  { slug: 'vargem-grande-do-sul', name: 'Vargem Grande do Sul', uf: 'SP', lat: -21.8319, lon: -46.8939 },
]
const WIND = ['N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO']
const WIND_EN = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
export function ringRows() {
  const k = Math.cos((RING_CENTER.lat * Math.PI) / 180)
  return RING_CITIES.map((c) => {
    const dx = (c.lon - RING_CENTER.lon) * 111.32 * k
    const dy = (c.lat - RING_CENTER.lat) * 110.57
    const km = Math.hypot(dx, dy)
    const brg = (Math.atan2(dx, dy) * 180 + 360 * 180 / Math.PI * 0) / Math.PI
    const b = (brg + 360) % 360
    const i = Math.round(b / 22.5) % 16
    return { ...c, dx, dy, km, dir: WIND[i]!, dirEn: WIND_EN[i]! }
  }).sort((a, b) => a.km - b.km)
}
