/* Converter e cortar · ffmpeg.wasm, todo no navegador.
   Nada é enviado: o arquivo é lido na memória e o resultado volta como download. */
import { FFmpeg } from '@ffmpeg/ffmpeg';
import workerURL from './ffworker/worker.js?worker&url';
import './app.css';
import '../../tema/vulcanic.css';
import { montarTema } from '../../tema/tema.js';

(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  // modo embutido: dentro do Vulcão Editor a página não repete cabeçalho nem rodapé
  if (new URLSearchParams(location.search).has('embed')) document.documentElement.classList.add('embed');
  const I18N = {
    pt: {
      lede: 'Vídeo e áudio, convertidos e cortados dentro do navegador. O arquivo não sai do seu aparelho.',
      src: '1 · Arquivo', choose: 'Escolher vídeo ou áudio', dropHint: 'ou arraste o arquivo aqui. Nada é enviado a servidor nenhum.',
      swap: 'trocar arquivo', what: '2 · O que fazer', tabConv: 'Converter', tabCut: 'Cortar',
      format: 'Formato de saída', quality: 'Qualidade', qHigh: 'Alta', qMid: 'Média', qLow: 'Baixa (arquivo menor)',
      res: 'Tamanho', rKeep: 'Manter o original', from: 'Começo', to: 'Fim', fast: 'Rápido, sem recodificar',
      cutHint: 'Sem recodificar é quase instantâneo, mas o corte cai no quadro-chave mais próximo. Desmarque para cortar no ponto exato (mais lento).',
      cutFormat: 'Formato do trecho', sameAsIn: 'O mesmo do arquivo', go: 'Converter',
      engine: 'Na primeira vez o navegador baixa o motor de conversão (cerca de 31 MB). Ele fica guardado no aparelho e serve para as próximas vezes.',
      working: '3 · Andamento', log: 'Detalhes técnicos', done: '4 · Pronto', download: 'Baixar',
      built: 'Feito com',
      goCut: 'Cortar trecho', goConv: 'Converter arquivo', cancel: 'Cancelar',
      engineDl: (p) => `Baixando o motor de conversão: ${p}%`,
      engineBoot: 'Preparando o motor…', ready: 'Motor pronto.', running: 'Convertendo…', runningCut: 'Cortando…',
      finished: (s) => `Pronto em ${s}.`, cancelled: 'Cancelado.', failed: (m) => `Não deu certo: ${m}`,
      noFile: 'Escolha um arquivo primeiro.', badTime: 'Confira os tempos: o começo precisa ser antes do fim.',
      tooBig: (mb) => `Este arquivo tem ${mb}. Acima de 700 MB o navegador pode ficar sem memória.`,
      meta: (mb, d) => `${mb}${d ? ' · ' + d : ''}`,
      outMeta: (mb) => `${mb}`,
      needEnd: 'Preencha o fim do trecho.',
    },
    en: {
      lede: 'Video and audio, converted and cut inside the browser. Your file never leaves your device.',
      src: '1 · File', choose: 'Choose a video or audio file', dropHint: 'or drop the file here. Nothing is uploaded anywhere.',
      swap: 'change file', what: '2 · What to do', tabConv: 'Convert', tabCut: 'Cut',
      format: 'Output format', quality: 'Quality', qHigh: 'High', qMid: 'Medium', qLow: 'Low (smaller file)',
      res: 'Size', rKeep: 'Keep the original', from: 'Start', to: 'End', fast: 'Fast, no re-encoding',
      cutHint: 'Without re-encoding it is almost instant, but the cut lands on the nearest keyframe. Uncheck to cut at the exact point (slower).',
      cutFormat: 'Clip format', sameAsIn: 'Same as the file', go: 'Convert',
      engine: 'The first time, the browser downloads the conversion engine (about 31 MB). It stays on the device for next time.',
      working: '3 · Progress', log: 'Technical details', done: '4 · Ready', download: 'Download',
      built: 'Built with',
      goCut: 'Cut clip', goConv: 'Convert file', cancel: 'Cancel',
      engineDl: (p) => `Downloading the conversion engine: ${p}%`,
      engineBoot: 'Starting the engine…', ready: 'Engine ready.', running: 'Converting…', runningCut: 'Cutting…',
      finished: (s) => `Done in ${s}.`, cancelled: 'Cancelled.', failed: (m) => `It did not work: ${m}`,
      noFile: 'Choose a file first.', badTime: 'Check the times: the start must come before the end.',
      tooBig: (mb) => `This file is ${mb}. Above 700 MB the browser can run out of memory.`,
      meta: (mb, d) => `${mb}${d ? ' · ' + d : ''}`,
      outMeta: (mb) => `${mb}`,
      needEnd: 'Fill in the end of the clip.',
    },
  };
  let lang = localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt';
  const t = (k) => I18N[lang][k];
  const setLang = (l) => {
    lang = l;
    localStorage.setItem('vo-tool-lang', l);
    document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
    $('#lang').textContent = l === 'en' ? 'PT' : 'EN';
    for (const el of document.querySelectorAll('[data-i18n]')) {
      const v = I18N[l][el.dataset.i18n];
      if (typeof v === 'string') el.textContent = v;
    }
    for (const el of document.querySelectorAll('[data-i18n-opt]')) {
      const v = I18N[l][el.dataset.i18nOpt];
      if (typeof v === 'string') el.textContent = v;
    }
    $('#go').textContent = state.mode === 'cut' ? I18N[l].goCut : I18N[l].goConv;
    if (state.cancelBtn) state.cancelBtn.textContent = I18N[l].cancel;
    if (state.file) paintMeta();
    if (state.statusKey) status(state.statusKey, state.statusArg);
  };
  $('#lang').addEventListener('click', () => setLang(lang === 'pt' ? 'en' : 'pt'));

  const state = { file: null, duration: 0, mode: 'conv', ffmpeg: null, loading: null, running: false, statusKey: '', statusArg: '', cancelBtn: null };

  const mb = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
  const clock = (s) => {
    if (!isFinite(s) || s <= 0) return '';
    const m = Math.floor(s / 60), sec = Math.round(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };
  const parseTime = (v) => {
    if (typeof v !== 'string') return NaN;
    const s = v.trim().replace(',', '.');
    if (!s) return NaN;
    const parts = s.split(':').map(Number);
    if (parts.some((n) => !isFinite(n) || n < 0)) return NaN;
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return NaN;
  };
  const ffTime = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = (s % 60).toFixed(3);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${sec.padStart(6, '0')}`;
  };

  function status(key, arg) {
    state.statusKey = key; state.statusArg = arg;
    const v = I18N[lang][key];
    $('#st').textContent = typeof v === 'function' ? v(arg) : v;
  }
  function log(line) {
    const el = $('#log');
    const next = el.textContent + line + '\n';
    el.textContent = next.length > 12000 ? next.slice(-12000) : next;
  }
  function setProgress(p) {
    const pct = Math.max(0, Math.min(100, Math.round(p * 100)));
    $('#fill').style.width = pct + '%';
    $('#bar').setAttribute('aria-valuenow', String(pct));
  }
  function fail(msg) {
    const el = $('#err');
    el.textContent = msg;
    el.hidden = false;
  }
  function clearFail() { $('#err').hidden = true; }

  // ---------- file ----------
  function paintMeta() {
    const f = state.file;
    if (!f) return;
    $('#src').hidden = false;
    $('#srcName').textContent = f.name;
    $('#srcMeta').textContent = I18N[lang].meta(mb(f.size), clock(state.duration));
  }
  function takeFile(f) {
    if (!f) return;
    clearFail();
    state.file = f;
    state.duration = 0;
    $('#out').hidden = true;
    $('#run').hidden = true;
    $('#end').value = '';
    paintMeta();
    if (f.size > 700 * 1048576) fail(I18N[lang].tooBig(mb(f.size)));
    const url = URL.createObjectURL(f);
    const probe = document.createElement(f.type.startsWith('audio') ? 'audio' : 'video');
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => {
      if (isFinite(probe.duration)) {
        state.duration = probe.duration;
        paintMeta();
        $('#end').value = clock(probe.duration);
        $('#end').placeholder = clock(probe.duration);
      }
      URL.revokeObjectURL(url);
    };
    probe.onerror = () => URL.revokeObjectURL(url);
    probe.src = url;
  }
  $('#file').addEventListener('change', (e) => takeFile(e.target.files && e.target.files[0]));
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) { $('#file').value = ''; takeFile(f); } });
  $('#srcClear').addEventListener('click', () => { state.file = null; state.duration = 0; $('#src').hidden = true; $('#file').value = ''; $('#out').hidden = true; $('#run').hidden = true; clearFail(); });

  // ---------- mode ----------
  function setMode(m) {
    state.mode = m;
    $('#tab-conv').setAttribute('aria-selected', String(m === 'conv'));
    $('#tab-cut').setAttribute('aria-selected', String(m === 'cut'));
    $('#p-conv').hidden = m !== 'conv';
    $('#p-cut').hidden = m !== 'cut';
    $('#go').textContent = m === 'cut' ? t('goCut') : t('goConv');
  }
  $('#tab-conv').addEventListener('click', () => setMode('conv'));
  $('#tab-cut').addEventListener('click', () => setMode('cut'));

  const AUDIO_FORMATS = ['mp3', 'm4a', 'wav', 'ogg'];
  function syncFormatFields() {
    const f = $('#format').value;
    const video = !AUDIO_FORMATS.includes(f);
    $('#f-quality').hidden = f === 'wav' || f === 'gif';
    $('#f-size').hidden = !video;
  }
  $('#format').addEventListener('change', syncFormatFields);

  // ---------- engine ----------
  async function loadEngine() {
    if (state.ffmpeg) return state.ffmpeg;
    if (state.loading) return state.loading;
    state.loading = (async () => {
      state.cancelled = false;
      const ff = new FFmpeg();
      ff.on('log', ({ message }) => log(message));
      ff.on('progress', ({ progress }) => { if (isFinite(progress) && progress > 0) setProgress(Math.min(progress, 0.99)); });

      const grab = async (url, type) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`${res.status} ${url}`);
        const total = Number(res.headers.get('content-length') || 0);
        if (!total || !res.body) return URL.createObjectURL(await res.blob());
        const reader = res.body.getReader();
        const chunks = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.length;
          status('engineDl', Math.round((got / total) * 100));
        }
        return URL.createObjectURL(new Blob(chunks, { type }));
      };

      status('engineDl', 0);
      // O núcleo JS é carregado pelo worker com importScripts, que recusa blob:;
      // então vai pela URL real. O wasm pode ir por blob, com barra de progresso.
      const coreURL = new URL('core/ffmpeg-core.js', location.href).href;
      let wasmURL = new URL('core/ffmpeg-core.wasm', location.href).href;
      try { wasmURL = await grab(wasmURL, 'application/wasm'); } catch (_) {}
      status('engineBoot');
      await ff.load({ coreURL, wasmURL, classWorkerURL: workerURL });
      state.ffmpeg = ff;
      return ff;
    })().catch((e) => { state.loading = null; throw e; });
    return state.loading;
  }

  // ---------- args ----------
  const CRF = { alta: '20', media: '24', baixa: '30' };
  function convArgs(name, out) {
    const f = $('#format').value;
    const q = $('#quality').value;
    const size = $('#size').value;
    const a = ['-i', name];
    const scale = size !== '0' ? ['-vf', `scale=-2:${size}:flags=lanczos`] : [];
    if (f === 'mp4') return [...a, ...scale, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', CRF[q], '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', q === 'alta' ? '192k' : q === 'baixa' ? '96k' : '128k', '-movflags', '+faststart', out];
    if (f === 'webm') return [...a, ...scale, '-c:v', 'libvpx-vp9', '-crf', q === 'alta' ? '28' : q === 'baixa' ? '40' : '34', '-b:v', '0', '-c:a', 'libopus', '-b:a', '96k', out];
    if (f === 'gif') return [...a, '-vf', 'fps=12,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse', '-loop', '0', out];
    if (f === 'mp3') return [...a, '-vn', '-c:a', 'libmp3lame', '-q:a', q === 'alta' ? '0' : q === 'baixa' ? '6' : '3', out];
    if (f === 'm4a') return [...a, '-vn', '-c:a', 'aac', '-b:a', q === 'alta' ? '192k' : '128k', out];
    if (f === 'wav') return [...a, '-vn', '-c:a', 'pcm_s16le', out];
    if (f === 'ogg') return [...a, '-vn', '-c:a', 'libvorbis', '-q:a', q === 'alta' ? '7' : q === 'baixa' ? '3' : '5', out];
    return [...a, out];
  }
  const extOf = (n) => (n.includes('.') ? n.slice(n.lastIndexOf('.') + 1).toLowerCase() : 'mp4');
  const stemOf = (n) => (n.includes('.') ? n.slice(0, n.lastIndexOf('.')) : n);

  // ---------- run ----------
  function showCancel() {
    if (state.cancelBtn) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'go';
    b.style.background = 'transparent';
    b.style.border = '1px solid #2c251d';
    b.style.color = '#a89c8b';
    b.textContent = t('cancel');
    b.addEventListener('click', () => { state.cancelled = true; if (state.ffmpeg) { try { state.ffmpeg.terminate(); } catch (_) {} } state.ffmpeg = null; state.loading = null; });
    state.cancelBtn = b;
    $('#run').appendChild(b);
  }
  function hideCancel() { if (state.cancelBtn) { state.cancelBtn.remove(); state.cancelBtn = null; } }

  async function run() {
    if (state.running) return;
    clearFail();
    if (!state.file) { fail(t('noFile')); return; }
    const f = state.file;
    const cut = state.mode === 'cut';
    // nome interno, para não colidir com a saída quando o formato é o mesmo
    const inName = `entrada.${extOf(f.name) || 'bin'}`;
    let start = 0, end = 0, outExt, outName, args;
    if (cut) {
      start = parseTime($('#start').value);
      end = parseTime($('#end').value);
      if (!isFinite(start) || start < 0) start = 0;
      if (!isFinite(end)) { fail(t('needEnd')); return; }
      if (end <= start) { fail(t('badTime')); return; }
      const chosen = $('#cutFormat').value;
      const srcExt = extOf(f.name);
      outExt = chosen === 'same' ? srcExt : chosen;
      const fast = $('#fast').checked && (chosen === 'same' || chosen === srcExt);
      const stem = stemOf(f.name);
      outName = `${stem}-${Math.round(start)}s-${Math.round(end)}s.${outExt}`;
      const seek = ['-ss', ffTime(start), '-to', ffTime(end), '-i', inName];
      if (fast) args = [...seek, '-c', 'copy', '-avoid_negative_ts', 'make_zero', outName];
      else if (outExt === 'mp3') args = [...seek, '-vn', '-c:a', 'libmp3lame', '-q:a', '3', outName];
      else if (outExt === 'wav') args = [...seek, '-vn', '-c:a', 'pcm_s16le', outName];
      else args = [...seek, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', outName];
    } else {
      outExt = $('#format').value;
      outName = `${stemOf(f.name)}.${outExt}`;
      args = convArgs(inName, outName);
    }

    state.running = true;
    state.cancelled = false;
    $('#go').disabled = true;
    $('#run').hidden = false;
    $('#out').hidden = true;
    $('#log').textContent = '';
    setProgress(0);
    showCancel();
    const started = Date.now();
    try {
      const ff = await loadEngine();
      status('ready');
      await ff.writeFile(inName, new Uint8Array(await f.arrayBuffer()));
      status(cut ? 'runningCut' : 'running');
      const code = await ff.exec(args);
      if (code !== 0) throw new Error(`ffmpeg ${code}`);
      const data = await ff.readFile(outName);
      try { await ff.deleteFile(inName); await ff.deleteFile(outName); } catch (_) {}
      const blob = new Blob([data.buffer ? data : data], { type: mimeFor(outExt) });
      const url = URL.createObjectURL(blob);
      $('#out').hidden = false;
      $('#outName').textContent = outName;
      $('#outMeta').textContent = I18N[lang].outMeta(mb(blob.size));
      const dl = $('#dl');
      dl.href = url;
      dl.download = outName;
      setProgress(1);
      status('finished', `${((Date.now() - started) / 1000).toFixed(1)} s`);
      $('#out').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) {
      const msg = String((e && e.message) || e);
      if (state.cancelled) status('cancelled');
      else { status('failed', msg); log(msg); }
    } finally {
      state.running = false;
      $('#go').disabled = false;
      hideCancel();
    }
  }
  const MIME = { mp4: 'video/mp4', webm: 'video/webm', gif: 'image/gif', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', mov: 'video/quicktime', mkv: 'video/x-matroska' };
  const mimeFor = (e) => MIME[e] || 'application/octet-stream';
  $('#go').addEventListener('click', run);

  syncFormatFields();
  setLang(lang);
  if (!document.documentElement.classList.contains('embed')) montarTema();
})();
