<template>
  <section ref="workspace" class="sub-workspace" :class="['sub-layout-'+layout,{'sub-embedded':embedded}]" :lang="locale" :aria-label="l('Estúdio de legendas','Subtitle studio')" @keydown="hotkey" @dragover.prevent @drop.prevent="dropFiles">
    <header class="sub-identity">
      <div class="sub-brand-icon" aria-hidden="true"><SubtitleIcon name="doc" /></div>
      <div><p>{{ l('VULCÃO STUDIO / FERRAMENTAS','VOLCANO STUDIO / TOOLS') }}</p><h1 v-if="!embedded">{{ l('Estúdio de legendas','Subtitle studio') }}<span>.</span></h1><h2 v-else>{{ l('Estúdio de legendas','Subtitle studio') }}<span>.</span></h2></div>
      <div class="sub-identity-right"><span class="sub-local"><SubtitleIcon name="lock"/> {{ l('100% local','100% local') }}</span><button type="button" class="sub-header-btn" :aria-label="l('Tela cheia do editor','Editor fullscreen')" :title="l('Tela cheia do editor','Editor fullscreen')" @click="fullscreen(workspace)"><SubtitleIcon name="full"/></button><button v-if="embedded" type="button" class="sub-header-btn" :aria-label="l('Voltar ao reel','Return to reel')" @click="emit('close')"><SubtitleIcon name="close"/></button></div>
    </header>
    <div class="sub-file-bar"><span><SubtitleIcon name="doc"/> <strong>{{ filename }}</strong><em v-if="dirty" :title="l('Há alterações não salvas','Unsaved changes')"> ●</em></span><span v-if="embedded&&clip" class="sub-cut-note">{{ l('Tempo do vídeo original','Source video time') }} · {{ clip.title || l('Corte','Clip') }} {{ stamp(clip.start) }} → {{ stamp(clip.end) }}</span><span v-else>{{ formatLabel }} · {{ l('Seu arquivo fica no dispositivo','Your file stays on this device') }}</span></div>
    <nav class="sub-menu-bar" :aria-label="l('Menus de legendas','Subtitle menus')" @keydown.esc.stop="menu=''">
      <div v-for="group in menus" :key="group.id" class="sub-menu-group">
        <button type="button" :aria-expanded="menu===group.id" @click="menu=menu===group.id?'':group.id" @keydown.down.prevent="openMenu(group.id,$event)">{{ group.label }}</button>
        <div v-if="menu===group.id" class="sub-menu-pop" @focusout="menuFocusOut($event)">
          <button v-for="item in group.items" :key="item.id" type="button" :disabled="!can(item.id)" @click="command(item.id)"><span>{{ item.label }}</span><kbd v-if="item.key">{{ item.key }}</kbd></button>
        </div>
      </div>
    </nav>
    <div class="sub-toolbar" role="group" :aria-label="l('Ferramentas principais','Main tools')">
      <div class="sub-tool-icons">
        <button v-for="tool in tools" :key="tool.id" type="button" :aria-label="tool.label" :title="tool.label + (tool.key?' ('+tool.key+')':'')" :disabled="!can(tool.id)" @click="command(tool.id)"><SubtitleIcon :name="tool.icon || tool.id" /></button>
      </div>
      <label class="sub-format">{{ l('Formato','Format') }} <select v-model="format" :aria-label="l('Formato de saída','Output format')" @change="formatChanged"><option v-for="(label,key) in formats" :key="key" :value="key">{{ label }}</option></select></label>
      <button v-if="embedded" class="sub-primary sub-apply" type="button" :disabled="busy||!dirty" @click="applyToClip"><SubtitleIcon name="checkmark"/> {{ applyLabel || l('Aplicar aos reels','Apply to reels') }}</button>
    </div>
    <input ref="subtitleInput" type="file" accept=".srt,.vtt,.ass,.ssa,.sbv,.sub,.ttml,.dfxp,.xml,.json" hidden @change="readChosen">
    <input ref="mediaInput" type="file" accept="video/*,audio/*,.mkv,.mp4,.wav,.flac,.m4v,.mov,.ogg,.webm" hidden @change="readMediaChosen">
    <input ref="dictInput" type="file" accept=".txt,.dic" hidden @change="readDictionaryChosen">
    <div class="sub-main">
      <div class="sub-left">
        <div class="sub-section-heading"><b><span>01</span> {{ l('LEGENDAS','CUES') }}</b><div><button type="button" :title="l('Inserir legenda','Insert cue')" :aria-label="l('Inserir legenda','Insert cue')" @click="insert"><SubtitleIcon name="plus"/></button><button type="button" :title="l('Remover legenda','Delete cue')" :aria-label="l('Remover legenda','Delete cue')" :disabled="!selectedCue" @click="deleteSelected"><SubtitleIcon name="trash"/></button></div></div>
        <div ref="table" class="sub-table-scroll">
          <table class="sub-table" :aria-label="l('Tabela de legendas','Subtitle grid')">
            <thead><tr><th scope="col">#</th><th scope="col">{{ l('Início','Show') }}</th><th scope="col">{{ l('Fim','Hide') }}</th><th scope="col">{{ l('Duração','Duration') }}</th><th scope="col">{{ l('Texto','Text') }}</th><th v-if="translations.length" scope="col">{{ l('Original','Original') }}</th></tr></thead>
            <tbody>
              <tr v-for="(cue,index) in visibleCues" :key="cue.id" :data-cue="cue.id" :class="{selected:cue.id===selected,playing:activeIds.has(cue.id)}" @click="select(cue.id)" @dblclick="select(cue.id,true); textField?.focus()">
                <td><button type="button" :aria-pressed="cue.id===selected" :aria-label="l('Selecionar legenda','Select cue')+' '+(index+offset+1)" @keydown.down.prevent="walk(1,true)" @keydown.up.prevent="walk(-1,true)" @keydown.enter.stop.prevent="select(cue.id,true);textField?.focus()">{{ index+offset+1 }}</button></td><td>{{ stamp(cue.start) }}</td><td>{{ stamp(cue.end) }}</td><td :class="{'sub-warning-cell': issues.get(cue.id)?.length}" :title="issueLabels(cue.id)">{{ decimal(cue.end-cue.start,3) }}</td><td><span>{{ plainSubtitle(cue.text)||'…' }}</span></td><td v-if="translations.length"><span>{{ matchingOriginal(cue) }}</span></td>
              </tr>
            </tbody>
          </table>
          <div v-if="!cues.length" class="sub-empty-list"><SubtitleIcon name="doc"/><strong>{{ l('Nenhuma legenda ainda','No subtitles yet') }}</strong><p>{{ l('Abra um arquivo, arraste-o aqui ou crie uma linha.','Open a file, drop one here, or add a cue.') }}</p><button class="sub-secondary" type="button" @click="command('open')">{{ l('Abrir legendas','Open subtitles') }}</button></div>
        </div>
        <div v-if="cues.length>pageSize" class="sub-page-controls"><button type="button" :disabled="page===0" @click="changePage(-1)">‹ {{ l('Anterior','Previous') }}</button><span>{{ page+1 }}/{{ Math.ceil(cues.length/pageSize) }}</span><button type="button" :disabled="offset+pageSize>=cues.length" @click="changePage(1)">{{ l('Próxima','Next') }} ›</button></div>
        <div class="sub-editor-panel">
          <div class="sub-time-fields">
            <label>{{ l('Início','Show') }}<span><input :value="selectedCue?stamp(selectedCue.start):''" :aria-label="l('Início da legenda','Cue start')" :disabled="!selectedCue" inputmode="decimal" @keydown.enter="($event.target as HTMLInputElement).blur()" @change="commitTime($event,'start')"><button type="button" :disabled="!selectedCue" :aria-label="l('Aumentar início','Increase start')" @click="nudge('start',1)"><SubtitleIcon name="up"/></button><button type="button" :disabled="!selectedCue" :aria-label="l('Diminuir início','Decrease start')" @click="nudge('start',-1)"><SubtitleIcon name="down"/></button></span></label>
            <label>{{ l('Fim','Hide') }}<span><input :value="selectedCue?stamp(selectedCue.end):''" :aria-label="l('Fim da legenda','Cue end')" :disabled="!selectedCue" inputmode="decimal" @keydown.enter="($event.target as HTMLInputElement).blur()" @change="commitTime($event,'end')"></span></label>
            <label>{{ l('Duração','Duration') }}<span><input :value="selectedCue?decimal(selectedCue.end-selectedCue.start,3):''" :aria-label="l('Duração da legenda','Cue duration')" :disabled="!selectedCue" inputmode="decimal" @keydown.enter="($event.target as HTMLInputElement).blur()" @change="commitTime($event,'duration')"><button type="button" :disabled="!selectedCue" :aria-label="l('Aumentar duração','Increase duration')" @click="nudge('duration',1)"><SubtitleIcon name="up"/></button><button type="button" :disabled="!selectedCue" :aria-label="l('Diminuir duração','Decrease duration')" @click="nudge('duration',-1)"><SubtitleIcon name="down"/></button></span></label>
          </div>
          <div class="sub-text-fields"><div><label for="sub-cue-text">{{ l('Texto','Text') }}</label><span :class="{'sub-text-warning':stats.cps>maxCps}">{{ l('Caracteres/s','Chars/sec') }}: {{ decimal(stats.cps,1) }}</span></div>
            <textarea id="sub-cue-text" ref="textField" :value="selectedCue?.text||''" :disabled="!selectedCue" :placeholder="l('Texto da legenda…','Subtitle text…')" :spellcheck="nativeSpell" :lang="spellLang" @input="editText(($event.target as HTMLTextAreaElement).value)" @click="readLine" @keyup="readLine" @blur="flushText" />
            <div><span>{{ l('Linha','Line') }}: {{ stats.lengths[lineIndex]??stats.lengths[0]??0 }}</span><span>{{ l('Total','Total') }}: {{ stats.chars }}</span></div>
          </div>
          <div class="sub-text-tools"><button v-for="tool in textTools" :key="tool.id" type="button" :disabled="!selectedCue" :aria-label="tool.label" :title="tool.label" @mousedown.prevent @click="command(tool.id)"><SubtitleIcon :name="tool.id"/></button></div>
        </div>
      </div>
      <div class="sub-right">
        <div class="sub-section-heading"><b><span>02</span> {{ l('PRÉVIA','PREVIEW') }}</b><button v-if="!embedded" type="button" class="sub-media-open" @click="command('media')"><SubtitleIcon name="film"/> {{ media?l('Trocar mídia','Replace media'):l('Abrir mídia','Open media') }}</button></div>
        <div ref="stage" class="sub-stage">
          <video ref="video" :src="media?.url" playsinline preload="metadata" :aria-label="l('Vídeo local','Local video')" @loadedmetadata="loadedMeta" @timeupdate="mediaTick" @seeking="mediaTick" @play="playing=true" @pause="playing=false" @ended="playing=false" @error="videoFailed" />
          <div v-if="!media || videoError" class="sub-stage-empty"><SubtitleIcon name="film"/><b>{{videoError?l('Mídia não reproduzível','Media cannot play'):l('Prévia local','Local preview')}}</b><p>{{ videoError?l('Tente MP4 H.264/AAC, WebM ou WAV. Suas legendas continuam no editor.','Try H.264/AAC MP4, WebM, or WAV. Your subtitles remain in the editor.'):l('Abra um vídeo ou áudio. Também dá para editar só o arquivo de legendas.','Open video or audio. You can also edit a subtitle file on its own.') }}</p><button v-if="!embedded" type="button" class="sub-secondary" @click="command('media')">{{ l('Abrir mídia local','Open local media') }}</button></div>
          <div v-if="active.length" class="sub-overlay" aria-hidden="true"><span v-for="cue in active.slice(0,4)" :key="cue.id" :class="{italics:/^(<i>|\{\\i1\})/i.test(cue.text)}">{{ plainSubtitle(cue.text) }}</span></div>
        </div>
        <div class="sub-video-controls">
          <button type="button" :disabled="!media||videoError" :aria-label="playing?l('Pausar vídeo','Pause video'):l('Reproduzir vídeo','Play video')" :title="playing?l('Pausar vídeo','Pause video'):l('Reproduzir vídeo','Play video')" @click="togglePlay"><SubtitleIcon :name="playing?'pause':'play'"/></button>
          <button type="button" :aria-label="l('Parar e voltar ao início','Stop and return to zero')" :title="l('Parar e voltar ao início','Stop and return to zero')" @click="stop"><SubtitleIcon name="stop"/></button>
          <button type="button" :aria-label="l('Tela cheia da prévia','Preview fullscreen')" :title="l('Tela cheia da prévia','Preview fullscreen')" @click="fullscreen(stage)"><SubtitleIcon name="full"/></button>
          <input class="sub-seek" type="range" min="0" :max="duration" step=".001" :value="time" :aria-label="l('Posição do vídeo','Video position')" @input="seek(Number(($event.target as HTMLInputElement).value))">
          <button type="button" :aria-label="muted?l('Ativar som','Unmute'):l('Silenciar','Mute')" :title="muted?l('Ativar som','Unmute'):l('Silenciar','Mute')" @click="toggleMute"><SubtitleIcon :name="muted?'mute':'sound'"/></button>
          <input class="sub-volume" type="range" min="0" max="1" step=".025" :value="volume" :aria-label="l('Volume','Volume')" @input="setVolume(Number(($event.target as HTMLInputElement).value))">
        </div>
        <div class="sub-video-info"><strong data-testid="playhead-time">{{ stamp(time) }}</strong><span> / {{ stamp(duration) }}</span><small>{{ media?.file.name || l('Sem mídia vinculada','No media attached') }}</small></div>
      </div>
    </div>
    <SubtitleTimeline :cues="cues" :file="media?.file||null" :file-duration="media?.duration||0" :duration="duration" :time="time" :selected="selected" :locale="locale" :playing="playing" :speed="speed" :repeat="repeat" :auto-select="autoSelect" :muted-wave="mutedWave" :snap="snap" @seek="seek" @select="select" @drag="dragCue" @play="togglePlay" @repeat="toggleRepeat" @insert="insert" @ripple="ripple" @set-start="setStart" @set-end="setEnd" @speed="setSpeed" @auto-select="autoSelect=!autoSelect" @settings="command('wave')" />
    <footer class="sub-status"><span class="sub-status-dot" :class="{warn:isWarning}"/><span role="status" aria-live="polite">{{ status || l('Pronto para editar','Ready to edit') }}</span><span class="sub-footer-count">{{ selectedIndex+1 }}/{{ cues.length }} · {{ issueCount }} {{ l('avisos','warnings') }}</span></footer>
    <dialog ref="dialog" class="sub-dialog" @close="panel=''" @keydown.esc.stop>
      <div class="sub-dialog-title"><h3>{{ panelTitle }}</h3><button type="button" :aria-label="l('Fechar painel','Close panel')" @click="closePanel"><SubtitleIcon name="close"/></button></div>
      <template v-if="panel==='find'||panel==='replace'"><label>{{ l('Buscar texto','Find text') }}<input v-model="query" type="search" @keydown.enter.prevent="findNext"></label><label v-if="panel==='replace'">{{ l('Substituir por','Replace with') }}<input v-model="replacement" type="text"></label><label class="sub-check"><input v-model="sensitive" type="checkbox"> {{ l('Diferenciar maiúsculas','Match case') }}</label><div class="sub-dialog-actions"><button type="button" class="sub-secondary" @click="findNext">{{ l('Próximo','Next match') }}</button><button v-if="panel==='replace'" type="button" class="sub-secondary" @click="replaceText(false)">{{ l('Substituir nesta linha','Replace in cue') }}</button><button v-if="panel==='replace'" type="button" class="sub-primary" @click="replaceText(true)">{{ l('Substituir todas','Replace all') }}</button></div></template>
      <template v-else-if="panel==='spell'"><p>{{ l('Use a revisão do navegador no campo de texto ou abra um dicionário local de uma palavra por linha. Nenhum texto é enviado a um serviço pelo editor.','Use your browser’s text-field spellchecker or open a local one-word-per-line dictionary. The editor does not send your text to a service.') }}</p><label class="sub-check"><input v-model="nativeSpell" type="checkbox"> {{ l('Ativar revisão do navegador','Enable browser spellcheck') }}</label><label>{{ l('Idioma da revisão','Spellcheck language') }}<select v-model="spellLang"><option value="pt-BR">Português</option><option value="en">English</option><option value="es">Español</option></select></label><div class="sub-dialog-actions"><button type="button" class="sub-secondary" @click="dictInput?.click()">{{ l('Abrir dicionário','Open dictionary') }}</button><button type="button" class="sub-primary" :disabled="!dictionary.size" @click="nextSpelling">{{ l('Próxima palavra desconhecida','Next unknown word') }}</button></div></template>
      <template v-else-if="panel==='sync'"><label>{{ l('Deslocamento em segundos (+/−)','Shift in seconds (+/−)') }}<input v-model.number="delta" type="number" step=".001"></label><label class="sub-check"><input v-model="fromSelected" type="checkbox"> {{ l('A partir da linha selecionada','From selected cue') }}</label><button type="button" class="sub-primary" @click="shift">{{ l('Aplicar deslocamento','Apply shift') }}</button><hr><p>{{ l('Sincronizar por dois pontos: indique os tempos no arquivo e os tempos desejados (segundos).','Two-point sync: enter the source and target times (seconds).') }}</p><div class="sub-anchor-fields"><label>{{ l('Origem 1','Source 1') }}<input v-model.number="anchors[0]" type="number" step=".001"></label><label>{{ l('Destino 1','Target 1') }}<input v-model.number="anchors[1]" type="number" step=".001"></label><label>{{ l('Origem 2','Source 2') }}<input v-model.number="anchors[2]" type="number" step=".001"></label><label>{{ l('Destino 2','Target 2') }}<input v-model.number="anchors[3]" type="number" step=".001"></label></div><button type="button" class="sub-secondary" @click="syncAnchors">{{ l('Aplicar dois pontos','Apply two-point sync') }}</button></template>
      <template v-else-if="panel==='settings'||panel==='wave'"><label v-if="panel==='settings'">{{ l('Máximo de caracteres por segundo','Maximum characters per second') }}<input v-model.number="maxCps" type="number" min="1" max="120"></label><label v-if="panel==='settings'">{{ l('Máximo de caracteres por linha','Maximum characters per line') }}<input v-model.number="maxLine" type="number" min="5" max="200"></label><label v-if="panel==='settings'">{{ l('Codificação ao abrir','Import encoding') }}<select v-model="encoding"><option value="auto">UTF-8 / UTF-16 BOM</option><option>UTF-8</option><option>Windows-1252</option><option>UTF-16LE</option><option>UTF-16BE</option></select></label><label v-if="panel==='settings'">{{ l('Quadros por segundo (MicroDVD)','Frames per second (MicroDVD)') }}<input v-model.number="fps" type="number" min="1" max="240" step=".001"></label><label class="sub-check"><input v-model="snap" type="checkbox"> {{ l('Passos de 40 ms ao arrastar','40 ms snapping when dragging') }}</label><label class="sub-check"><input v-model="mutedWave" type="checkbox"> {{ l('Ocultar a forma de onda','Hide waveform') }}</label><label v-if="!embedded&&panel==='settings'" class="sub-check"><input v-model="restoreDraft" type="checkbox"> {{ l('Restaurar rascunho no dispositivo após recarregar (sem mídia)','Restore draft on this device after reload (no media)') }}</label><p v-if="panel==='settings'">{{ l('Rascunhos ficam no armazenamento deste navegador. Não habilite em um aparelho compartilhado.','Drafts stay in this browser’s storage. Do not enable this on a shared device.') }}</p></template>
      <template v-else-if="panel==='layout'"><label>{{ l('Organização das áreas','Workspace layout') }}<select v-model="layout"><option value="split">{{ l('Tabela e vídeo lado a lado','Grid and video side by side') }}</option><option value="stack">{{ l('Áreas empilhadas','Stacked panels') }}</option><option value="text">{{ l('Foco no texto','Text focus') }}</option></select></label></template>
      <template v-else-if="panel==='issues'"><p>{{ issueCount }} {{ l('legendas com avisos. Avisos não bloqueiam o salvamento.','cues with warnings. Warnings do not block saving.') }}</p><ul class="sub-results"><li v-for="c in flagged.slice(0,200)" :key="c.id"><button type="button" @click="select(c.id,true);closePanel()">{{ stamp(c.start) }} · {{ issueLabels(c.id) }} · {{ plainSubtitle(c.text).slice(0,60) }}</button></li></ul></template>
      <template v-else-if="panel==='translate'"><p>{{ l('Abra as legendas no idioma original para comparar com a edição atual. O alinhamento usa o melhor trecho sobreposto. Nenhum texto é enviado para tradução.','Open original-language subtitles next to the current edit. Alignment picks the strongest overlapping cue. No text is sent for translation.') }}</p><div class="sub-dialog-actions"><button type="button" class="sub-primary" @click="pickSubtitle('translation')">{{ l('Abrir original','Open original') }}</button><button v-if="translations.length" type="button" class="sub-secondary" @click="translations=[]; closePanel()">{{ l('Remover original','Remove original') }}</button></div></template>
      <template v-else-if="panel==='transcribe'"><p>{{ l('Gera legendas no aparelho usando o mesmo Whisper do Corta, com WebGPU ou CPU. Revise o texto antes de usar.','Generate captions on this device with the same Whisper engine as Corta, using WebGPU or CPU. Review before using.') }}</p><label>{{ l('Idioma falado','Spoken language') }}<select v-model="transcriptionLanguage"><option value="portuguese">Português</option><option value="english">English</option><option value="spanish">Español</option></select></label><p v-if="asrStatus" role="status">{{ asrStatus }}</p><progress v-if="asr" :value="asrProgress" max="1"/><button v-if="asr" type="button" class="sub-secondary" @click="asr.abort()">{{ l('Cancelar','Cancel') }}</button><button v-else type="button" class="sub-primary" :disabled="!media" @click="startTranscription">{{ l('Gerar legendas','Generate captions') }}</button></template>
      <template v-else-if="panel==='style'"><p>{{ l('O estilo escolhido vale para os reels deste projeto: a prévia do Corta e o vídeo salvo usam o mesmo desenho. “Do template do reel” mantém o tratamento histórico do reel.','The chosen style applies to this project\'s reels: the Corta preview and the saved video use the same drawing. “From the reel template” keeps the reel\'s historical treatment.') }}</p><label>{{ l('Estilo','Style') }}<select v-model="captionStyle" @change="nextTick(drawStylePreview)"><option v-for="o in styleOptions" :key="o.id" :value="o.id">{{ o.label }}</option></select></label><label>{{ l('Animação','Animation') }}<select v-model="captionAnimation" @change="nextTick(drawStylePreview)"><option value="auto">{{ l('Padrão do estilo','Style default') }}</option><option value="word">{{ l('Palavra por palavra','Word by word') }}</option><option value="off">{{ l('Desligada','Off') }}</option></select></label><canvas ref="stylePreview" class="sub-style-preview" width="270" height="480" :aria-label="l('Prévia do estilo','Style preview')"/><p class="sub-small">{{ l('Prévia do desenho da legenda; o enquadramento final é o do reel 9:16.','Preview of the caption drawing; the final framing is the 9:16 reel.') }}</p></template>
      <template v-else-if="panel==='confirm'"><p>{{ confirmation?.text }}</p><div class="sub-dialog-actions"><button type="button" class="sub-secondary" autofocus @click="closePanel">{{ l('Cancelar','Cancel') }}</button><button type="button" class="sub-primary" @click="runConfirmed">{{ l('Continuar','Continue') }}</button></div></template>
      <template v-else-if="panel==='help'"><p>{{ l('Selecione uma linha para editar sem mudar a reprodução. Dê dois cliques para ir até a linha. Arraste as bordas da legenda na onda para ajustar o tempo.','Select a row to edit without moving playback. Double-click to seek to a cue. Drag a cue edge on the waveform to change its timing.') }}</p><dl><dt>Ctrl/⌘ + ↑ / ↓</dt><dd>{{ l('Linha anterior/próxima','Previous/next cue') }}</dd><dt>Ctrl/⌘ + S</dt><dd>{{ l('Baixar legenda','Download subtitles') }}</dd><dt>Ctrl/⌘ + F / H</dt><dd>{{ l('Buscar / substituir','Find / replace') }}</dd><dt>Ctrl/⌘ + Z · Ctrl/⌘ + Shift + Z</dt><dd>{{ l('Desfazer / refazer','Undo / redo') }}</dd><dt>{{ l('Espaço · Insert · Delete','Space · Insert · Delete') }}</dt><dd>{{ l('Reproduzir · inserir · remover, fora do campo de texto','Play · insert · remove, outside text fields') }}</dd></dl><p>{{ l('Formatos de texto: SRT, VTT, ASS/SSA, SBV, TTML básico e MicroDVD. Estilos e posicionamento avançados não são renderizados como no aplicativo desktop.','Text formats: SRT, VTT, ASS/SSA, SBV, basic TTML, and MicroDVD. Advanced styling and placement are not rendered like the desktop app.') }}</p><a href="https://www.nikse.dk/subtitleedit" target="_blank" rel="noopener noreferrer">Subtitle Edit {{ l('(referência externa)','(external reference)') }} ↗</a></template>
      <p v-if="dialogMessage" role="status" class="sub-dialog-message">{{ dialogMessage }}</p>
    </dialog>
  </section>
