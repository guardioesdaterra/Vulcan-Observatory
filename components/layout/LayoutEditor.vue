<template>
  <div ref="root" class="le-root" tabindex="-1" @keydown="onKey">
    <!-- toolbar -->
    <header class="tb">
      <div class="tb-l">
        <div class="seg" role="group" :aria-label="t('Ponto de quebra')">
          <button type="button" :class="{ on: bp === 'd' }" :aria-pressed="bp === 'd'" @click="bp = 'd'">{{ t('Computador') }}</button>
          <button type="button" :class="{ on: bp === 'm' }" :aria-pressed="bp === 'm'" @click="bp = 'm'">{{ t('Celular') }}</button>
        </div>
        <div class="seg" role="group" :aria-label="t('Idioma')">
          <button v-for="L in (['pt', 'en'] as const)" :key="L" type="button" :class="{ on: lang === L }" :aria-pressed="lang === L" @click="lang = L">{{ L.toUpperCase() }}</button>
        </div>
        <div class="seg" role="group" :aria-label="t('Modo')">
          <button type="button" :class="{ on: !preview }" :aria-pressed="!preview" @click="preview = false">{{ t('Editar') }}</button>
          <button type="button" :class="{ on: preview }" :aria-pressed="preview" @click="startPreview">{{ t('Prévia') }}</button>
        </div>
        <button v-if="preview" type="button" class="btn sm line" @click="replay++">{{ t('Repetir animações') }}</button>
      </div>
      <div class="tb-r">
        <button type="button" class="ib" :disabled="hi <= 0" :title="t('Desfazer (Ctrl+Z)')" :aria-label="t('Desfazer')" @click="undo"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button>
        <button type="button" class="ib" :disabled="hi >= hist.length - 1" :title="t('Refazer (Ctrl+Shift+Z)')" :aria-label="t('Refazer')" @click="redo"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg></button>
        <span class="pill mono" :class="status">{{ statusText }}</span>
        <template v-if="!suggest">
          <button type="button" class="btn sm line" :disabled="!hasDraft || busy" @click="askDiscard = true">{{ t('Descartar rascunho') }}</button>
          <button type="button" class="btn sm line" @click="openHistory">{{ t('Histórico') }}</button>
          <button type="button" class="btn sm lava" :disabled="busy || !canPublish" @click="askPublish = true">{{ t('Publicar') }}</button>
        </template>
        <button v-else type="button" class="btn sm lava" :disabled="!canPublish" @click="$emit('submit', clone(doc))">{{ t('Enviar sugestão') }}</button>
      </div>
    </header>
    <p v-if="msg" class="note mono" role="status">{{ msg }}</p>

    <div class="work">
      <!-- left: palette + layers -->
      <aside v-show="!preview" class="side" :aria-label="t('Elementos')">
        <h3 class="mono h">{{ t('Adicionar') }}</h3>
        <div class="pal">
          <button v-for="p in PAL" :key="p.type" type="button" class="pitem" draggable="true" @dragstart="onPalDrag($event, p.type)" @click="add(p.type)"><i aria-hidden="true" v-html="p.icon" /><span>{{ t(p.label) }}</span></button>
        </div>
        <h3 class="mono h">{{ t('Camadas') }}</h3>
        <ol class="layers">
          <li v-for="e in layerList" :key="e.id" :class="{ on: sel === e.id, off: boxOf(e, bp).hide }">
            <button type="button" class="ln" @click="sel = e.id"><b class="mono">{{ tag(e.type) }}</b> {{ e.name || e.type }}</button>
            <button type="button" class="ib sm" :title="t('Para frente')" :aria-label="t('Para frente')" @click="reorder(e.id, 1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
            <button type="button" class="ib sm" :title="t('Para trás')" :aria-label="t('Para trás')" @click="reorder(e.id, -1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
            <button type="button" class="ib sm" :title="e.locked ? t('Destravar') : t('Travar')" :aria-pressed="e.locked" @click="patch(e.id, (x) => (x.locked = !x.locked))"></button>
          </li>
          <li v-if="!layerList.length" class="empty mono">{{ t('Nenhum elemento. Clique ou arraste um item para o canvas.') }}</li>
        </ol>
        <div class="bgset">
          <h3 class="mono h">{{ ctx.blank ? t('Fundo da página') : ctx.isShell ? t('Estrutura da hero') : t('Fundo deste destaque') }}</h3>
          <label class="fld"><span class="mono">{{ t('Imagem de fundo (opcional)') }}</span>
            <select :value="doc.bg.img" @change="setBgImg(($event.target as HTMLSelectElement).value)">
              <option value="">{{ t('Padrão do site') }}</option><option v-for="n in HERO_IMAGES" :key="n" :value="'img:' + n">{{ n }}</option>
            </select></label>
          <label class="fld"><span class="mono">{{ t('Escurecer fundo') }} {{ Math.round(doc.bg.shade * 100) }}%</span><input type="range" min="0" max="0.8" step="0.05" :value="doc.bg.shade" @input="setBg('shade', Number(($event.target as HTMLInputElement).value))" /></label>
          <label v-if="!ctx.isShell && !ctx.blank" class="sw"><input type="checkbox" :checked="doc.bg.hideCard" @change="setBg('hideCard', ($event.target as HTMLInputElement).checked)" /><span class="track" /><span>{{ t('Ocultar o texto padrão do cartão neste destaque') }}</span></label>
        </div>
      </aside>

      <!-- canvas -->
      <section ref="wrap" class="stagewrap">
        <div ref="frame" class="frame" :class="bp" :style="frameStyle">
          <div class="back" aria-hidden="true"><img v-if="ctx.img || (ctx.blank && doc.bg.img)" :src="ctx.blank && doc.bg.img ? resolveSrc(doc.bg.img, { img, api: apiBase, site: cfg.app.baseURL }) : bgUrl" alt="" /><i v-if="!ctx.blank" class="shade" /><i v-if="doc.bg.shade" class="shade2" :style="{ opacity: doc.bg.shade }" /></div>
          <div v-if="!ctx.blank && (!doc.bg.hideCard || ctx.isShell)" class="ghost" :class="bp" aria-hidden="true"><p class="mono gk">{{ ctx.kicker }}</p><p class="gt">{{ ctx.title }}</p><p class="gx">{{ ctx.text }}</p><span class="gb mono">{{ ctx.cta }}</span><em class="mono">{{ t('Cartão do destaque (texto na aba Destaques)') }}</em></div>
          <LayoutStage :doc="doc" :bp="bp" :lang="lang" :editing="!preview" :replay="replay" />
          <!-- interaction layer -->
          <div v-if="!preview" class="hits" @pointerdown.self="sel = null" @dragover.prevent @drop.prevent="onDrop">
            <div v-for="e in layerList.slice().reverse()" :key="e.id" class="hit" :class="{ on: sel === e.id, lock: e.locked, off: boxOf(e, bp).hide }" :style="hitStyle(e)" :data-id="e.id"
              @pointerdown.stop="onDown($event, e)" @dblclick.stop="startText(e)">
              <span v-if="sel === e.id" class="tag mono">{{ e.name || e.type }} · {{ Math.round(boxOf(e, bp).w) }}×{{ Math.round(boxOf(e, bp).h) }}%</span>
              <template v-if="sel === e.id && !e.locked">
                <i v-for="h in HANDLES" :key="h" class="hd" :class="'h-' + h" @pointerdown.stop.prevent="onHandle($event, e, h)" />
                <i class="rot" :title="t('Girar (Shift: 15°)')" @pointerdown.stop.prevent="onRotate($event, e)" />
              </template>
            </div>
            <i v-for="(g, i) in guides" :key="i" class="guide" :class="g.axis" :style="g.axis === 'x' ? { left: g.at + '%' } : { top: g.at + '%' }" />
            <textarea v-if="editText" ref="editArea" class="inline" :style="editStyle" :value="editVal" @input="editVal = ($event.target as HTMLTextAreaElement).value" @blur="commitText" @keydown.escape.stop.prevent="cancelText" />
          </div>
        </div>
        <p class="hint mono">{{ t('Arraste para mover, alças para redimensionar, Shift mantém a proporção. Setas movem 0,5% (Shift: 2%). Duplo clique edita o texto. Posições valem para') }} {{ bp === 'd' ? t('computador') : t('celular') }}.</p>
      </section>

      <!-- inspector -->
      <aside v-show="!preview" class="insp" :aria-label="t('Propriedades')">
        <template v-if="cur">
          <h3 class="mono h">{{ t('Propriedades') }}</h3>
          <label class="fld"><span class="mono">{{ t('Nome da camada') }}</span><input :value="cur.name" maxlength="60" @input="set((e) => (e.name = val($event)))" /></label>
          <div v-if="bp === 'm' && !cur.m" class="note2"><p>{{ t('No celular este elemento usa a mesma posição do computador.') }}</p><button type="button" class="btn sm" @click="ensureM(cur)">{{ t('Personalizar para celular') }}</button></div>
          <div v-else-if="bp === 'm'" class="note2"><button type="button" class="btn sm line" @click="patch(cur.id, (x) => (x.m = null))">{{ t('Voltar a seguir o computador') }}</button></div>
          <div class="grid4">
            <label class="fld"><span class="mono">X %</span><input type="number" step="0.5" :value="r1(box.x)" @input="setBox('x', $event)" /></label>
            <label class="fld"><span class="mono">Y %</span><input type="number" step="0.5" :value="r1(box.y)" @input="setBox('y', $event)" /></label>
            <label class="fld"><span class="mono">{{ t('Larg.') }} %</span><input type="number" step="0.5" min="0.5" :value="r1(box.w)" @input="setBox('w', $event)" /></label>
            <label class="fld"><span class="mono">{{ t('Alt.') }} %</span><input type="number" step="0.5" min="0.5" :value="r1(box.h)" @input="setBox('h', $event)" /></label>
            <label class="fld"><span class="mono">{{ t('Giro') }} °</span><input type="number" step="1" :value="r1(box.r)" @input="setBox('r', $event)" /></label>
            <label v-if="cur.type === 'text' || cur.type === 'button'" class="fld"><span class="mono">{{ t('Tamanho') }}</span><input type="number" step="0.1" min="0.4" max="40" :value="r1(box.fs)" @input="setBox('fs', $event)" /></label>
            <label class="fld"><span class="mono">{{ t('Opacidade') }}</span><input type="number" step="0.05" min="0" max="1" :value="cur.props.opacity ?? 1" @input="setProp('opacity', Number(val($event)))" /></label>
          </div>
          <label class="sw"><input type="checkbox" :checked="box.hide" @change="setBox('hide', ($event.target as HTMLInputElement).checked)" /><span class="track" /><span>{{ t('Ocultar no') }} {{ bp === 'd' ? t('computador') : t('celular') }}</span></label>

          <template v-if="cur.type === 'text' || cur.type === 'button'">
            <label class="fld"><span class="mono">{{ t('Texto') }} PT <em>{{ (cur.props.text_pt || '').length }}/600</em></span><textarea rows="3" maxlength="600" :value="cur.props.text_pt" @input="setProp('text_pt', val($event))" /></label>
            <label class="fld"><span class="mono">{{ t('Texto') }} EN <em>{{ (cur.props.text_en || '').length }}/600</em></span><textarea rows="3" maxlength="600" :value="cur.props.text_en" @input="setProp('text_en', val($event))" /></label>
            <div class="grid2">
              <label class="fld"><span class="mono">{{ t('Fonte') }}</span><select :value="cur.props.font" @change="setProp('font', val($event))"><option value="serif">Serif</option><option value="sans">Sans</option><option value="mono">Mono</option></select></label>
              <label class="fld"><span class="mono">{{ t('Peso') }}</span><select :value="cur.props.weight" @change="setProp('weight', Number(val($event)))"><option v-for="w in [300, 400, 500, 600, 700, 800]" :key="w" :value="w">{{ w }}</option></select></label>
              <label class="fld"><span class="mono">{{ t('Alinhar') }}</span><select :value="cur.props.align" @change="setProp('align', val($event))"><option value="left">{{ t('Esquerda') }}</option><option value="center">{{ t('Centro') }}</option><option value="right">{{ t('Direita') }}</option></select></label>
              <label class="fld"><span class="mono">{{ t('Entrelinha') }}</span><input type="number" step="0.05" min="0.8" max="2.4" :value="cur.props.lh ?? 1.2" @input="setProp('lh', Number(val($event)))" /></label>
            </div>
            <div class="fld"><span class="mono">{{ t('Cor do texto') }}</span><div class="sws"><button v-for="(c, k) in COLORS_T" :key="k" type="button" class="swatch" :class="{ on: cur.props.color === k }" :style="{ background: c.css }" :title="t(c.label)" :aria-label="t(c.label)" @click="setProp('color', k); commit()" /></div></div>
            <div class="fld"><span class="mono">{{ t('Fundo') }}</span><div class="sws"><button v-for="(c, k) in PALETTE" :key="k" type="button" class="swatch" :class="{ on: (cur.props.bg || 'none') === k, none: k === 'none' }" :style="{ background: c.css }" :title="t(c.label)" :aria-label="t(c.label)" @click="setProp('bg', k); commit()" /></div></div>
            <div class="grid2"><label class="fld"><span class="mono">{{ t('Cantos') }} px</span><input type="number" min="0" max="100" :value="cur.props.radius ?? 0" @input="setProp('radius', Number(val($event)))" /></label>
              <label class="fld"><span class="mono">{{ t('Espaço entre letras') }}</span><input type="number" step="0.01" min="-0.1" max="0.6" :value="cur.props.ls ?? 0" @input="setProp('ls', Number(val($event)))" /></label></div>
            <label class="sw"><input type="checkbox" :checked="cur.props.upper" @change="setProp('upper', ($event.target as HTMLInputElement).checked); commit()" /><span class="track" /><span>{{ t('Maiúsculas') }}</span></label>
            <label class="sw"><input type="checkbox" :checked="cur.props.border" @change="setProp('border', ($event.target as HTMLInputElement).checked); commit()" /><span class="track" /><span>{{ t('Borda') }}</span></label>
          </template>

          <template v-if="cur.type === 'image' || cur.type === 'gif'">
            <div class="fld"><span class="mono">{{ t('Imagem do site') }}</span>
              <div class="tiles"><button v-for="n in HERO_IMAGES" :key="n" type="button" class="tile" :class="{ on: cur.props.src === 'img:' + n }" :aria-label="n" @click="setProp('src', 'img:' + n); commit()"><img :src="img(n)" alt="" loading="lazy" /></button></div></div>
            <label class="fld"><span class="mono">{{ t('Ou link https / id de envio') }}</span><input :value="cur.props.src" maxlength="600" placeholder="https://…  ou  up-abc123" @input="setProp('src', val($event))" /><em v-if="cur.props.src && !srcOk(cur.props.src)" class="bad">{{ t('Fonte não permitida. Use https://, /caminho, img:id ou up-id.') }}</em></label>
            <label class="fld"><span class="mono">{{ t('Texto alternativo') }} PT</span><input :value="cur.props.alt_pt" maxlength="200" @input="setProp('alt_pt', val($event))" /></label>
            <label class="fld"><span class="mono">{{ t('Texto alternativo') }} EN</span><input :value="cur.props.alt_en" maxlength="200" @input="setProp('alt_en', val($event))" /></label>
            <label class="fld"><span class="mono">{{ t('Crédito e licença') }}</span><input :value="cur.props.credit" maxlength="160" @input="setProp('credit', val($event))" /></label>
            <div class="grid2"><label class="fld"><span class="mono">{{ t('Ajuste') }}</span><select :value="cur.props.fit" @change="setProp('fit', val($event))"><option value="cover">{{ t('Preencher') }}</option><option value="contain">{{ t('Conter') }}</option></select></label>
              <label class="fld"><span class="mono">{{ t('Cantos') }} px</span><input type="number" min="0" max="100" :value="cur.props.radius ?? 0" @input="setProp('radius', Number(val($event)))" /></label></div>
          </template>

          <template v-if="cur.type === 'svg'">
            <label class="fld"><span class="mono">SVG <em>{{ (cur.props.svg || '').length }}/60000</em></span><textarea rows="6" spellcheck="false" :value="cur.props.svg" @input="setProp('svg', val($event))" /></label>
            <p v-if="cur.props.svg && !svgOk" class="bad">{{ t('SVG recusado: scripts, eventos (onload…), links externos, style e foreignObject não são permitidos.') }}</p>
            <label class="btn sm line filebtn">{{ t('Carregar arquivo .svg') }}<input type="file" accept=".svg,image/svg+xml" @change="loadFile($event, 'svg')" /></label>
            <p class="safe mono">{{ t('O SVG é mostrado como imagem: scripts nunca executam.') }}</p>
          </template>

          <template v-if="cur.type === 'video'">
            <label class="fld"><span class="mono">{{ t('Link do vídeo (https, mp4/webm)') }}</span><input :value="cur.props.src" maxlength="600" placeholder="https://…/video.mp4" @input="setProp('src', val($event))" /></label>
            <label class="fld"><span class="mono">{{ t('Imagem de capa') }}</span><input :value="cur.props.poster" maxlength="600" placeholder="img:sc-03" @input="setProp('poster', val($event))" /></label>
            <label class="sw"><input type="checkbox" :checked="cur.props.autoplay !== false" @change="setProp('autoplay', ($event.target as HTMLInputElement).checked); commit()" /><span class="track" /><span>{{ t('Tocar sozinho (sem som)') }}</span></label>
            <label class="sw"><input type="checkbox" :checked="cur.props.loop !== false" @change="setProp('loop', ($event.target as HTMLInputElement).checked); commit()" /><span class="track" /><span>{{ t('Repetir') }}</span></label>
            <label class="sw"><input type="checkbox" :checked="cur.props.controls" @change="setProp('controls', ($event.target as HTMLInputElement).checked); commit()" /><span class="track" /><span>{{ t('Mostrar controles') }}</span></label>
          </template>

          <template v-if="cur.type === 'shape'">
            <label class="fld"><span class="mono">{{ t('Forma') }}</span><select :value="cur.props.shape" @change="setProp('shape', val($event))"><option value="rect">{{ t('Retângulo') }}</option><option value="round">{{ t('Arredondado') }}</option><option value="circle">{{ t('Círculo') }}</option><option value="line">{{ t('Linha') }}</option></select></label>
            <div class="fld"><span class="mono">{{ t('Cor') }}</span><div class="sws"><button v-for="(c, k) in COLORS_T" :key="k" type="button" class="swatch" :class="{ on: cur.props.bg === k }" :style="{ background: c.css }" :aria-label="t(c.label)" @click="setProp('bg', k); commit()" /></div></div>
            <label class="fld"><span class="mono">{{ t('Cantos') }} px</span><input type="number" min="0" max="100" :value="cur.props.radius ?? 24" @input="setProp('radius', Number(val($event)))" /></label>
          </template>

          <template v-if="cur.type === 'embed'">
            <label class="fld"><span class="mono">{{ t('Link de incorporação (https)') }}</span><input :value="cur.props.src" maxlength="600" placeholder="https://www.youtube-nocookie.com/embed/…" @input="setProp('src', val($event))" /><em v-if="cur.props.src && !embedOk" class="bad">{{ t('Domínio não permitido. Permitidos:') }} {{ EMBED_HOSTS.join(', ') }}</em></label>
            <label class="fld"><span class="mono">{{ t('Título (acessibilidade)') }}</span><input :value="cur.props.title" maxlength="120" @input="setProp('title', val($event))" /></label>
          </template>

          <template v-if="cur.type === 'html'">
            <label class="fld"><span class="mono">HTML / JS <em>{{ (cur.props.html || '').length }}/60000</em></span><textarea rows="9" spellcheck="false" class="code" :value="cur.props.html" @input="setProp('html', val($event))" /></label>
            <label class="btn sm line filebtn">{{ t('Carregar arquivo .html') }}<input type="file" accept=".html,.htm,text/html" @change="loadFile($event, 'html')" /></label>
            <p class="safe mono">{{ t('Roda em um iframe isolado (sandbox sem acesso ao site, aos cookies nem à sua sessão de admin). Requisições de rede dos scripts e formulários são bloqueadas; imagens e mídia só por https.') }}</p>
          </template>

          <template v-if="cur.type === 'button' || cur.type === 'image' || cur.type === 'gif' || cur.type === 'text'">
            <label class="fld"><span class="mono">{{ t('Link') }}</span><input :value="cur.props.href" maxlength="600" placeholder="/mapa, #cidades ou https://" @input="setProp('href', val($event))" /><em v-if="cur.props.href && !hrefOk" class="bad">{{ t('Link inválido: use /caminho, #âncora ou https://') }}</em></label>
            <label class="sw"><input type="checkbox" :checked="cur.props.ext" @change="setProp('ext', ($event.target as HTMLInputElement).checked); commit()" /><span class="track" /><span>{{ t('Abrir em nova aba') }}</span></label>
          </template>

          <div class="grid2">
            <label class="fld"><span class="mono">{{ t('Animação de entrada') }}</span><select :value="cur.props.anim" @change="setProp('anim', val($event)); commit()"><option value="none">{{ t('Nenhuma') }}</option><option value="fade">{{ t('Surgir') }}</option><option value="rise">{{ t('Subir') }}</option><option value="zoom">Zoom</option><option value="slide">{{ t('Deslizar') }}</option></select></label>
            <label class="fld"><span class="mono">{{ t('Atraso') }} s</span><input type="number" step="0.1" min="0" max="5" :value="cur.props.delay ?? 0" @input="setProp('delay', Number(val($event)))" /></label>
          </div>
          <div class="acts"><button type="button" class="btn sm line" @click="duplicate(cur.id)">{{ t('Duplicar') }}</button><button type="button" class="btn sm line danger" @click="remove(cur.id)">{{ t('Excluir') }}</button></div>
        </template>
        <template v-else>
          <h3 class="mono h">{{ t('Propriedades') }}</h3>
          <p class="mut">{{ t('Selecione um elemento no canvas ou nas camadas.') }}</p>
          <ul class="keys mono"><li>{{ t('Arrastar: mover') }}</li><li>Shift: {{ t('proporção / ângulo de 15°') }}</li><li>Alt: {{ t('sem encaixe') }}</li><li>Ctrl+D: {{ t('duplicar') }}</li><li>Del: {{ t('excluir') }}</li><li>Ctrl+Z / Ctrl+Shift+Z</li><li>[ ]: {{ t('camadas') }}</li></ul>
        </template>
      </aside>
    </div>

    <!-- dialogs -->
    <div v-if="askPublish" class="dlg" @click.self="!busy && (askPublish = false)" role="dialog" aria-modal="true" :aria-label="t('Publicar')"><div class="dlg-b">
      <h3 class="display">{{ t('Publicar este layout?') }}</h3>
      <p>{{ ctx.label }} · {{ doc.els.length }} {{ t('elementos') }}. {{ t('A versão atual vira histórico e esta passa a aparecer no site em até um minuto.') }}</p>
      <p class="mono safe">{{ t('Só administradores publicam. A ação é gravada na auditoria com o seu e-mail.') }}</p>
      <div class="acts"><button type="button" class="btn line" @click="askPublish = false">{{ t('Cancelar') }}</button><button type="button" class="btn lava" :disabled="busy" @click="publish">{{ busy ? t('Publicando…') : t('Publicar agora') }}</button></div></div></div>
    <div v-if="askDiscard" class="dlg" @click.self="!busy && (askDiscard = false)" role="dialog" aria-modal="true"><div class="dlg-b">
      <h3 class="display">{{ t('Descartar o rascunho?') }}</h3><p>{{ t('O editor volta para a versão publicada. Isso não pode ser desfeito.') }}</p>
      <div class="acts"><button type="button" class="btn line" @click="askDiscard = false">{{ t('Cancelar') }}</button><button type="button" class="btn danger" :disabled="busy" @click="discard">{{ t('Descartar') }}</button></div></div></div>
    <div v-if="showHist" class="dlg" @click.self="!busy && (showHist = false)" role="dialog" aria-modal="true"><div class="dlg-b wide">
      <h3 class="display">{{ t('Histórico de versões') }}</h3>
      <p v-if="!versions.length" class="mut">{{ t('Nenhuma versão publicada ainda.') }}</p>
      <ul class="vers"><li v-for="v in versions" :key="v.version"><b class="mono">v{{ v.version }}</b><span>{{ v.action === 'restore' ? t('restaurada') : v.action === 'unpublish' ? t('despublicada') : t('publicada') }} · {{ fmt(v.at) }} · {{ v.by }}</span>
        <button type="button" class="btn sm line" @click="loadVersionToDraft(v.version)">{{ t('Abrir como rascunho') }}</button>
        <button type="button" class="btn sm" :disabled="busy || v.version === pubVersion" @click="restore(v.version)">{{ v.version === pubVersion ? t('No ar') : t('Restaurar e publicar') }}</button></li></ul>
      <div class="acts"><button type="button" class="btn line" @click="showHist = false">{{ t('Fechar') }}</button></div></div></div>
  </div>
