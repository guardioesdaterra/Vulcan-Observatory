/* Editor de áudio · forma de onda, corte e exportação no navegador. */
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import './app.css';
import '../../tema/vulcanic.css';
import '../../tema/site-header.css';
import { montarTema } from '../../tema/tema.js';
import { montarHeader } from '../../tema/site-header.js';

(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  // modo embutido: dentro do Vulcão Editor a página não repete cabeçalho nem rodapé
  if (new URLSearchParams(location.search).has('embed')) document.documentElement.classList.add('embed');
  const I18N = {
    pt: {
      lede: 'Corte, apague trechos, aplique fades e normalize a forma de onda. O áudio é lido no navegador e não sai do seu aparelho.',
      src: '1 · Áudio', choose: 'Escolher áudio', dropHint: 'ou arraste o arquivo aqui. MP3, WAV, M4A, OGG e FLAC.',
      swap: 'trocar arquivo', what: '2 · Editar', play: 'Tocar', pause: 'Pausar', zoom: 'Zoom',
      sel: 'Seleção', noSel: 'Arraste sobre a onda para marcar um trecho.',
      cut: 'Apagar trecho', trim: 'Ficar só com o trecho', silence: 'Silenciar trecho', fadeIn: 'Fade in', fadeOut: 'Fade out',
      normalize: 'Normalizar', reverse: 'Inverter', undo: 'Desfazer',
      exportWav: 'Baixar WAV', exportSel: 'Baixar só a seleção',
      done: '3 · Pronto', working: 'Processando…', finished: (s) => `Pronto em ${s}.`,
      meta: (mb, d) => `${mb} · ${d}`, outMeta: (mb) => `${mb}`,
      noFile: 'Escolha um áudio primeiro.', noSel: 'Marque um trecho na onda primeiro.',
      tooBig: (mb) => `Este arquivo tem ${mb}. Acima de 200 MB o navegador pode ficar sem memória.`,
      long: 'Áudios longos demais deixam a edição lenta: prefira trechos de até 10 minutos.',
      decoded: 'Carregado.', failed: (m) => `Não deu certo: ${m}`,
      built: 'Feito com', seconds: (s) => `${s} s`,
    },
    en: {
      lede: 'Cut, delete sections, apply fades and normalize the waveform. Audio is read in the browser and never leaves your device.',
      src: '1 · Audio', choose: 'Choose audio', dropHint: 'or drop the file here. MP3, WAV, M4A, OGG and FLAC.',
      swap: 'change file', what: '2 · Edit', play: 'Play', pause: 'Pause', zoom: 'Zoom',
      sel: 'Selection', noSel: 'Drag over the waveform to mark a section.',
      cut: 'Delete section', trim: 'Keep only the section', silence: 'Silence section', fadeIn: 'Fade in', fadeOut: 'Fade out',
      normalize: 'Normalize', reverse: 'Reverse', undo: 'Undo',
      exportWav: 'Download WAV', exportSel: 'Download the selection',
      done: '3 · Ready', working: 'Processing…', finished: (s) => `Done in ${s}.`,
      meta: (mb, d) => `${mb} · ${d}`, outMeta: (mb) => `${mb}`,
      noFile: 'Choose an audio file first.', noSel: 'Mark a section on the waveform first.',
      tooBig: (mb) => `This file is ${mb}. Above 200 MB the browser can run out of memory.`,
      long: 'Very long audio makes editing slow: prefer clips up to 10 minutes.',
      decoded: 'Loaded.', failed: (m) => `It did not work: ${m}`,
      built: 'Built with', seconds: (s) => `${s} s`,
    },
  };
  let lang = localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt';
  const t = (k) => I18N[lang][k];
  const S = { file: null, ctx: null, buffer: null, undo: [], ws: null, regions: null, sel: null, playing: false, busy: false };

  const mb = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
  const clock = (s) => {
    if (!isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  function setLang(l) {
    lang = l;
    localStorage.setItem('vo-tool-lang', l);
    document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
    $('#lang').textContent = l === 'en' ? 'PT' : 'EN';
    for (const el of document.querySelectorAll('[data-i18n]')) {
      const v = I18N[l][el.dataset.i18n];
      if (typeof v === 'string') el.textContent = v;
    }
    paintPlay(); paintSel(); if (S.file) paintMeta();
  }
  $('#lang').addEventListener('click', () => setLang(lang === 'pt' ? 'en' : 'pt'));
  // recebe o arquivo arrastado na moldura do Vulcao Editor
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin) return;
    const d = e.data;
    if (d && d.tipo === 'vo-arquivo' && d.file) { takeFile(e.data.file); }
  });


  function fail(msg) { const e = $('#err'); e.textContent = msg; e.hidden = false; }
  function clearFail() { $('#err').hidden = true; }
  function status(msg) { $('#st').textContent = msg; }
  function paintMeta() {
    if (!S.file) return;
    $('#src').hidden = false;
    $('#srcName').textContent = S.file.name;
    $('#srcMeta').textContent = I18N[lang].meta(mb(S.file.size), S.buffer ? clock(S.buffer.duration) : '');
  }
  function paintPlay() {
    const b = $('#play');
    if (b) b.textContent = S.playing ? t('pause') : t('play');
  }
  function paintSel() {
    const el = $('#selInfo');
    if (!el) return;
    el.textContent = S.sel ? `${t('sel')}: ${clock(S.sel.start)} – ${clock(S.sel.end)} (${(S.sel.end - S.sel.start).toFixed(1)} s)` : t('noSel');
  }

  // ---------- wave ----------
  function buildWave() {
    if (S.ws) { S.ws.destroy(); S.ws = null; }
    const ws = WaveSurfer.create({
      container: '#wave',
      height: 128,
      waveColor: '#4a4038',
      progressColor: '#e8542b',
      cursorColor: '#f4ede3',
      cursorWidth: 2,
      barWidth: 2,
      barGap: 1,
      barRadius: 0,
      normalize: true,
      minPxPerSec: 1,
    });
    S.ws = ws;
    S.regions = ws.registerPlugin(RegionsPlugin.create());
    S.regions.enableDragSelection({ color: 'rgba(232,84,43,0.18)', drag: true, resize: true });
    S.regions.on('region-created', (r) => {
      for (const other of S.regions.getRegions()) if (other.id !== r.id) other.remove();
      S.sel = { start: r.start, end: r.end };
      paintSel();
    });
    S.regions.on('region-updated', (r) => { S.sel = { start: r.start, end: r.end }; paintSel(); });
    S.regions.on('region-removed', () => { S.sel = null; paintSel(); });
    ws.on('play', () => { S.playing = true; paintPlay(); });
    ws.on('pause', () => { S.playing = false; paintPlay(); });
    ws.on('finish', () => { S.playing = false; paintPlay(); });
    ws.on('timeupdate', (x) => { $('#time').textContent = `${clock(x)} / ${clock(ws.getDuration())}`; });
    return ws;
  }

  async function loadBuffer(blob, name) {
    const ctx = S.ctx || (S.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const data = await blob.arrayBuffer();
    const buf = await ctx.decodeAudioData(data.slice(0));
    return buf;
  }

  async function applyBuffer(buf, keepUndo = true) {
    if (keepUndo && S.buffer) S.undo.push(S.buffer);
    if (S.undo.length > 8) S.undo.shift();
    S.buffer = buf;
    const wav = encodeWav(buf);
    const ws = S.ws || buildWave();
    await ws.loadBlob(wav);
    ws.setTime(0);
    paintMeta();
    $('#undo').disabled = S.undo.length === 0;
  }

  async function takeFile(f) {
    if (!f) return;
    clearFail();
    S.file = f; S.undo = []; S.sel = null;
    paintMeta();
    if (f.size > 200 * 1048576) { fail(I18N[lang].tooBig(mb(f.size))); return; }
    status(t('working'));
    try {
      const buf = await loadBuffer(f);
      S.buffer = null;
      await applyBuffer(buf, false);
      status(t('decoded'));
      if (buf.duration > 600) fail(t('long'));
    } catch (e) { fail(I18N[lang].failed(String(e && e.message || e))); status(''); }
  }

  $('#file').addEventListener('change', (e) => takeFile(e.target.files && e.target.files[0]));
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) takeFile(f); });
  $('#srcClear').addEventListener('click', () => {
    S.file = null; S.buffer = null; S.undo = []; S.sel = null;
    if (S.ws) { S.ws.destroy(); S.ws = null; }
    $('#src').hidden = true; $('#out').hidden = true; $('#undo').disabled = true;
    $('#file').value = ''; clearFail(); status(''); paintSel();
  });

  // ---------- edit ops ----------
  const frames = (b, sec) => Math.max(0, Math.min(b.length, Math.round(sec * b.sampleRate)));
  function sliceBuffer(b, start, end) {
    const a = frames(b, start), z = frames(b, end);
    const out = S.ctx.createBuffer(b.numberOfChannels, Math.max(1, z - a), b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) {
      const src = b.getChannelData(c);
      out.getChannelData(c).set(src.subarray(a, z));
    }
    return out;
  }
  function concat(a, b) {
    const out = S.ctx.createBuffer(a.numberOfChannels, a.length + b.length, a.sampleRate);
    for (let c = 0; c < a.numberOfChannels; c++) {
      const ch = out.getChannelData(c);
      ch.set(a.getChannelData(c), 0);
      ch.set(b.getChannelData(c), a.length);
    }
    return out;
  }
  function opCut() {
    const { start, end } = S.sel;
    const a = sliceBuffer(S.buffer, 0, start), b = sliceBuffer(S.buffer, end, S.buffer.duration);
    return a.length ? concat(a, b) : b;
  }
  function opSilence() {
    const out = cloneBuffer(S.buffer);
    const a = frames(out, S.sel.start), z = frames(out, S.sel.end);
    for (let c = 0; c < out.numberOfChannels; c++) out.getChannelData(c).fill(0, a, z);
    return out;
  }
  function opFade(dir) {
    const out = cloneBuffer(S.buffer);
    const a = frames(out, S.sel.start), z = frames(out, S.sel.end), n = Math.max(1, z - a);
    for (let c = 0; c < out.numberOfChannels; c++) {
      const d = out.getChannelData(c);
      for (let i = 0; i < n; i++) {
        const k = dir === 'in' ? i / n : 1 - i / n;
        d[a + i] *= k;
      }
    }
    return out;
  }
  function opNormalize() {
    const out = cloneBuffer(S.buffer);
    let peak = 0;
    for (let c = 0; c < out.numberOfChannels; c++) {
      const d = out.getChannelData(c);
      for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
    }
    if (peak > 0 && peak < 1) {
      const k = 0.99 / peak;
      for (let c = 0; c < out.numberOfChannels; c++) {
        const d = out.getChannelData(c);
        for (let i = 0; i < d.length; i++) d[i] *= k;
      }
    }
    return out;
  }
  function opReverse() {
    const out = cloneBuffer(S.buffer);
    for (let c = 0; c < out.numberOfChannels; c++) out.getChannelData(c).reverse();
    return out;
  }
  function cloneBuffer(b) {
    const out = S.ctx.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) out.getChannelData(c).set(b.getChannelData(c));
    return out;
  }

  // ---------- wav ----------
  function encodeWav(buf) {
    const ch = buf.numberOfChannels, len = buf.length, rate = buf.sampleRate;
    const bytes = 44 + len * ch * 2;
    const ab = new ArrayBuffer(bytes), v = new DataView(ab);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, bytes - 8, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, len * ch * 2, true);
    const chans = [];
    for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
    let off = 44;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < ch; c++) {
        let s = Math.max(-1, Math.min(1, chans[c][i]));
        v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    $('#out').hidden = false;
    $('#outName').textContent = name;
    $('#outMeta').textContent = I18N[lang].outMeta(mb(blob.size));
    const a = $('#dl');
    a.href = url; a.download = name;
  }

  async function run(op) {
    if (S.busy) return;
    clearFail();
    if (!S.buffer) { fail(t('noFile')); return; }
    if (!S.sel && op !== 'normalize' && op !== 'reverse') { fail(t('noSel')); return; }
    S.busy = true;
    const started = Date.now();
    status(t('working'));
    try {
      let next;
      if (op === 'cut') next = opCut();
      else if (op === 'trim') next = sliceBuffer(S.buffer, S.sel.start, S.sel.end);
      else if (op === 'silence') next = opSilence();
      else if (op === 'fadein') next = opFade('in');
      else if (op === 'fadeout') next = opFade('out');
      else if (op === 'normalize') next = opNormalize();
      else if (op === 'reverse') next = opReverse();
      S.sel = null;
      for (const r of S.regions.getRegions()) r.remove();
      await applyBuffer(next);
      status(I18N[lang].finished(((Date.now() - started) / 1000).toFixed(1)));
    } catch (e) { fail(I18N[lang].failed(String(e && e.message || e))); status(''); }
    finally { S.busy = false; }
  }

  function baseName() {
    const n = S.file ? S.file.name : 'audio';
    return n.includes('.') ? n.slice(0, n.lastIndexOf('.')) : n;
  }
  $('#play').addEventListener('click', () => { if (S.ws) S.ws.playPause(); });
  $('#zoom').addEventListener('input', (e) => { if (S.ws) S.ws.zoom(Number(e.target.value)); });
  for (const btn of document.querySelectorAll('[data-op]')) btn.addEventListener('click', () => run(btn.dataset.op));
  $('#undo').addEventListener('click', async () => {
    if (!S.undo.length) return;
    const prev = S.undo.pop();
    S.sel = null;
    for (const r of S.regions.getRegions()) r.remove();
    await applyBuffer(prev, false);
    $('#undo').disabled = S.undo.length === 0;
  });
  $('#export').addEventListener('click', () => {
    if (!S.buffer) return fail(t('noFile'));
    download(encodeWav(S.buffer), `${baseName()}-editado.wav`);
    status(I18N[lang].finished('0.2'));
  });
  $('#exportSel').addEventListener('click', () => {
    if (!S.buffer) return fail(t('noFile'));
    if (!S.sel) return fail(t('noSel'));
    download(encodeWav(sliceBuffer(S.buffer, S.sel.start, S.sel.end)), `${baseName()}-trecho.wav`);
  });

  buildWave();
  paintSel();
  setLang(lang);
  if (!document.documentElement.classList.contains('embed')) { montarHeader({ atual: '/ferramentas' }); montarTema(); }
})();