</template>
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { activeCue, clamp, cueStatistics, formats, parseSubtitles, parseTime, plainSubtitle, readSubtitleBytes, serializeSubtitles, subtitleIssues, timestamp, timing, transformTimings, visualLines } from '../../utils/corta/subtitle-document.mjs'
import type { Cue, EditorMedia, TranscribeFile } from '../../utils/corta/subtitle-types'
import { captionPresets, knownCaptionPreset, paintCaption } from '../../tools-art/corta/src/caption-presets.mjs'
import type { AnimationMode } from '../../tools-art/corta/src/word-timing.mjs'
import SubtitleIcon from './SubtitleIcon.vue'
import SubtitleTimeline from './SubtitleTimeline.vue'
import './subtitle-studio.css'

const props=withDefaults(defineProps<{ locale?:string; embedded?:boolean; busy?:boolean; source?:EditorMedia|null; initial?:Omit<Cue,'id'>[]; clip?:{start:number;end:number;title:string}|null; apply?: (cues:Cue[],style?:{captionStyle:string;captionAnimation:string})=>boolean; applyLabel?:string; transcribe?:TranscribeFile }>(),{ locale:'pt',embedded:false,busy:false,source:null })
const emit=defineEmits<{close:[]}>()
const l=(pt:string,en:string)=>props.locale==='en'?en:pt
const stamp=(n:number)=>timestamp(n,props.locale==='en'?'.':',')
const decimal=(n:number,d:number)=>n.toFixed(d).replace('.',props.locale==='en'?'.':',')
const workspace=ref<HTMLElement|null>(null),stage=ref<HTMLElement|null>(null),table=ref<HTMLElement|null>(null),dialog=ref<HTMLDialogElement|null>(null)
const video=ref<HTMLVideoElement|null>(null),textField=ref<HTMLTextAreaElement|null>(null)
const subtitleInput=ref<HTMLInputElement|null>(null),mediaInput=ref<HTMLInputElement|null>(null),dictInput=ref<HTMLInputElement|null>(null)
const dictSize=8*1024**2, fileSize=4*1024**2, limit=10000, pageSize=130, maxMedia=4*3600
const blankName=()=>l('Sem título','Untitled')
const filename=ref(''),format=ref('srt'),sourceFormat=ref('srt'),metadata=shallowRef<Record<string,unknown>>({}),nextId=ref(1)
const formatLabel=computed(()=>formats[format.value]||formats.srt)
const cues=shallowRef<Cue[]>([]), selected=ref<number|null>(null), page=ref(0),lineIndex=ref(0)
const offset=computed(()=>page.value*pageSize),visibleCues=computed(()=>cues.value.slice(offset.value,offset.value+pageSize))
const selectedIndex=computed(()=>cues.value.findIndex(c=>c.id===selected.value)),selectedCue=computed(()=>cues.value[selectedIndex.value])
const maxCps=ref(20),maxLine=ref(42),encoding=ref('auto'),fps=ref(25),restoreDraft=ref(false),nativeSpell=ref(false),spellLang=ref(props.locale==='en'?'en':'pt-BR')
const layout=ref('split'),mutedWave=ref(false),snap=ref(true),repeat=ref(false),autoSelect=ref(false)
const captionStyle=ref('template'),captionAnimation=ref<AnimationMode>('auto'),stylePreview=ref<HTMLCanvasElement|null>(null)
const styleNames:Record<string,[string,string]>={template:['Do template do reel','From the reel template'],vulcao:['Vulcão clássico','Classic Volcano'],documentary:['Documentário','Documentary'],contrast:['Alto contraste','High contrast'],reels:['Dourado','Gold'],'linha-de-campo':['1 · Linha de campo','1 · Field line'],'serifa-editorial':['2 · Serifa editorial','2 · Editorial serif'],'cartao-gelo':['3 · Cartão de gelo','3 · Ice card'],'sinal-verde':['4 · Sinal verde','4 · Green signal'],arquivo:['5 · Arquivo','5 · Archive'],'faixa-urbana':['6 · Faixa urbana','6 · Urban strip'],'voz-baixa':['7 · Voz baixa','7 · Low voice'],'dois-planos':['8 · Dois planos','8 · Two planes'],'pulso-de-leitura':['9 · Pulso de leitura','9 · Reading pulse'],'cartela-violeta':['10 · Cartela violeta','10 · Violet card']}
const styleOptions=computed(()=>Object.keys(styleNames).filter(id=>id==='template'||knownCaptionPreset(id)).map(id=>({id,label:l(styleNames[id][0],styleNames[id][1])})))
function drawStylePreview(){
 const canvas=stylePreview.value;if(!canvas)return
 const ctx=canvas.getContext('2d');if(!ctx)return
 const w=canvas.width,h=canvas.height
 ctx.save();ctx.fillStyle='#101a15';ctx.fillRect(0,0,w,h);ctx.restore()
 const text=selectedCue.value?.text||active.value[0]?.text||''
 if(!text||captionStyle.value==='template')return
 ctx.save();ctx.scale(w/1080,h/1920)
 paintCaption(ctx,{text,time:Number.isFinite(selectedCue.value?.start)?selectedCue.value!.start+.02:0,animation:captionAnimation.value,width:1080,height:1920,preset:captionStyle.value})
 ctx.restore()
}
const time=ref(0),playing=ref(false),volume=ref(.85),muted=ref(false),speed=ref(1),videoError=ref(false)
const ownMedia=shallowRef<EditorMedia|null>(null),media=computed(()=>props.embedded?props.source:ownMedia.value)
const duration=computed(()=>media.value?.duration || Math.max(10,...cues.value.map(c=>c.end+1)))
const active=computed(()=>activeCue(cues.value,time.value)),activeIds=computed(()=>new Set(active.value.map(c=>c.id)))
// P44: este watch ficava acima da declaracao de `active`. O watch avalia os
// getters na hora, entao `active.value` estourava TDZ na inicializacao do app
// ("Cannot access 'Ke' before initialization") e a /ferramentas/legendas/ nao
// montava: a pagina aparecia, mas nenhum botao respondia. Movido para depois.
watch([captionStyle,captionAnimation,()=>selectedCue.value?.text,()=>active.value[0]?.text],()=>nextTick(drawStylePreview))
const issues=computed(()=>subtitleIssues(cues.value,maxCps.value,maxLine.value,props.locale)),flagged=computed(()=>cues.value.filter(c=>issues.value.get(c.id)?.length)),issueCount=computed(()=>flagged.value.length)
const stats=computed(()=>cueStatistics(selectedCue.value?.text||'',selectedCue.value?selectedCue.value.end-selectedCue.value.start:0,props.locale))
const translations=shallowRef<Omit<Cue,'id'>[]>([])
const dictionary=shallowRef(new Set<string>())
const status=ref(''),isWarning=ref(false),dialogMessage=ref(''),panel=ref(''),menu=ref('')
const query=ref(''),replacement=ref(''),sensitive=ref(false),delta=ref(0),fromSelected=ref(false),anchors=ref<number[]>([0,0,60,60])
const asr=shallowRef<AbortController|null>(null),asrStatus=ref(''),asrProgress=ref(0),transcriptionLanguage=ref(props.locale==='en'?'english':'portuguese')
const savedCues=shallowRef<Cue[]>(cues.value),savedFormat=ref('srt'),conflict=ref(false)
const dirty=computed(()=>cues.value!==savedCues.value||format.value!==savedFormat.value)
const confirmation=shallowRef<{text:string;run:()=>void}|null>(null)
let pickerMode='document', counter=0,lastBridge='',draftTimer:ReturnType<typeof setTimeout>|undefined,importToken=0
const draftKey='vulcao:subtitles:standalone:v1',draftFlag='vulcao:subtitles:restore:v1'
type History = {cues:Cue[]; selected:number|null; filename:string;format:string;source:string; metadata:Record<string,unknown>}
const past=shallowRef<History[]>([]),future=shallowRef<History[]>([])
let grouped:number|null=null
function history():History{return {cues:cues.value,selected:selected.value,filename:filename.value,format:format.value,source:sourceFormat.value,metadata:metadata.value}}
function flushText(){grouped=null}
function checkpoint(){past.value=[...past.value.slice(-79),history()];future.value=[]}
function restore(h:History){cues.value=h.cues;filename.value=h.filename;format.value=h.format;sourceFormat.value=h.source;metadata.value=h.metadata;select(h.selected??h.cues[0]?.id??null);if(!h.cues.length)page.value=0}
function undo(){const h=past.value.at(-1);if(!h)return;flushText();future.value=[...future.value,history()];past.value=past.value.slice(0,-1);restore(h);say(l('Alteração desfeita.','Change undone.'))}
function redo(){const h=future.value.at(-1);if(!h)return;flushText();past.value=[...past.value,history()];future.value=future.value.slice(0,-1);restore(h);say(l('Alteração refeita.','Change redone.'))}
function addIds(rows:Omit<Cue,'id'>[]){return rows.map(c=>({...c,id:nextId.value++}))}
function sorted(rows:Cue[]){return [...rows].sort((a,b)=>a.start-b.start||a.id-b.id)}
function setCues(rows:Cue[],id=selected.value){flushText();checkpoint();cues.value=sorted(rows);select(id??rows[0]?.id??null)}
function markSaved(){savedCues.value=cues.value;savedFormat.value=format.value}
function cueSignature(rows:Omit<Cue,'id'>[]){return JSON.stringify(rows.map(({start,end,text})=>[start,end,text]))}
function bridgeReset(rows:Omit<Cue,'id'>[]){
  cues.value=sorted(addIds(rows));metadata.value={};sourceFormat.value='srt';format.value='srt';filename.value=props.source?.file.name.replace(/\.[^.]+$/,'')||''
  past.value=[];future.value=[];select(cues.value[0]?.id??null);markSaved();conflict.value=false;lastBridge=cueSignature(rows)
}
watch(()=>[props.source?.url,props.initial] as const,([url,initial]:readonly [string|undefined,Omit<Cue,'id'>[]|undefined],[oldUrl]:readonly unknown[]=[])=>{
  if(!props.embedded)return
  const signature=cueSignature(initial||[])
  if(url!==oldUrl){bridgeReset(initial||[]);time.value=props.clip?.start||0;return}
  if(signature===lastBridge)return
  if(dirty.value){conflict.value=true;say(l('As legendas mudaram no Corta. Baixe seu rascunho antes de recarregar a versão dos reels.','Subtitles changed in Corta. Download your draft before reloading the reel version.'),true);return}
  bridgeReset(initial||[])
},{immediate:true})
function applyToClip(){
  if(!props.apply||props.busy||conflict.value){say(l('Abra a versão mais recente do Corta antes de aplicar.','Reload the latest Corta version before applying.'),true);return}
  const toApply=cues.value.map(c=>({...c,text:sourceFormat.value==='ass'||sourceFormat.value==='ssa'?plainSubtitle(c.text):c.text}))
  if(toApply.some(c=>!timing(c.start,c.end,props.source?.duration||duration.value))){say(l('Há legendas fora da duração do vídeo. Ajuste os tempos antes de aplicar.','Some cues extend past the video. Fix their times before applying.'),true);return}
  const current=lastBridge;lastBridge=cueSignature(toApply)
  if(props.apply(toApply,{captionStyle:captionStyle.value,captionAnimation:captionAnimation.value})){markSaved();say(l('Legendas aplicadas aos reels. Os tempos permanecem no vídeo de origem.','Subtitles applied to reels. Times stay relative to the source video.'))}
  else {lastBridge=current;say(l('O Corta está ocupado. Tente novamente.','Corta is busy. Try again.'),true)}
}
function say(text:string,warn=false){status.value=text;isWarning.value=warn;if(panel.value)dialogMessage.value=text}
function select(id:number|null,go=false){
  if(selected.value!==id){flushText();lineIndex.value=0}
  selected.value=id
  const idx=selectedIndex.value
  if(idx<0){if(!cues.value.length)page.value=0;return}
  page.value=Math.floor(idx/pageSize)
  if(go)seek(cues.value[idx]!.start)
  nextTick(()=>table.value?.querySelector(`[data-cue="${id}"]`)?.scrollIntoView({block:'nearest',inline:'nearest'}))
}
function walk(n:number,focus=false){const c=cues.value[clamp(selectedIndex.value+n,0,cues.value.length-1)];if(c){select(c.id);if(focus)nextTick(()=>table.value?.querySelector<HTMLButtonElement>(`[data-cue="${c.id}"] button`)?.focus({preventScroll:true}))}}
function changePage(delta:number){const next=clamp(page.value+delta,0,Math.ceil(cues.value.length/pageSize)-1);const c=cues.value[next*pageSize];if(c)select(c.id)}
function readLine(){const el=textField.value;if(el)lineIndex.value=el.value.slice(0,el.selectionStart).split('\n').length-1}
function editText(text:string){
  const cue=selectedCue.value;if(!cue||text===cue.text)return
  if(text.length>20000){if(textField.value)textField.value.value=cue.text;say(l('Limite de 20 mil caracteres por legenda.','Each cue can contain up to 20,000 characters.'),true);return}
  if(grouped!==cue.id){checkpoint();grouped=cue.id}
  cues.value=cues.value.map(c=>c.id===cue.id?{...c,text}:c);readLine()
}
function styleText(kind:string){
  const cue=selectedCue.value;if(!cue)return
  let next=cue.text
  if(kind==='reflow')next=visualLines(next,maxLine.value,props.locale)
  if(kind==='join')next=next.replace(/\s*\n\s*/g,' ')
  if(kind==='italic'){
    const el=textField.value,s=el?.selectionStart??0,e=el?.selectionEnd??0
    const ass=sourceFormat.value==='ass'||sourceFormat.value==='ssa'
    const op=ass?'{\\i1}':'<i>',cl=ass?'{\\i0}':'</i>'
    const a=s===e?0:s,b=s===e?next.length:e,part=next.slice(a,b)
    next=next.slice(0,a)+(part.startsWith(op)&&part.endsWith(cl)?part.slice(op.length,-cl.length):op+part+cl)+next.slice(b)
  }
  if(next!==cue.text)setCues(cues.value.map(c=>c.id===cue.id?{...c,text:next}:c))
  nextTick(()=>textField.value?.focus({preventScroll:true}))
}
function invalidTime(){say(l('Tempo inválido: o fim deve vir após o início e ficar dentro do vídeo, se houver.','Invalid timing: end must follow start and stay within the media when attached.'),true)}
function updateTiming(id:number,start:number,end:number){
  const bounds=timing(start,end,media.value?.duration||Infinity)
  if(!bounds){invalidTime();return false}
  const c=cues.value.find(x=>x.id===id);if(!c||c.start===bounds.start&&c.end===bounds.end)return true
  setCues(cues.value.map(x=>x.id===id?{...x,...bounds}:x),id);return true
}
function dragCue(id:number,start:number,end:number){updateTiming(id,start,end)}
function commitTime(e:Event,field:'start'|'end'|'duration'){
  const el=e.target as HTMLInputElement, c=selectedCue.value;if(!c)return
  const n=parseTime(el.value)
  const ok=field==='start'?updateTiming(c.id,n,n+(c.end-c.start)):field==='end'?updateTiming(c.id,c.start,n):updateTiming(c.id,c.start,c.start+n)
  if(!ok)el.value=field==='start'?stamp(c.start):field==='end'?stamp(c.end):decimal(c.end-c.start,3)
}
function nudge(field:'start'|'duration',direction:number){const c=selectedCue.value;if(!c)return;const d=direction*.1;updateTiming(c.id,field==='start'?c.start+d:c.start,c.end+d)}
function insert(){
  if(cues.value.length>=limit){say(l('Limite de 10 mil legendas por arquivo.','A document can contain up to 10,000 cues.'),true);return}
  const start=media.value?.duration?Math.max(0,Math.min(media.value.duration-.25,time.value)):time.value
  const end=Math.min(media.value?.duration||Infinity,start+2),bounds=timing(start,end,media.value?.duration||Infinity)
  if(!bounds)return invalidTime()
  const id=nextId.value++;setCues([...cues.value,{id,...bounds,text:''}],id);nextTick(()=>textField.value?.focus({preventScroll:true}))
}
function deleteSelected(){if(!selectedCue.value)return;const rows=cues.value.filter(c=>c.id!==selected.value);setCues(rows,rows[Math.min(selectedIndex.value,rows.length-1)]?.id??null)}
function split(){
  const c=selectedCue.value;if(!c)return
  if(!(time.value>c.start&&time.value<c.end)){say(l('Posicione o cursor dentro da legenda.','Position the playhead inside the cue.'),true);return}
  const cursor=textField.value?.selectionStart||0, cut=cursor>0&&cursor<c.text.length?cursor:Math.floor(c.text.length/2), before=timing(c.start,time.value),after=timing(time.value,c.end)
  if(!before||!after)return invalidTime()
  const id=nextId.value++
  setCues([...cues.value.map(x=>x.id===c.id?{...x,...before,text:c.text.slice(0,cut).trim()}:x),{...c,id,...after,text:c.text.slice(cut).trim()}],id)
}
function mergeNext(){const c=selectedCue.value,n=cues.value[selectedIndex.value+1];if(!c||!n)return;setCues(cues.value.filter(x=>x.id!==n.id).map(x=>x.id===c.id?{...x,end:Math.max(x.end,n.end),text:[x.text,n.text].filter(Boolean).join('\n')}:x),c.id)}
function setStart(){const c=selectedCue.value;if(c)updateTiming(c.id,time.value,c.end)}
function setEnd(){const c=selectedCue.value;if(c)updateTiming(c.id,c.start,time.value)}
function ripple(){const c=selectedCue.value;if(!c)return;const d=time.value-c.start;replaceTiming((x)=>x.start>=c.start?[x.start+d,x.end+d]:[x.start,x.end])}
function replaceTiming(fn:(cue:Cue)=>[number,number]){
 const rows=transformTimings(cues.value,fn,media.value?.duration||Infinity)
 if(!rows){invalidTime();return false}
 if(rows.every((c,i)=>c.start===cues.value[i]?.start&&c.end===cues.value[i]?.end))return true
 setCues(rows);say(l('Sincronização aplicada.','Synchronization applied.'));return true
}
function shift(){const start=fromSelected.value?(selectedCue.value?.start??0):0;replaceTiming(c=>c.start>=start?[c.start+Number(delta.value),c.end+Number(delta.value)]:[c.start,c.end])}
function syncAnchors(){const [a,b,c,d]=anchors.value.map(Number) as [number,number,number,number],s=(d-b)/(c-a);if(!(s>0&&Number.isFinite(s)))return invalidTime();replaceTiming(x=>[(x.start-a)*s+b,(x.end-a)*s+b])}
function issueLabels(id:number){const names:Record<string,string>={empty:l('texto vazio','empty text'),short:l('muito curta','too short'),long:l('muito longa','too long'),line:l('linha longa','long line'),lines:l('mais de duas linhas','more than two lines'),cps:l('leitura rápida','high CPS'),overlap:l('sobreposição','overlap')};return (issues.value.get(id)||[]).map(k=>names[k]).join(', ')}
function matchingOriginal(c:Cue){let best=0, text='';for(const x of translations.value){if(x.start>=c.end)break;const overlap=Math.min(c.end,x.end)-Math.max(c.start,x.start);if(overlap>best){best=overlap;text=x.text}}return plainSubtitle(text)}
function setVolume(n:number){volume.value=n;if(video.value)video.value.volume=n}
function toggleMute(){muted.value=!muted.value;if(video.value)video.value.muted=muted.value}
function setSpeed(n:number){speed.value=n;if(video.value)video.value.playbackRate=n}
function seek(n:number){time.value=clamp(n,0,duration.value);if(video.value&&media.value&&!videoError.value&&Math.abs(video.value.currentTime-time.value)>.001)try{video.value.currentTime=time.value}catch{/* waiting for metadata */}}
function mediaTick(){const el=video.value;if(!el)return;time.value=clamp(el.currentTime,0,duration.value);if(repeat.value&&playing.value&&selectedCue.value&&time.value>=selectedCue.value.end){seek(selectedCue.value.start);return}
 if(autoSelect.value&&active.value[0]&&document.activeElement!==textField.value)select(active.value[0].id)
}
function toggleRepeat(){repeat.value=!repeat.value;if(repeat.value&&selectedCue.value){seek(selectedCue.value.start);if(video.value?.paused)togglePlay()}}
async function togglePlay(){const el=video.value;if(!el||!media.value||videoError.value)return;if(el.paused){try{await el.play()}catch{say(l('O navegador não pôde iniciar a reprodução.','The browser could not start playback.'),true)}}else el.pause()}
function stop(){video.value?.pause();seek(0)}
function loadedMeta(){
 const el=video.value;if(!el||!media.value)return
 videoError.value=false
 if(!props.embedded&&ownMedia.value){if(!Number.isFinite(el.duration)||el.duration<=0||el.duration>maxMedia){videoFailed();return};ownMedia.value={...ownMedia.value,duration:el.duration}}
 setVolume(volume.value);setSpeed(speed.value);el.muted=muted.value;seek(time.value)
}
function videoFailed(){if(media.value){videoError.value=true;playing.value=false}}
watch(()=>media.value?.url,()=>{playing.value=false;videoError.value=false;asr.value?.abort();repeat.value=false})
async function fullscreen(el:HTMLElement|null){
 if(!el)return
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(el.requestFullscreen)await el.requestFullscreen();else say(l('Tela cheia indisponível neste navegador.','Fullscreen unavailable in this browser.'),true)}catch{say(l('Não consegui abrir a tela cheia.','Could not enter fullscreen.'),true)}
}
function replaceOwnMedia(file:File){
  if(props.embedded)return
  const current=ownMedia.value?.url;stop();ownMedia.value={file,url:URL.createObjectURL(file),duration:0};if(current)URL.revokeObjectURL(current)
}
function readMediaChosen(e:Event){const el=e.target as HTMLInputElement,file=el.files?.[0];el.value='';if(file)replaceOwnMedia(file)}
function downloadText(body:string,name:string,type='text/plain'){
 const url=URL.createObjectURL(new Blob([body],{type:`${type};charset=utf-8`}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
const safeName=()=>((filename.value||blankName()).replace(/\.(srt|vtt|ass|ssa|sbv|ttml|dfxp|sub|xml|json)$/i,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').slice(0,130)||'subtitles')
function download(){
 if(!cues.value.length)return
 try{
  const body=serializeSubtitles(cues.value,format.value,{metadata:metadata.value,source:sourceFormat.value,fps:Number(fps.value)})
  downloadText(body,`${safeName()}.${format.value}`,format.value==='vtt'?'text/vtt':format.value==='ttml'?'application/ttml+xml':'text/plain')
  if(!props.embedded)markSaved()
  say(l('Arquivo de legendas baixado em UTF-8.','Subtitle file downloaded as UTF-8.'))
 }catch{say(l('Não consegui exportar. Verifique o FPS e o formato.','Could not export. Check FPS and format.'),true)}
}
function projectData(){return {version:1,filename:filename.value,format:format.value,sourceFormat:sourceFormat.value,metadata:metadata.value,captionStyle:captionStyle.value,captionAnimation:captionAnimation.value,cues:cues.value.map(({id,...c})=>c),selectedIndex:selectedIndex.value,time:time.value}}
function projectDownload(){downloadText(JSON.stringify(projectData(),null,2),`${safeName()}.legendas.json`,'application/json'); if(!props.embedded)markSaved();say(l('Projeto baixado sem a mídia.','Project downloaded without media.'))}
function decodeProject(text:string){
 const o=JSON.parse(text)
 if(o?.version!==1||!Array.isArray(o.cues)||o.cues.length>limit||!formats[o.format]||!formats[o.sourceFormat])throw Error('format')
 const rows:Omit<Cue,'id'>[]=o.cues.map((x:Omit<Cue,'id'>)=>{
   const bounds=timing(x.start,x.end);if(!bounds||typeof x.text!=='string'||x.text.length>20000)throw Error('format')
   return {...bounds,text:x.text,...(typeof x.marker==='string'?{marker:x.marker}:{}),...(typeof x.settings==='string'?{settings:x.settings}:{}),...(Array.isArray(x.ass)&&x.ass.every(s=>typeof s==='string')?{ass:x.ass}:{})}
 })
 return {rows,format:String(o.format),source:String(o.sourceFormat),metadata:(o.metadata&&typeof o.metadata==='object'&&!Array.isArray(o.metadata)?o.metadata:{}) as Record<string,unknown>,name:typeof o.filename==='string'?o.filename.slice(0,240):'',index:Number.isInteger(o.selectedIndex)?o.selectedIndex:0,time:Number.isFinite(o.time)?o.time:0,style:typeof o.captionStyle==='string'&&(o.captionStyle==='template'||knownCaptionPreset(o.captionStyle))?o.captionStyle:'template',animation:o.captionAnimation==='word'||o.captionAnimation==='off'?o.captionAnimation:'auto'}
}
function loadDocument(doc:{rows:Omit<Cue,'id'>[];format:string;source:string;metadata:Record<string,unknown>;name:string;index?:number;time?:number;style?:string;animation?:string},clean=false){
 checkpoint();flushText();cues.value=sorted(addIds(doc.rows));format.value=doc.format;sourceFormat.value=doc.source;metadata.value=doc.metadata;filename.value=doc.name
 captionStyle.value=doc.style||'template';captionAnimation.value=doc.animation==='word'||doc.animation==='off'?doc.animation:'auto';nextTick(drawStylePreview)
 const index=doc.index??0;select(cues.value[index]?.id??cues.value[0]?.id??null);if(doc.time!=null)seek(doc.time);if(clean)markSaved()
}
function pickSubtitle(mode:string){pickerMode=mode;subtitleInput.value?.click()}
async function readChosen(e:Event){const el=e.target as HTMLInputElement,file=el.files?.[0];el.value='';if(file)await importFile(file,pickerMode)}
async function readDictionaryChosen(e:Event){
 const el=e.target as HTMLInputElement,file=el.files?.[0];el.value='';if(!file)return
 try{if(file.size>dictSize)throw Error();const raw=readSubtitleBytes(new Uint8Array(await file.arrayBuffer()),encoding.value);dictionary.value=new Set(raw.split(/\r?\n/).map(s=>s.trim().split('/')[0]?.toLocaleLowerCase(spellLang.value)||'').filter(s=>s&&!/^\d+$/.test(s)));say(`${dictionary.value.size} ${l('palavras no dicionário local.','words in the local dictionary.')}`)}catch{say(l('Não consegui ler o dicionário (até 8 MB).','Could not read the dictionary (up to 8 MB).'),true)}
}
async function importFile(file:File,mode='document'){
 const token=++importToken
 try{
  if(file.size>fileSize)throw Error('size')
  const raw=readSubtitleBytes(new Uint8Array(await file.arrayBuffer()),encoding.value)
  if(token!==importToken)return
  if(/\.json$/i.test(file.name)){
   if(mode==='translation')throw Error('format')
   const doc=decodeProject(raw);protect(l('Substituir as legendas atuais pelo projeto?','Replace current cues with this project?'),()=>loadDocument(doc,!props.embedded));return
  }
  const parsed=parseSubtitles(raw,file.name,{fps:Number(fps.value)})
  if(mode==='translation'){translations.value=[...parsed.cues].sort((a,b)=>a.start-b.start);closePanel();say(`${parsed.cues.length} ${l('linhas do original carregadas.','original cues loaded.')}`);return}
  protect(l('Substituir as legendas atuais pelo arquivo?','Replace current cues with this file?'),()=>{
   loadDocument({rows:parsed.cues,format:parsed.format,source:parsed.format,metadata:parsed.metadata,name:file.name},!props.embedded)
   if(typeof parsed.metadata.fps==='number')fps.value=parsed.metadata.fps
   const warn=[parsed.invalid?`${parsed.invalid} ${l('linhas inválidas ignoradas','invalid cues skipped')}`:'',parsed.warnings.length?l('prévia/estilos limitados neste formato','limited preview or style support for this format'):''].filter(Boolean)
   say(`${parsed.cues.length} ${l('legendas abertas','cues opened')}${warn.length?` · ${warn.join(' · ')}`:'.'}`,!!warn.length)
  })
 }catch(error){
  const code=(error as Error).message
  say(code==='size'?l('Abra um arquivo de legendas de até 4 MB.','Open a subtitle file up to 4 MB.'):code==='empty'?l('Nenhuma legenda válida encontrada.','No valid subtitle cues found.'):l('Não consegui abrir este arquivo. Confira o formato ou selecione a codificação nas configurações.','Could not open this file. Check the format or choose its encoding in Settings.'),true)
 }
}
function dropFiles(e:DragEvent){const files=Array.from(e.dataTransfer?.files||[]);const sub=files.find(x=>/\.(srt|vtt|ass|ssa|sbv|ttml|dfxp|xml|sub|json)$/i.test(x.name));const local=files.find(x=>x!==sub);if(local&&!props.embedded)replaceOwnMedia(local);if(sub)void importFile(sub)}
function formatChanged(){if(format.value!==sourceFormat.value)say(l('Ao converter, estilos e posicionamentos específicos do arquivo podem ser descartados.','Converting can discard format-specific styles and positioning.'),true)}
function findRegex(){if(!query.value)return null;return new RegExp(query.value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),sensitive.value?'gu':'giu')}
function findNext(){const re=findRegex();if(!re||!cues.value.length)return;const base=selectedIndex.value;for(let i=1;i<=cues.value.length;i++){const c=cues.value[(base+i)%cues.value.length];if(c&&c.text.search(re)>=0){select(c.id,true);say(`${l('Encontrada em','Match at')} ${stamp(c.start)}.`);return}}say(l('Nenhum resultado.','No matches.'),true)}
function replaceText(all:boolean){
 const re=findRegex();if(!re)return
 let n=0
 const rows=cues.value.map(c=>{if(!all&&c.id!==selected.value)return c;const text=c.text.replace(re,()=>{n++;return replacement.value});return text===c.text?c:{...c,text}})
 if(rows.some(c=>c.text.length>20000)){say(l('A substituição ultrapassa o limite de tamanho.','Replacement exceeds the cue size limit.'),true);return}
 if(n)setCues(rows);say(`${n} ${l('ocorrências substituídas.','matches replaced.')}`,!n)
}
function nextSpelling(){
 const base=selectedIndex.value
 for(let i=1;i<=cues.value.length;i++){
  const c=cues.value[(base+i)%cues.value.length];if(!c)continue
  const words=plainSubtitle(c.text).match(/\p{L}+(?:['’]\p{L}+)*/gu)||[]
  const first=words.find(word=>!dictionary.value.has(word.toLocaleLowerCase(spellLang.value)))
  if(first){select(c.id,true);say(`${l('Fora do dicionário','Not in dictionary')}: ${first}`);return}
 }
 say(l('Todas as palavras aparecem no dicionário.','All words are in the dictionary.'))
}
async function startTranscription(){
 if(!props.transcribe||!media.value||asr.value)return
 const file=media.value.file,run=async()=>{
  const ctrl=new AbortController();asr.value=ctrl;asrStatus.value=l('Preparando modelo local…','Preparing local model…');asrProgress.value=0
  try{
   const rows=await props.transcribe!(file,{signal:ctrl.signal,language:transcriptionLanguage.value,onProgress:(n)=>{asrProgress.value=n},onBackend:(s)=>{asrStatus.value=s.mode==='webgpu'?l('Processamento local · WebGPU','Local processing · WebGPU'):l('Processamento local · CPU','Local processing · CPU')}})
   if(ctrl.signal.aborted||file!==media.value?.file)return
   if(rows.length){loadDocument({rows,format:'srt',source:'srt',metadata:{},name:file.name.replace(/\.[^.]+$/,'')});asrStatus.value=`${rows.length} ${l('legendas geradas. Revise antes de usar.','cues generated. Review before using.')}`}
   else asrStatus.value=l('O modelo não detectou fala.','No speech detected by the model.')
  }catch{asrStatus.value=ctrl.signal.aborted?l('Transcrição cancelada.','Transcription canceled.'):l('Transcrição indisponível neste navegador ou arquivo.','Transcription unavailable in this browser or for this file.')}
  finally{asr.value=null}
 }
 protect(l('Gerar legendas no lugar do texto atual?','Generate captions in place of the current text?'),()=>{showPanel('transcribe');void run()})
}
function showPanel(id:string){
 if(id==='style')nextTick(drawStylePreview)
 panel.value=id;dialogMessage.value=''
 nextTick(()=>{if(dialog.value&&!dialog.value.open)dialog.value.showModal()})
}
function closePanel(){dialog.value?.close();panel.value=''}
function protect(text:string,run:()=>void){if(dirty.value&&cues.value.length){confirmation.value={text,run};showPanel('confirm')}else run()}
function runConfirmed(){const f=confirmation.value?.run;closePanel();confirmation.value=null;void nextTick(()=>f?.())}
function openMenu(id:string,e:KeyboardEvent){const root=(e.currentTarget as HTMLElement).parentElement;menu.value=id;nextTick(()=>root?.querySelector<HTMLButtonElement>('.sub-menu-pop button:not([disabled])')?.focus())}
function menuFocusOut(e:FocusEvent){const related=e.relatedTarget as Node|null;if(related&&!(e.currentTarget as HTMLElement).parentElement?.contains(related))menu.value=''}
const t=(id:string,pt:string,en:string,key?:string,icon?:string)=>({id,label:l(pt,en),key,icon})
const textTools=computed(()=>[t('reflow','Equilibrar linhas','Balance lines'),t('join','Juntar linhas do texto','Join text lines'),t('italic','Itálico','Italic')])
const tools=computed(()=>[t('new','Novo arquivo','New document'),t('open','Abrir arquivo','Open file'),t('save','Baixar legendas','Download subtitles','Ctrl+S'),t('find','Buscar','Find','Ctrl+F'),t('replace','Substituir','Replace','Ctrl+H'),t('spell','Ortografia','Spell check',undefined,'check'),t('settings','Configurações','Settings',undefined,'gear'),t('layout','Layout','Layout'),t('help','Ajuda','Help')])
const menus=computed(()=>[
 {id:'file',label:l('Arquivo','File'),items:[...tools.value.slice(0,3),t('project','Baixar projeto de legendas','Download subtitle project'),...(props.embedded?[t('reload','Recarregar legendas do Corta','Reload Corta subtitles')]:[])]},
 {id:'edit',label:l('Editar','Edit'),items:[t('undo','Desfazer','Undo','Ctrl+Z'),t('redo','Refazer','Redo','Ctrl+Shift+Z'),...tools.value.slice(3,5),t('insert','Inserir no cursor','Insert at playhead','Insert'),t('delete','Remover selecionada','Delete selected','Delete'),t('split','Dividir no cursor','Split at playhead'),t('merge','Unir com a próxima','Merge with next')]},
 {id:'tools',label:l('Ferramentas','Tools'),items:[t('issues','Revisar avisos','Review warnings'),...textTools.value,...(props.transcribe?[t('transcribe','Transcrever mídia local','Transcribe local media')]:[])]},
 {id:'spell',label:l('Ortografia','Spell check'),items:[t('spell','Verificar ortografia','Check spelling')]},
 {id:'video',label:l('Vídeo','Video'),items:[...(!props.embedded?[t('media','Abrir áudio ou vídeo','Open audio or video'),t('close-media','Fechar mídia','Close media')]:[]),t('play','Reproduzir / pausar','Play / pause','Space'),t('stop','Parar','Stop'),t('video-full','Tela cheia da prévia','Preview fullscreen')]},
 {id:'sync',label:l('Sincronização','Synchronization'),items:[t('sync','Deslocamento e dois pontos','Shift and two-point sync'),t('start','Definir início no cursor','Set start to playhead'),t('end','Definir fim no cursor','Set end to playhead'),t('ripple','Mover início e seguintes','Set start and shift following')]},
 {id:'translate',label:l('Traduzir','Translate'),items:[t('translate','Comparar com original local','Compare with local original')]},
 {id:'options',label:l('Opções','Options'),items:[t('style','Estilo da legenda','Caption style'),...tools.value.slice(6,8),t('wave','Opções de onda','Waveform options'),t('full','Tela cheia do editor','Editor fullscreen')]},
 {id:'help',label:l('Ajuda','Help'),items:[tools.value[8]!]}
])
const panelTitle=computed(()=>({find:l('Buscar','Find'),replace:l('Substituir','Replace'),spell:l('Ortografia','Spell check'),sync:l('Sincronização','Synchronization'),settings:l('Configurações','Settings'),wave:l('Opções de onda','Waveform options'),layout:l('Layout','Layout'),issues:l('Avisos de leitura','Reading warnings'),translate:l('Tradução e original','Translation and original'),style:l('Estilo da legenda','Caption style'),transcribe:l('Transcrição local','Local transcription'),confirm:l('Confirmar troca','Confirm replacement'),help:l('Ajuda e atalhos','Help and shortcuts')})[panel.value])
function can(id:string){
 if(id==='save'||id==='project')return !!cues.value.length
 if(id==='undo')return !!past.value.length
 if(id==='redo')return !!future.value.length
 if(['delete','split','merge','reflow','join','italic','start','end','ripple'].includes(id))return !!selectedCue.value&&(id!=='merge'||selectedIndex.value<cues.value.length-1)
 if(['play','close-media','transcribe'].includes(id))return !!media.value
 return true
}
function newDocument(){protect(l('Começar um arquivo novo no lugar do rascunho?','Start a new document in place of the draft?'),()=>{loadDocument({rows:[],name:'',format:'srt',source:'srt',metadata:{}},!props.embedded);translations.value=[];say(l('Arquivo novo.','New document.'))})}
function command(id:string){
 menu.value='';if(!can(id))return
 switch(id){
  case 'new':return newDocument();case 'open':return pickSubtitle('document');case 'save':return download();case 'project':return projectDownload();case 'reload':return protect(l('Recarregar a versão do Corta?','Reload the Corta version?'),()=>bridgeReset(props.initial||[]));case 'undo':return undo();case 'redo':return redo();case 'insert':return insert();case 'delete':return deleteSelected();case 'split':return split();case 'merge':return mergeNext();case 'reflow':case 'join':case 'italic':return styleText(id);case 'media':return mediaInput.value?.click();case 'close-media':{const url=ownMedia.value?.url;stop();ownMedia.value=null;if(url)URL.revokeObjectURL(url);return};case 'play':return togglePlay();case 'stop':return stop();case 'video-full':return fullscreen(stage.value);case 'full':return fullscreen(workspace.value);case 'start':return setStart();case 'end':return setEnd();case 'ripple':return ripple();default:showPanel(id)
 }
}
function hotkey(e:KeyboardEvent){
 if(e.defaultPrevented||e.isComposing||e.altKey)return
 const typing=(e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]'), mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase()
 let action=''
 if(e.key==='Escape'&&menu.value){menu.value='';e.stopPropagation();return}
 if(mod){
  if(k==='s')action='save';else if(k==='f')action='find';else if(k==='h')action='replace';else if(k==='z'&&!panel.value)action=e.shiftKey?'redo':'undo';else if(k==='y'&&!panel.value)action='redo';else if(k==='i'&&e.target===textField.value)action='italic'
  else if(!panel.value&&(k==='arrowup'||k==='arrowdown')){e.preventDefault();walk(k==='arrowup'?-1:1);return}
 }else if(!typing&&!panel.value){if(e.key===' '&&!((e.target as HTMLElement).closest('button,a')))action='play';if(k==='insert')action='insert';if(k==='delete')action='delete'}
 if(action){e.preventDefault();e.stopPropagation();void command(action)}
}
function storeDraft(){
 if(!restoreDraft.value||props.embedded)return
 try{const text=JSON.stringify(projectData());if(text.length>fileSize)throw Error();localStorage.setItem(draftKey,text)}catch{say(l('Não consegui guardar o rascunho local. Baixe o projeto para preservar as edições.','Could not save a local draft. Download the project to keep your edits.'),true)}
}
function queueDraft(){clearTimeout(draftTimer);if(restoreDraft.value&&!props.embedded)draftTimer=setTimeout(storeDraft,250)}
watch([cues,format,selected,time,filename],queueDraft)
watch(restoreDraft,(on)=>{
 if(props.embedded)return
 try{if(on){localStorage.setItem(draftFlag,'1');storeDraft()}else{localStorage.removeItem(draftFlag);localStorage.removeItem(draftKey)}}catch{say(l('Armazenamento local indisponível.','Local storage unavailable.'),true)}
})
function leaving(e:BeforeUnloadEvent){if(dirty.value&&(props.embedded||!restoreDraft.value)){e.preventDefault();e.returnValue=''}else storeDraft()}
function outside(e:PointerEvent){if(menu.value&&!(e.target as HTMLElement)?.closest('.sub-menu-bar'))menu.value=''}
onMounted(()=>{
 filename.value=filename.value||blankName()
 if(!props.embedded){try{if(localStorage.getItem(draftFlag)==='1'){restoreDraft.value=true;const raw=localStorage.getItem(draftKey);if(raw){loadDocument(decodeProject(raw),false);past.value=[];say(l('Rascunho restaurado. Reabra a mídia se precisar.','Draft restored. Reopen media if needed.'))}}}catch{say(l('Não consegui restaurar o rascunho.','Could not restore the draft.'),true)}}
 window.addEventListener('beforeunload',leaving);document.addEventListener('pointerdown',outside)
})
onBeforeUnmount(()=>{
 window.removeEventListener('beforeunload',leaving);document.removeEventListener('pointerdown',outside);asr.value?.abort();if(ownMedia.value)URL.revokeObjectURL(ownMedia.value.url);clearTimeout(draftTimer);storeDraft();counter++
})
</script>