</template>

<script setup lang="ts">
import { HERO_IMAGES } from '~/content/hero-defaults'
import { vulcanApi } from '~/composables/useVulcanAuth'
import { PALETTE, boxOf, clone, cleanDoc, cleanSvg, defaultEl, emptyDoc, embedUrl, safeUrl, resolveSrc, EMBED_HOSTS, type Bp, type LayoutDoc, type LayoutEl, type ElType, type Box } from '~/composables/layoutDoc'

const props = withDefaults(defineProps<{ scope: string; ctx: { isShell: boolean; blank?: boolean; label: string; img: string; kicker: string; title: string; text: string; cta: string }; mode?: 'admin' | 'suggest'; baseDoc?: LayoutDoc | null }>(), { mode: 'admin', baseDoc: null })
const emit = defineEmits<{ (e: 'state', s: { has_draft: boolean; version: number }): void; (e: 'submit', doc: LayoutDoc): void }>()
// Suggestion mode (public pages): nothing is saved or published from here. Edits stay in the browser until "Enviar sugestão" hands the document to the parent, which sends it to the moderation queue.
const suggest = computed(() => props.mode === 'suggest')
const { t } = useLocale()
const img = useImg(); const cfg = useRuntimeConfig(); const apiBase = useApiBase()
const bgUrl = computed(() => (/^[a-z0-9-]+$/.test(props.ctx.img) ? img(props.ctx.img) : resolveSrc(props.ctx.img, { img, api: apiBase, site: cfg.app.baseURL })))

