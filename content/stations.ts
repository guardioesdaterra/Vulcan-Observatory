// Regional online stations, verified one by one by the archive front (dj-vulcao-radios-regionais-1dcb7864.json).
// Link-only: no verified right to embed, so every entry opens the station's official player.
export interface Station { id: string; name: string; city: string; uf: string; frequencyMHz: number | null; officialUrl: string; sourceUrl: string; verification: string }
export const STATION_CHECKED_ON = '2026-12-12'
export const STATIONS: Station[] = [
  { id: 'onda-pocos', name: 'Onda Poços', city: 'Poços de Caldas', uf: 'MG', frequencyMHz: 96.7, officialUrl: 'https://players.virtualcast.com.br/audio/ondapocos/', sourceUrl: 'https://ondapocos.com.br/', verification: 'playback-progress' },
  { id: 'libertas', name: 'Rádio Libertas', city: 'Poços de Caldas', uf: 'MG', frequencyMHz: 99.5, officialUrl: 'https://www.libertas.pocosdecaldas.mg.gov.br/', sourceUrl: 'https://www.libertas.pocosdecaldas.mg.gov.br/', verification: 'player-progress' },
  { id: 'nativa-pocos', name: 'Nativa FM Poços', city: 'Região de Poços de Caldas', uf: 'MG', frequencyMHz: null, officialUrl: 'https://nativapocos.com.br/', sourceUrl: 'https://nativapocos.com.br/', verification: 'official-player-ui' },
  { id: 'jovem-pan-pocos', name: 'Jovem Pan Poços de Caldas', city: 'Poços de Caldas', uf: 'MG', frequencyMHz: 90.9, officialUrl: 'https://jovempan.com.br/afiliada/pocosdecaldas-fm/', sourceUrl: 'https://jovempan.com.br/afiliada/pocosdecaldas-fm/', verification: 'official-player-ui' },
  { id: 'nova-fm-andradas', name: 'Nova FM Andradas', city: 'Andradas', uf: 'MG', frequencyMHz: 106.3, officialUrl: 'https://novafmandradas.com.br/', sourceUrl: 'https://novafmandradas.com.br/quem-somos/', verification: 'playback-progress' },
  { id: 'caldas-105', name: 'Rádio Caldas 105 FM', city: 'Caldas', uf: 'MG', frequencyMHz: null, officialUrl: 'https://radiocaldas105fm.com.br/', sourceUrl: 'https://radiocaldas105fm.com.br/', verification: 'playback-progress' },
  { id: 'difusora-ouro-fino', name: 'Rádio Difusora Ouro Fino', city: 'Ouro Fino', uf: 'MG', frequencyMHz: 94.1, officialUrl: 'https://players.virtualcast.com.br/audio/difusoraourofino/', sourceUrl: 'https://www.difusoraourofino.com.br/', verification: 'playback-progress' },
  { id: 'jovem-pan-sao-joao', name: 'Jovem Pan São João da Boa Vista', city: 'São João da Boa Vista', uf: 'SP', frequencyMHz: 95.9, officialUrl: 'https://jovempan.com.br/afiliada/saojoaodaboavista-fm/', sourceUrl: 'https://jovempan.com.br/afiliada/saojoaodaboavista-fm/', verification: 'official-player-ui' },
  { id: '92fm-sao-joao', name: '92FM São João', city: 'São João da Boa Vista', uf: 'SP', frequencyMHz: 92.1, officialUrl: 'https://www.92fmsaojoao.com.br/', sourceUrl: 'https://www.92fmsaojoao.com.br/sobre-a-92fm/', verification: 'playback-progress' },
]
