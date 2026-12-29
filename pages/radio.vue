<template>
  <main>
    <PageHead num="" :kicker="L('Rádio do planalto', 'Plateau radio')" :title="L('Rádios online', 'Online radio')" :lede="L('As emissoras da caldeira e do entorno, verificadas uma a uma. Cada botão abre o player oficial da rádio numa nova aba — a gente não retransmite o sinal.', 'The stations of the caldera and the surrounding region, verified one by one. Each button opens the station’s official player in a new tab — we do not re-stream the signal.')" />
    <ul class="rd-list">
      <li v-for="s in STATIONS" :key="s.id" class="rd-card">
        <div class="rd-t">
          <h2 class="display rd-n">{{ s.name }}</h2>
          <p class="mono rd-m">{{ s.city }} · {{ s.uf }}<template v-if="s.frequencyMHz"> · {{ s.frequencyMHz.toFixed(1) }} MHz</template></p>
        </div>
        <a class="btn line rd-go" :href="s.officialUrl" target="_blank" rel="noopener">{{ L('Abrir o player oficial', 'Open the official player') }}</a>
      </li>
    </ul>
    <p class="mono rd-src">{{ L('Lista verificada em', 'List verified on') }} {{ checked }} · {{ L('link direto, sem retransmissão', 'direct link, no re-streaming') }}</p>

    <section class="rd-soon" aria-labelledby="rd-dj">
      <p class="mono rd-k">{{ L('Em breve…', 'Coming soon…') }}</p>
      <h2 id="rd-dj" class="display rd-dj">DJ Vulcão</h2>
      <p class="rd-p">{{ L('Uma mesa de DJ que roda no navegador, feita para as transmissões do Observatório: decks com onda, volume, equalizador e BPM, no celular ou controlando o PC. Está em testes — em breve, ao vivo por aqui.', 'A DJ booth that runs in the browser, built for the Observatory’s broadcasts: decks with waveform, volume, EQ and BPM, on the phone or driving the PC. It is in testing — live here soon.') }}</p>
      <figure class="rd-fig">
        <img :src="base + 'img/radio/dj-vulcao-bancada.png'" :alt="L('Bancada do DJ Vulcão em teste: dois decks com ondas, volume, equalizador e BPM.', 'DJ Vulcão booth in testing: two decks with waveforms, volume, EQ and BPM.')" width="844" height="390" loading="lazy" />
        <figcaption class="mono">{{ L('A bancada em teste (v8b), com os decks “Sinal da Caldeira” e “Noite no Vulcão”.', 'The booth in testing (v8b), with the “Sinal da Caldeira” and “Noite no Vulcão” decks.') }}</figcaption>
      </figure>
    </section>
  </main>
</template>

<script setup lang="ts">
import { STATIONS, STATION_CHECKED_ON } from '~/content/stations'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const base = useRuntimeConfig().app.baseURL
const checked = computed(() => { const [y, m, d] = STATION_CHECKED_ON.split('-'); return locale.value === 'en' ? `${m}/${d}/${y}` : `${d}/${m}/${y}` })
usePageTitle(() => L('Rádios online', 'Online radio'), () => L('Rádios online', 'Online radio'))
</script>

<style scoped>
.rd-list { list-style:none; margin:0; padding:0; display:grid; gap:1rem }
.rd-card { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:.9rem 1.2rem; padding:1.1rem 1.2rem; border:1px solid var(--hair); border-radius:22px; background:var(--surface) }
.rd-n { margin:0; font-size:1.6rem; font-weight:400 }
.rd-m { margin:.3rem 0 0; font-size:.78rem; letter-spacing:.08em; text-transform:uppercase; opacity:.85 }
.rd-go { flex:none }
.rd-src { margin:1.2rem 0 0; font-size:.75rem; letter-spacing:.06em; opacity:.75 }
.rd-soon { margin-top:3.5rem; padding-top:2rem; border-top:1px solid var(--hair) }
.rd-k { margin:0 0 .5rem; font-size:.78rem; letter-spacing:.14em; text-transform:uppercase; color:var(--acc-t, var(--acc)) }
.rd-dj { margin:0; font-size:clamp(2.4rem,7vw,4rem); font-weight:400 }
.rd-p { max-width:56ch; font-size:1.05rem; line-height:1.55 }
.rd-fig { margin:1.4rem 0 0 }
.rd-fig img { display:block; width:100%; max-width:46rem; height:auto; border-radius:18px; border:1px solid var(--hair) }
.rd-fig figcaption { margin-top:.6rem; font-size:.75rem; letter-spacing:.06em; opacity:.75 }
</style>