const bp = ref<Bp>('d'), lang = ref<'pt' | 'en'>('pt'), preview = ref(false), replay = ref(0)
const doc = ref<LayoutDoc>(emptyDoc())
const sel = ref<string | null>(null)
const guides = ref<{ axis: 'x' | 'y'; at: number }[]>([])
const msg = ref(''); const status = ref<'idle' | 'saving' | 'saved' | 'error' | 'conflict' | 'loading'>('loading')
const busy = ref(false), askPublish = ref(false), askDiscard = ref(false), showHist = ref(false)
const pubVersion = ref(0), pubDoc = ref<LayoutDoc | null>(null), draftAt = ref(''), hasDraft = ref(false), saveAt = ref('')
const versions = ref<{ version: number; action: string; by: string; at: string }[]>([])
const root = ref<HTMLElement>(), wrap = ref<HTMLElement>(), frame = ref<HTMLElement>()

const PAL: { type: ElType; label: string; icon: string }[] = [
  { type: 'text', label: 'Texto', icon: '<b>T</b>' }, { type: 'image', label: 'Imagem', icon: '▣' }, { type: 'button', label: 'Botão', icon: '▭' }, { type: 'shape', label: 'Forma', icon: '◐' },
  { type: 'svg', label: 'SVG', icon: '◇' }, { type: 'gif', label: 'GIF', icon: 'GIF' }, { type: 'video', label: 'Vídeo', icon: '▶' }, { type: 'embed', label: 'Incorporar', icon: '⧉' }, { type: 'html', label: 'HTML/JS', icon: '&lt;/&gt;' },
]
const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const
const COLORS_T = Object.fromEntries(Object.entries(PALETTE).filter(([k]) => k !== 'none'))
const tag = (ty: string) => ({ text: 'T', image: 'IMG', gif: 'GIF', svg: 'SVG', video: 'VID', button: 'BTN', shape: 'FRM', embed: 'EMB', html: 'JS' } as Record<string, string>)[ty] || ty
const r1 = (n: number) => Math.round(n * 10) / 10
const val = (ev: Event) => (ev.target as HTMLInputElement).value
const fmt = (s: string) => { try { return new Date(s).toLocaleString() } catch { return s } }

