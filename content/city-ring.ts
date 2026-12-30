// Distance and direction from a fixed reference point at the middle of the Poços de Caldas caldera to each of the thirteen cities.
// Coordinates are the OSM "place" node of each town (the built-up centre), collected from Overpass on 2026-12-29: the atlas
// dot and the 3D camera have to land on the town, not on the municipality centroid. The municipality pages keep their own seat
// coordinate (public/data/municipios/<slug>.json); the two differ by 0.05 km (Bandeira do Sul) to 2.2 km (Ibitiúra de Minas).
// Distances are computed here.
export const RING_CENTER = { lat: -21.867, lon: -46.572 }
export const RING_KM = 16.5 // caldera radius: 33 km diameter (see MAPC statement on the municipality pages)
export const RING_CITIES = [
  { slug: 'pocos-de-caldas', name: 'Poços de Caldas', uf: 'MG', lat: -21.7900318, lon: -46.5647928 },
  { slug: 'aguas-da-prata', name: 'Águas da Prata', uf: 'SP', lat: -21.9464285, lon: -46.7192121 },
  { slug: 'caldas', name: 'Caldas', uf: 'MG', lat: -21.923611, lon: -46.386111 },
  { slug: 'andradas', name: 'Andradas', uf: 'MG', lat: -22.0693412, lon: -46.5707584 },
  { slug: 'ibitiura-de-minas', name: 'Ibitiúra de Minas', uf: 'MG', lat: -22.060833, lon: -46.439722 },
  { slug: 'santa-rita-de-caldas', name: 'Santa Rita de Caldas', uf: 'MG', lat: -22.028889, lon: -46.336944 },
  { slug: 'sao-joao-da-boa-vista', name: 'São João da Boa Vista', uf: 'SP', lat: -21.969399, lon: -46.799116 },
  { slug: 'bandeira-do-sul', name: 'Bandeira do Sul', uf: 'MG', lat: -21.728056, lon: -46.385555 },
  { slug: 'divinolandia', name: 'Divinolândia', uf: 'SP', lat: -21.6604584, lon: -46.7371151 },
  { slug: 'santo-antonio-do-jardim', name: 'Santo Antônio do Jardim', uf: 'SP', lat: -22.1158536, lon: -46.6839541 },
  { slug: 'botelhos', name: 'Botelhos', uf: 'MG', lat: -21.6494125, lon: -46.3955093 },
  { slug: 'sao-sebastiao-da-grama', name: 'São Sebastião da Grama', uf: 'SP', lat: -21.7118854, lon: -46.8284162 },
  { slug: 'vargem-grande-do-sul', name: 'Vargem Grande do Sul', uf: 'SP', lat: -21.8310636, lon: -46.893303 },
]
const WIND = ['N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO']
const WIND_EN = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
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
