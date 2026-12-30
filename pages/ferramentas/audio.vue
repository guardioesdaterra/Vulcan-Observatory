<template>
  <section class="lanc">
    <p class="k">FERRAMENTAS · ÁUDIO</p>
    <h1>Editor de áudio</h1>
    <p class="lede">
      {{ L('Corta, junta, normaliza e aplica efeitos na forma de onda. Roda inteiro no seu navegador: o áudio não sai do computador.',
           'Cut, join, normalise and apply effects on the waveform. Runs entirely in your browser: the audio never leaves your computer.') }}
    </p>
    <a class="abrir" href="/ferramentas/audio/app/">{{ L('Abrir o editor', 'Open the editor') }} →</a>
    <p class="nota">
      {{ L('Nossa versão do Wavacity (GPL v2), com o tema do Vulcão. Na primeira visita a página recarrega uma vez para isolar o processo e liberar o áudio.',
           'Our build of Wavacity (GPL v2), themed for Vulcão. On the first visit the page reloads once to isolate the process and enable audio.') }}
    </p>
    <p class="nota">
      <a href="https://github.com/VulcanObservatory/wavacity" target="_blank" rel="noopener noreferrer">{{ L('código desta versão', 'source of this build') }}</a>
      ·
      <a href="https://github.com/ahilss/wavacity" target="_blank" rel="noopener noreferrer">{{ L('original', 'upstream') }}</a>
    </p>
  </section>
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Editor de áudio', 'Audio editor')
useHead({ meta: [{ name: 'description', content: 'Editar áudio com forma de onda no navegador' }] })
</script>

<style scoped>
.lanc { max-width: 760px; margin: 0 auto; padding: 88px 22px 120px; }
.k { font: 600 11px/1 ui-monospace, monospace; letter-spacing: .16em; color: #ff5b00; margin: 0 0 18px; }
h1 { font-size: clamp(34px, 6vw, 58px); line-height: 1.02; margin: 0 0 18px; letter-spacing: -.02em; }
.lede { font-size: 17px; line-height: 1.6; opacity: .82; margin: 0 0 34px; max-width: 60ch; }
.abrir { display: inline-block; padding: 15px 26px; border-radius: 999px; background: #ff5b00; color: #0a0a0a; font-weight: 700; text-decoration: none; }
.abrir:hover { filter: brightness(1.08); }
.nota { font-size: 13px; line-height: 1.6; opacity: .62; margin: 22px 0 0; }
.nota a { color: inherit; }
</style>