// ---- state
const cur = computed(() => doc.value.els.find((e) => e.id === sel.value) || null)
const box = computed<Box>(() => (cur.value ? boxOf(cur.value, bp.value) : ({} as Box)))
const layerList = computed(() => [...doc.value.els].sort((a, b) => b.z - a.z))
const canPublish = computed(() => suggest.value ? JSON.stringify(doc.value) !== JSON.stringify(pubDoc.value || emptyDoc()) : hasDraft.value || JSON.stringify(doc.value) !== JSON.stringify(pubDoc.value))
const svgOk = computed(() => !cur.value?.props.svg || !!cleanSvg(cur.value.props.svg))
const embedOk = computed(() => !cur.value?.props.src || !!embedUrl(cur.value.props.src))
const hrefOk = computed(() => !cur.value?.props.href || !!safeUrl(cur.value.props.href, { allowHash: true }))
const srcOk = (s: string) => !s || !!safeUrl(s, { allowId: true })
const statusText = computed(() => ({
  loading: t('Carregando…'), saving: t('Salvando…'), saved: `${t('Rascunho salvo')} ${saveAt.value}`, error: t('Erro ao salvar. Tentando de novo'), conflict: t('Outro admin editou este rascunho'),
  idle: suggest.value ? t('Sugestão: nada vai ao ar até um administrador aprovar') : hasDraft.value ? t('Rascunho não publicado') : pubVersion.value ? `${t('Publicado')} v${pubVersion.value}` : t('Vazio: o site usa o hero atual'),
}[status.value]))
const q = (p: string, extra = '') => `/admin/layout/${p}?scope=${encodeURIComponent(props.scope)}${extra}`

async function load() {
  status.value = 'loading'; sel.value = null
  if (suggest.value) {
    const base = props.baseDoc ? cleanDoc(props.baseDoc).doc || null : null
    pubDoc.value = base; pubVersion.value = base ? 1 : 0; hasDraft.value = false; doc.value = clone(base || emptyDoc())
    hist.value = [JSON.stringify(doc.value)]; hi.value = 0; status.value = 'idle'; return
  }
  try {
    const r = await vulcanApi<any>(q('get'))
    const pub = r.published ? cleanDoc(r.published).doc || null : null
    const dr = r.draft ? cleanDoc(r.draft).doc || null : null
    pubVersion.value = r.version || 0; pubDoc.value = pub; draftAt.value = r.draft_at || ''
    hasDraft.value = !!dr && JSON.stringify(dr) !== JSON.stringify(pub)
    doc.value = clone(dr || pub || emptyDoc())
    hist.value = [JSON.stringify(doc.value)]; hi.value = 0; status.value = 'idle'
  } catch (e: any) { status.value = 'error'; msg.value = e?.response?.status === 503 ? t('Painel indisponível: o banco ainda não está configurado.') : t('Não foi possível carregar o layout.') }
  emitState()
}
const emitState = () => emit('state', { has_draft: hasDraft.value, version: pubVersion.value })
let saveTimer: ReturnType<typeof setTimeout> | undefined, saving = false, again = false
function schedule() { hasDraft.value = true; if (suggest.value) { status.value = 'idle'; return } status.value = 'saving'; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1200) }
async function flush() {
  clearTimeout(saveTimer)
  if (saving) { again = true; return }
  saving = true
  try {
    const r = await vulcanApi<any>(q('draft'), { method: 'POST', body: { doc: doc.value, since: draftAt.value || undefined } })
    draftAt.value = r.draft_at; saveAt.value = new Date().toLocaleTimeString(); status.value = 'saved'; msg.value = ''
  } catch (e: any) {
    if (e?.response?.status === 409) { status.value = 'conflict'; msg.value = t('Outro administrador salvou este rascunho enquanto você editava. Recarregue para ver a versão dele.') }
    else if (e?.response?.status === 400) { status.value = 'error'; msg.value = t('O servidor recusou o conteúdo (limite ou valor inválido). Revise o último elemento editado.') }
    else { status.value = 'error'; saveTimer = setTimeout(flush, 5000) }
  }
  saving = false
  if (again) { again = false; schedule() }
  emitState()
}
const onLeave = (e: BeforeUnloadEvent) => { if (status.value === 'saving' || status.value === 'error') { e.preventDefault(); e.returnValue = '' } }
onBeforeUnmount(() => { clearTimeout(saveTimer); if (status.value === 'saving' && !suggest.value) flush(); window.removeEventListener('beforeunload', onLeave) })
onMounted(() => { window.addEventListener('beforeunload', onLeave); load() })
watch(() => props.scope, async () => { if (status.value === 'saving' && !suggest.value) await flush(); load() })

// ---- undo / redo
const hist = ref<string[]>([]), hi = ref(0)
function commit() {
  const s = JSON.stringify(doc.value)
  if (s === hist.value[hi.value]) return
  hist.value = [...hist.value.slice(0, hi.value + 1), s].slice(-100); hi.value = hist.value.length - 1
  schedule()
}
function undo() { if (hi.value <= 0) return; hi.value--; doc.value = JSON.parse(hist.value[hi.value]!); fixSel(); schedule() }
function redo() { if (hi.value >= hist.value.length - 1) return; hi.value++; doc.value = JSON.parse(hist.value[hi.value]!); fixSel(); schedule() }
const fixSel = () => { if (sel.value && !doc.value.els.some((e) => e.id === sel.value)) sel.value = null }

// ---- editing helpers
function patch(id: string, fn: (e: LayoutEl) => void) { const e = doc.value.els.find((x) => x.id === id); if (e) { fn(e); commit() } }
function ensureM(e: LayoutEl) { if (!e.m) { e.m = clone(e.d); commit() } }
function set(fn: (e: LayoutEl) => void) { if (cur.value) { fn(cur.value); clearTimeout(propT); propT = setTimeout(commit, 350) } }
let propT: ReturnType<typeof setTimeout> | undefined
function setProp(k: string, v: unknown) { const e = cur.value; if (!e) return; e.props[k] = v; clearTimeout(propT); propT = setTimeout(commit, 350) }
function setBox(k: keyof Box, ev: Event | boolean) {
  const e = cur.value; if (!e) return
  if (bp.value === 'm' && !e.m) e.m = clone(e.d)
  const b = bp.value === 'm' ? e.m! : e.d
  ;(b as any)[k] = typeof ev === 'boolean' ? ev : Number((ev.target as HTMLInputElement).value) || 0
  clearTimeout(propT); propT = setTimeout(commit, 350)
}
function setBg(k: string, v: unknown) { (doc.value.bg as any)[k] = v; commit() }
function setBgImg(v: string) { doc.value.bg.img = v; doc.value.bg.replace = !!v; commit() }
const nextZ = () => doc.value.els.reduce((m, e) => Math.max(m, e.z), -1) + 1
function add(type: ElType, at?: { x: number; y: number }) {
  if (doc.value.els.length >= 60) { msg.value = t('Limite de 60 elementos por layout.'); return }
  const e = defaultEl(type); e.z = nextZ()
  const n = doc.value.els.length
  e.d.x = r1(at ? at.x - e.d.w / 2 : 30 + (n % 6) * 3); e.d.y = r1(at ? at.y - e.d.h / 2 : 30 + (n % 6) * 3)
  doc.value.els.push(e); sel.value = e.id; commit()
}
function duplicate(id: string) {
  const s = doc.value.els.find((e) => e.id === id); if (!s || doc.value.els.length >= 60) return
  const c = clone(s); c.id = 'e' + Math.random().toString(36).slice(2, 9); c.name = (s.name || s.type) + ' 2'; c.z = nextZ(); c.d.x += 2; c.d.y += 2; if (c.m) { c.m.x += 2; c.m.y += 2 }
  doc.value.els.push(c); sel.value = c.id; commit()
}
function remove(id: string) { doc.value.els = doc.value.els.filter((e) => e.id !== id); sel.value = null; commit() }
function reorder(id: string, dir: number) {
  const a = [...doc.value.els].sort((x, y) => x.z - y.z); const i = a.findIndex((e) => e.id === id), j = i + dir
  if (i < 0 || j < 0 || j >= a.length) return
  ;[a[i], a[j]] = [a[j]!, a[i]!]; a.forEach((e, k) => (e.z = k)); commit()
}
async function loadFile(ev: Event, key: 'svg' | 'html') {
  const f = (ev.target as HTMLInputElement).files?.[0]; if (!f) return
  if (f.size > 60_000) { msg.value = t('Arquivo maior que 60 KB.'); return }
  setProp(key, await f.text()); commit(); (ev.target as HTMLInputElement).value = ''
}

// ---- geometry
const frameStyle = computed(() => (bp.value === 'm' ? { width: 'min(390px, 100%)', aspectRatio: '390 / 780' } : { width: '100%', aspectRatio: '16 / 9' }))
const hitStyle = (e: LayoutEl) => { const b = boxOf(e, bp.value); return { left: b.x + '%', top: b.y + '%', width: b.w + '%', height: b.h + '%', transform: `rotate(${b.r}deg)` } }
const rect = () => frame.value!.getBoundingClientRect()
function writable(e: LayoutEl): Box { if (bp.value === 'm' && !e.m) e.m = clone(e.d); return bp.value === 'm' ? e.m! : e.d }

// snapping against stage edges/centre and the other elements
function snap(e: LayoutEl, b: { x: number; y: number; w: number; h: number }, thr: { x: number; y: number }) {
  const xs = [0, 50, 100], ys = [0, 50, 100]
  for (const o of doc.value.els) { if (o.id === e.id || boxOf(o, bp.value).hide) continue; const ob = boxOf(o, bp.value); xs.push(ob.x, ob.x + ob.w / 2, ob.x + ob.w); ys.push(ob.y, ob.y + ob.h / 2, ob.y + ob.h) }
  const gs: { axis: 'x' | 'y'; at: number }[] = []
  let dx = 0, dy = 0, bx = thr.x, by = thr.y, gx: number | null = null, gy: number | null = null
  for (const p of [b.x, b.x + b.w / 2, b.x + b.w]) for (const x of xs) { const d = x - p; if (Math.abs(d) < bx) { bx = Math.abs(d); dx = d; gx = x } }
  for (const p of [b.y, b.y + b.h / 2, b.y + b.h]) for (const y of ys) { const d = y - p; if (Math.abs(d) < by) { by = Math.abs(d); dy = d; gy = y } }
  if (gx !== null) gs.push({ axis: 'x', at: gx }); if (gy !== null) gs.push({ axis: 'y', at: gy })
  return { dx, dy, gs }
}

type Drag = { kind: 'move' | 'resize' | 'rot'; id: string; sx: number; sy: number; b0: Box; h?: string; moved: boolean; W: number; H: number }
let drag: Drag | null = null
function begin(kind: Drag['kind'], ev: PointerEvent, e: LayoutEl, h?: string) {
  const r = rect(); drag = { kind, id: e.id, h, sx: ev.clientX, sy: ev.clientY, b0: clone(boxOf(e, bp.value)), moved: false, W: r.width, H: r.height }
  window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp, { once: true })
}
function onDown(ev: PointerEvent, e: LayoutEl) { sel.value = e.id; root.value?.focus({ preventScroll: true }); if (e.locked || editText.value) return; begin('move', ev, e) }
const onHandle = (ev: PointerEvent, e: LayoutEl, h: string) => begin('resize', ev, e, h)
const onRotate = (ev: PointerEvent, e: LayoutEl) => begin('rot', ev, e)
function onMove(ev: PointerEvent) {
  if (!drag) return
  const e = doc.value.els.find((x) => x.id === drag!.id); if (!e) return
  const dxp = ev.clientX - drag.sx, dyp = ev.clientY - drag.sy
  if (!drag.moved && Math.hypot(dxp, dyp) < 3) return
  drag.moved = true
  const b = writable(e), b0 = drag.b0, W = drag.W, H = drag.H
  const thr = { x: (6 / W) * 100, y: (6 / H) * 100 }
  if (drag.kind === 'move') {
    let nx = b0.x + (dxp / W) * 100, ny = b0.y + (dyp / H) * 100
    if (!ev.altKey) { const s = snap(e, { x: nx, y: ny, w: b0.w, h: b0.h }, thr); nx += s.dx; ny += s.dy; guides.value = s.gs } else guides.value = []
    b.x = Math.round(nx * 10) / 10; b.y = Math.round(ny * 10) / 10
  } else if (drag.kind === 'resize') {
    const th = (b0.r * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th)
    const lx = dxp * c + dyp * s, ly = -dxp * s + dyp * c // pointer delta in the element's own axes
    const w = (b0.w / 100) * W, h = (b0.h / 100) * H, hd = drag.h!
    let dw = hd.includes('e') ? lx : hd.includes('w') ? -lx : 0, dh = hd.includes('s') ? ly : hd.includes('n') ? -ly : 0
    if (ev.shiftKey && hd.length === 2) { const k = Math.max((w + dw) / w, (h + dh) / h); dw = w * k - w; dh = h * k - h }
    const nw = Math.max(8, w + dw), nh = Math.max(8, h + dh); dw = nw - w; dh = nh - h
    const cxl = hd.includes('e') ? dw / 2 : hd.includes('w') ? -dw / 2 : 0, cyl = hd.includes('s') ? dh / 2 : hd.includes('n') ? -dh / 2 : 0
    const cx0 = ((b0.x + b0.w / 2) / 100) * W + cxl * c - cyl * s, cy0 = ((b0.y + b0.h / 2) / 100) * H + cxl * s + cyl * c
    b.w = Math.round((nw / W) * 1000) / 10; b.h = Math.round((nh / H) * 1000) / 10; b.x = Math.round(((cx0 - nw / 2) / W) * 1000) / 10; b.y = Math.round(((cy0 - nh / 2) / H) * 1000) / 10
    if ((e.type === 'text' || e.type === 'button') && hd.length === 2) b.fs = Math.max(0.4, Math.round(b0.fs * (nw / w) * 10) / 10)
  } else {
    const rc = rect(), cx = rc.left + ((b0.x + b0.w / 2) / 100) * rc.width, cy = rc.top + ((b0.y + b0.h / 2) / 100) * rc.height
    let a = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90
    if (ev.shiftKey) a = Math.round(a / 15) * 15; else if (Math.abs(a % 45) < 3 || Math.abs(a % 45) > 42) a = Math.round(a / 45) * 45
    a = ((a + 540) % 360) - 180; b.r = Math.round(a * 10) / 10
  }
}
function onUp() { window.removeEventListener('pointermove', onMove); guides.value = []; if (drag?.moved) commit(); drag = null }

// ---- palette drag and drop
function onPalDrag(ev: DragEvent, type: string) { ev.dataTransfer?.setData('text/x-vo-el', type); if (ev.dataTransfer) ev.dataTransfer.effectAllowed = 'copy' }
function onDrop(ev: DragEvent) { const ty = ev.dataTransfer?.getData('text/x-vo-el') as ElType; if (!ty || !PAL.some((p) => p.type === ty)) return; const r = rect(); add(ty, { x: ((ev.clientX - r.left) / r.width) * 100, y: ((ev.clientY - r.top) / r.height) * 100 }) }

// ---- inline text editing
const editText = ref(false), editVal = ref(''), editId = ref(''), editArea = ref<HTMLTextAreaElement>()
const editStyle = computed(() => { const e = doc.value.els.find((x) => x.id === editId.value); return e ? { ...hitStyle(e), fontSize: `${boxOf(e, bp.value).fs * ((frame.value?.clientWidth || 800) / 100)}px` } : {} })
async function startText(e: LayoutEl) { if (e.type !== 'text' && e.type !== 'button') return; editId.value = e.id; editVal.value = String(lang.value === 'en' ? e.props.text_en : e.props.text_pt) || ''; editText.value = true; await nextTick(); editArea.value?.focus(); editArea.value?.select() }
function commitText() { if (!editText.value) return; const id = editId.value, v = editVal.value; editText.value = false; patch(id, (e) => { e.props[lang.value === 'en' ? 'text_en' : 'text_pt'] = v.slice(0, 600) }) }
const cancelText = () => { editText.value = false }

// ---- keyboard
function onKey(ev: KeyboardEvent) {
  const tg = ev.target as HTMLElement
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tg.tagName)) return
  const mod = ev.ctrlKey || ev.metaKey
  if (mod && ev.key.toLowerCase() === 'z') { ev.preventDefault(); if (ev.shiftKey) redo(); else undo(); return }
  if (mod && ev.key.toLowerCase() === 'y') { ev.preventDefault(); redo(); return }
  const e = cur.value; if (!e) return
  if (mod && ev.key.toLowerCase() === 'd') { ev.preventDefault(); duplicate(e.id); return }
  if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); remove(e.id); return }
  if (ev.key === 'Escape') { sel.value = null; return }
  if (ev.key === ']') { reorder(e.id, 1); return }
  if (ev.key === '[') { reorder(e.id, -1); return }
  const st = ev.shiftKey ? 2 : 0.5, mv: Record<string, [number, number]> = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }
  const d = mv[ev.key]
  if (d && !e.locked) { ev.preventDefault(); const b = writable(e); b.x = Math.round((b.x + d[0]) * 10) / 10; b.y = Math.round((b.y + d[1]) * 10) / 10; clearTimeout(propT); propT = setTimeout(commit, 300) }
}

// ---- publish / discard / history
function startPreview() { preview.value = true; sel.value = null; replay.value++ }
async function publish() {
  busy.value = true
  try { await flush(); await vulcanApi(q('publish'), { method: 'POST', body: {} }); askPublish.value = false; msg.value = t('Publicado. O site mostra a mudança em até um minuto.'); await load() }
  catch (e: any) { msg.value = e?.response?.status === 409 ? t('Nada para publicar.') : t('Não foi possível publicar.') }
  busy.value = false
}
async function discard() {
  busy.value = true
  try { await vulcanApi(q('discard'), { method: 'POST', body: {} }); askDiscard.value = false; msg.value = t('Rascunho descartado.'); await load() } catch { msg.value = t('Não foi possível descartar.') }
  busy.value = false
}
async function openHistory() { showHist.value = true; try { versions.value = (await vulcanApi<any>(q('versions'))).versions || [] } catch { msg.value = t('Não foi possível carregar o histórico.') } }
async function restore(n: number) {
  busy.value = true
  try { await vulcanApi(q('restore', `&n=${n}`), { method: 'POST', body: {} }); showHist.value = false; msg.value = `${t('Versão')} ${n} ${t('restaurada e publicada como nova versão.')}`; await load() } catch { msg.value = t('Não foi possível restaurar.') }
  busy.value = false
}
async function loadVersionToDraft(n: number) {
  try { const r = await vulcanApi<any>(q('version', `&n=${n}`)); const c = cleanDoc(r.doc); if (!c.doc) throw new Error('bad'); doc.value = c.doc; sel.value = null; showHist.value = false; commit(); msg.value = `${t('Versão')} ${n} ${t('aberta como rascunho. Publique para colocar no ar.')}` } catch { msg.value = t('Não foi possível abrir a versão.') }
}
defineExpose({ flush })
</script>

<style scoped>
.le-root { outline:0; color:var(--ink) }
.tb { display:flex; flex-wrap:wrap; gap:.6rem 1rem; justify-content:space-between; align-items:center; padding:.7rem .9rem; background:var(--surface); border:1px solid var(--hair); border-radius:18px; margin-bottom:.8rem }
.tb-l, .tb-r { display:flex; flex-wrap:wrap; gap:.5rem; align-items:center }
.seg { display:inline-flex; padding:3px; gap:2px; background:color-mix(in srgb,var(--ink) 7%,transparent); border-radius:99px } .seg button { font:500 0.8125rem/1 var(--sans); letter-spacing:.08em; text-transform:uppercase; border:0; background:none; color:var(--ink); padding:9px 13px; border-radius:99px; cursor:pointer } .seg button.on { background:var(--ink); color:var(--bg) }
.btn.sm { padding:9px 15px; font-size:0.8125rem } .btn.danger { color:#c0361a; border-color:#c0361a } .btn.danger:hover { background:#c0361a; color:#fff; border-color:#c0361a }
.ib { width:36px; height:36px; border-radius:50%; border:1px solid var(--hair); background:var(--surface); color:var(--ink); cursor:pointer; font-size:1rem } .ib:disabled { opacity:.35 } .ib.sm { width:26px; height:26px; font-size:0.8125rem; flex:none }
.pill { padding:7px 12px; border-radius:99px; border:1px solid var(--hair); font-size:0.7812rem } .pill.saved { border-color:#2d9a63; color:#2d9a63 } .pill.error, .pill.conflict { border-color:#c0361a; color:#c0361a } .pill.saving { color:var(--mut) }
.note { padding:.6rem .9rem; border-radius:12px; background:color-mix(in srgb,var(--acc) 14%,transparent); margin:0 0 .8rem; font-size:0.8125rem }
.work { display:grid; grid-template-columns:230px minmax(0,1fr) 300px; gap:.9rem; align-items:start }
.side, .insp { background:var(--surface); border:1px solid var(--hair); border-radius:18px; padding:.9rem; max-height:calc(100svh - 150px); overflow:auto; position:sticky; top:84px }
.h { margin:.2rem 0 .6rem; font-size:0.7812rem; color:var(--mut) }
.pal { display:grid; grid-template-columns:repeat(3,1fr); gap:.4rem; margin-bottom:1rem }
.pitem { display:flex; flex-direction:column; align-items:center; gap:.25rem; padding:.55rem .2rem; border:1px solid var(--hair); background:var(--bg); color:var(--ink); border-radius:12px; cursor:grab; font:500 0.7812rem var(--sans) } .pitem i { font-style:normal; font-size:1rem; line-height:1.1; min-height:18px } .pitem:hover { border-color:var(--acc); transform:translateY(-1px) }
.layers { list-style:none; margin:0 0 1rem; padding:0; display:flex; flex-direction:column; gap:.25rem } .layers li { display:flex; align-items:center; gap:.2rem; border-radius:10px; padding:2px } .layers li.on { background:color-mix(in srgb,var(--acc) 16%,transparent) } .layers li.off .ln { opacity:.45 }
.ln { flex:1; min-width:0; text-align:left; border:0; background:none; color:var(--ink); font:400 0.8125rem var(--sans); padding:6px 8px; cursor:pointer; overflow:hidden; text-overflow:ellipsis; white-space:nowrap } .ln b { font-size:0.7812rem; color:var(--acc-t); margin-right:.3rem }
.empty { color:var(--mut); font-size:0.7812rem; padding:.4rem }
.bgset { border-top:1px solid var(--hair); padding-top:.7rem }
.fld { display:flex; flex-direction:column; gap:.3rem; margin-bottom:.7rem } .fld > span { font-size:0.7812rem; color:var(--mut); display:flex; justify-content:space-between } .fld em { font-style:normal; opacity:.7 }
.fld input:not([type=range]):not([type=checkbox]), .fld select, .fld textarea { width:100%; box-sizing:border-box; font:400 0.8438rem var(--sans); color:var(--ink); background:color-mix(in srgb,var(--ink) 4%,var(--surface)); border:1.5px solid var(--hair); border-radius:12px; padding:9px 11px; outline:0; transition:border-color .15s, box-shadow .15s }
.fld input:focus, .fld select:focus, .fld textarea:focus { border-color:var(--acc); box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 20%,transparent) } .fld textarea.code, .fld textarea[spellcheck=false] { font:0.8125rem/1.4 ui-monospace,Menlo,monospace }
.bad { color:#c0361a; font:500 0.8125rem var(--sans); margin:.1rem 0 .6rem } .safe { font-size:0.7812rem; color:var(--mut); line-height:1.5; text-transform:none; letter-spacing:.02em; border-left:3px solid var(--accent-2); padding-left:.6rem; margin:.5rem 0 .9rem }
.grid2 { display:grid; grid-template-columns:1fr 1fr; gap:0 .6rem } .grid4 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:0 .5rem }
.sw { display:flex; align-items:center; gap:.6rem; font:400 0.8125rem var(--sans); margin:0 0 .7rem; cursor:pointer; position:relative } .sw input { position:absolute; opacity:0 } .track { flex:none; width:40px; height:24px; border-radius:99px; background:color-mix(in srgb,var(--ink) 20%,transparent); position:relative; transition:background .2s } .track::after { content:''; position:absolute; left:3px; top:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:transform .2s } .sw input:checked + .track { background:var(--acc) } .sw input:checked + .track::after { transform:translateX(16px) } .sw input:focus-visible + .track { box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 25%,transparent) }
.sws { display:flex; gap:.4rem; flex-wrap:wrap } .swatch { width:28px; height:28px; border-radius:50%; border:2px solid var(--hair); cursor:pointer; padding:0 } .swatch.on { border-color:var(--acc); box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 30%,transparent) } .swatch.none { background:repeating-linear-gradient(45deg,#999 0 3px,#fff 3px 6px) !important }
.tiles { display:grid; grid-template-columns:repeat(4,1fr); gap:.35rem; max-height:150px; overflow:auto } .tile { padding:0; border:2px solid transparent; border-radius:10px; overflow:hidden; cursor:pointer; aspect-ratio:1; background:#000 } .tile img { width:100%; height:100%; object-fit:cover; display:block } .tile.on { border-color:var(--acc) }
.note2 { background:color-mix(in srgb,var(--ink) 5%,transparent); border-radius:12px; padding:.6rem; margin-bottom:.7rem; font-size:0.8125rem } .note2 p { margin:0 0 .5rem }
.filebtn { position:relative; overflow:hidden; margin-bottom:.4rem } .filebtn input { position:absolute; inset:0; opacity:0; cursor:pointer }
.acts { display:flex; gap:.5rem; flex-wrap:wrap; margin-top:.8rem }
.mut { color:var(--mut); font-size:0.8125rem } .keys { list-style:none; margin:1rem 0 0; padding:0; font-size:0.7812rem; color:var(--mut); display:flex; flex-direction:column; gap:.4rem; text-transform:none; letter-spacing:.03em }
.stagewrap { min-width:0 } .frame { position:relative; margin:0 auto; background:#000; border-radius:18px; overflow:hidden; container:lay / size; box-shadow:0 14px 50px color-mix(in srgb,#000 35%,transparent); user-select:none; touch-action:none }
.back, .back img, .shade, .shade2 { position:absolute; inset:0; width:100%; height:100%; display:block } .back img { object-fit:cover } .shade { background:linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.08) 32%, rgba(0,0,0,.82)) } .shade2 { background:#000 }
.ghost { position:absolute; right:3.5%; bottom:5%; width:30%; padding:1.1% 1.4%; background:rgba(8,7,5,.55); border:1px dashed rgba(255,255,255,.4); border-top:3px solid #ff4b1f; color:#fff; pointer-events:none; z-index:1; overflow:hidden }
.ghost.m { left:3%; right:3%; width:auto; bottom:3%; padding:3% } .ghost .gk { margin:0; font-size:calc(.7 * 1cqw); color:#ff8a63 } .ghost .gt { margin:.3em 0; font:400 calc(2 * 1cqw)/1 var(--serif) } .ghost .gx { margin:0; font:400 calc(1.05 * 1cqw)/1.3 var(--sans); opacity:.85; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden } .ghost .gb { display:inline-block; margin-top:.5em; font-size:calc(.7 * 1cqw) } .ghost em { display:block; margin-top:.5em; font-size:calc(.6 * 1cqw); opacity:.55; font-style:normal; text-transform:none }
.ghost.m .gk, .ghost.m .gb { font-size:calc(2.6 * 1cqw) } .ghost.m .gt { font-size:calc(7 * 1cqw) } .ghost.m .gx { font-size:calc(3.6 * 1cqw) } .ghost.m em { font-size:calc(2.4 * 1cqw) }
.hits { position:absolute; inset:0; z-index:5; cursor:default }
.hit { position:absolute; box-sizing:border-box; cursor:move; outline:1px solid transparent } .hit:hover { outline:1px solid rgba(255,255,255,.7) } .hit.on { outline:2px solid #ff4b1f } .hit.lock { cursor:not-allowed } .hit.off { outline:1px dashed rgba(255,255,255,.4) }
.tag { position:absolute; left:0; top:-22px; background:#ff4b1f; color:#fff; font-size:0.7812rem; padding:3px 8px; border-radius:99px; white-space:nowrap; pointer-events:none; letter-spacing:.04em; text-transform:none }
.hd { position:absolute; width:13px; height:13px; background:#fff; border:2px solid #ff4b1f; border-radius:4px; margin:-6.5px 0 0 -6.5px; touch-action:none } .h-n { left:50%; top:0; cursor:ns-resize } .h-s { left:50%; top:100%; cursor:ns-resize } .h-e { left:100%; top:50%; cursor:ew-resize } .h-w { left:0; top:50%; cursor:ew-resize } .h-nw { left:0; top:0; cursor:nwse-resize } .h-se { left:100%; top:100%; cursor:nwse-resize } .h-ne { left:100%; top:0; cursor:nesw-resize } .h-sw { left:0; top:100%; cursor:nesw-resize }
.rot { position:absolute; left:50%; top:-34px; width:15px; height:15px; margin-left:-7.5px; border-radius:50%; background:#ff4b1f; border:2px solid #fff; cursor:grab; touch-action:none } .rot::after { content:''; position:absolute; left:50%; top:100%; width:1px; height:14px; background:#ff4b1f }
.guide { position:absolute; background:#2fe6c8; pointer-events:none; z-index:6 } .guide.x { top:0; bottom:0; width:1px } .guide.y { left:0; right:0; height:1px }
.inline { position:absolute; box-sizing:border-box; z-index:8; background:rgba(0,0,0,.55); color:#fff; border:2px solid #2fe6c8; border-radius:6px; font:inherit; line-height:1.2; padding:2px 4px; resize:none; outline:0 }
.hint { font-size:0.7812rem; color:var(--mut); text-align:center; margin:.8rem 0 0; text-transform:none; letter-spacing:.03em }
.dlg { position:fixed; inset:0; z-index:300; display:grid; place-items:center; background:rgba(0,0,0,.55); padding:1rem } .dlg-b { background:var(--bg); color:var(--ink); border:1px solid var(--hair); border-radius:22px; padding:1.5rem; width:min(460px,100%); max-height:90svh; overflow:auto } .dlg-b.wide { width:min(640px,100%) } .dlg-b h3 { margin:0 0 .8rem; font-size:2rem; line-height:1 }
.vers { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:.5rem } .vers li { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; padding:.6rem .7rem; border:1px solid var(--hair); border-radius:14px; font-size:0.8125rem } .vers li span { flex:1 1 180px; color:var(--mut) }
@media (max-width:1100px) { .work { grid-template-columns:200px minmax(0,1fr) } .insp { grid-column:1 / -1; position:static; max-height:none } }
@media (max-width:760px) { .work { grid-template-columns:1fr } .stagewrap { order:-1 } .side { position:static; max-height:none } .pal { grid-template-columns:repeat(5,1fr) } .dlg { align-items:end } .dlg-b { border-radius:22px 22px 0 0 } }
</style>
