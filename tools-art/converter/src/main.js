/* Converter e cortar · ffmpeg.wasm, no navegador.
   Estilo de app: o arquivo ocupa a tela, o corte é na linha do tempo e as
   ações ficam na barra de baixo. Nada é enviado: tudo acontece no aparelho. */
import { FFmpeg } from '@ffmpeg/ffmpeg';
import workerURL from './ffworker/worker.js?worker&url';
import { zipSync } from 'fflate';
import './app.css';
import '../../tema/vulcanic.css';
import { montarTema } from '../../tema/tema.js';
import '../../tema/site-header.css';

(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const embed = new URLSearchParams(location.search).has('embed');
  if (embed) document.documentElement.classList.add('embed');

  const I18N = {
    pt: {
      choose: 'Escolher vídeos ou áudios', dropHint: 'ou arraste para cá. Vários de uma vez.',
      dropFmt: 'MP4 · MOV · MKV · WebM · MP3 · WAV · M4A · OGG · FLAC',
      dropNote: 'Nenhum arquivo sai do seu aparelho.',
      tabConv: 'Converter', tabCut: 'Cortar', qHigh: 'Alta', qMid: 'Média', qLow: 'Baixa', rKeep: 'Original',
      goConv: 'Converter arquivo', goCut: 'Cortar trecho', goConvN: (n) => `Converter ${n} arquivos`, goCutN: (n) => `Cortar ${n} arquivos`,
      cancel: 'Cancelar', log: 'Detalhes técnicos', done: 'Pronto', zip: 'Baixar todos (.zip)', close: 'Fechar',
      queued: 'na fila', running: 'convertendo…', cutting: 'cortando…', ready: 'pronto', error: 'erro',
      engineDl: (p) => `Baixando o motor de conversão: ${p}%`, engineBoot: 'Preparando o motor…', engineReady: 'Motor pronto.',
      fileOf: (i, n) => `Arquivo ${i} de ${n}`, finished: (s) => `Pronto em ${s} s.`, finishedN: (ok, n, s) => `${ok} de ${n} prontos em ${s} s.`,
      cancelledMsg: 'Cancelado.', failed: (m) => `Não deu certo: ${m}`, noFile: 'Escolha pelo menos um arquivo.',
      badTime: 'Confira os tempos: o começo precisa ser antes do fim.', needEnd: 'Escolha o fim do trecho.',
      tooBig: (mb) => `Um destes arquivos tem ${mb}. Acima de 700 MB o navegador pode ficar sem memória.`,
      meta: (mb, d) => `${mb}${d ? ' · ' + d : ''}`, out: 'nome de saída', download: 'Baixar', add: 'Adicionar',
      pre: 'antes', suf: 'depois', renameAll: 'Renomear', files: (n) => `${n} arquivo${n > 1 ? 's' : ''}`,
    },
    en: {
      choose: 'Choose videos or audio', dropHint: 'or drop them here. Several at once.',
      dropFmt: 'MP4 · MOV · MKV · WebM · MP3 · WAV · M4A · OGG · FLAC',
      dropNote: 'No file leaves your device.',
      tabConv: 'Convert', tabCut: 'Cut', qHigh: 'High', qMid: 'Medium', qLow: 'Low', rKeep: 'Original',
      goConv: 'Convert file', goCut: 'Cut clip', goConvN: (n) => `Convert ${n} files`, goCutN: (n) => `Cut ${n} files`,
      cancel: 'Cancel', log: 'Technical details', done: 'Ready', zip: 'Download all (.zip)', close: 'Close',
      queued: 'queued', running: 'converting…', cutting: 'cutting…', ready: 'ready', error: 'error',
      engineDl: (p) => `Downloading the engine: ${p}%`, engineBoot: 'Starting the engine…', engineReady: 'Engine ready.',
      fileOf: (i, n) => `File ${i} of ${n}`, finished: (s) => `Done in ${s} s.`, finishedN: (ok, n, s) => `${ok} of ${n} ready in ${s} s.`,
      cancelledMsg: 'Cancelled.', failed: (m) => `It did not work: ${m}`, noFile: 'Choose at least one file.',
      badTime: 'Check the times: the start must come before the end.', needEnd: 'Pick the end of the clip.',
      tooBig: (mb) => `One of these files is ${mb}. Above 700 MB the browser can run out of memory.`,
      meta: (mb, d) => `${mb}${d ? ' · ' + d : ''}`, out: 'output name', download: 'Download', add: 'Add',
      pre: 'before', suf: 'after', renameAll: 'Rename', files: (n) => `${n} file${n > 1 ? 's' : ''}`,
    },
  };
  let lang = localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt';
  const t = (k) => I18N[lang][k];
  const S = { files: [], cur: 0, mode: 'conv', fmt: 'mp4', q: 'media', sz: '0', ffmpeg: null, loading: null, running: false, cancelled: false, start: 0, end: 0 };

  const size = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
  const clock = (s) => {
    if (!isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };
  const ffTime = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = (s % 60).toFixed(3);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${sec.padStart(6, '0')}`;
  };
  const extOf = (n) => (n.includes('.') ? n.slice(n.lastIndexOf('.') + 1).toLowerCase() : '');
  const stemOf = (n) => (n.includes('.') ? n.slice(0, n.lastIndexOf('.')) : n);
  const withExt = (name, ext) => `${stemOf(name) || 'arquivo'}.${ext}`;
  const isAudio = (f) => (f.type || '').startsWith('audio') || /\.(mp3|wav|m4a|ogg|flac|opus|aac)$/i.test(f.name);
  const MIME = { mp4: 'video/mp4', webm: 'video/webm', gif: 'image/gif', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', mov: 'video/quicktime', mkv: 'video/x-matroska' };
  const mimeFor = (e) => MIME[e] || 'application/octet-stream';

  const cur = () => S.files[S.cur];
  const dur = () => Math.max(0.1, ...S.files.map((f) => f.duration || 0));

  function fail(msg) { const e = $('#err'); e.textContent = msg; e.hidden = false; }
  function clearFail() { $('#err').hidden = true; }
  function setProgress(p) {
    const pct = Math.max(0, Math.min(100, Math.round(p * 100)));
    $('#fill').style.width = pct + '%';
  }
  function log(line) {
    const el = $('#log');
    const next = el.textContent + line + '\n';
    el.textContent = next.length > 8000 ? next.slice(-8000) : next;
  }
  function status(msg) { $('#st').textContent = msg; }

  // ---------- palco ----------
  function pintaPalco() {
    const f = cur();
    const pv = $('#pv'), pa = $('#pa');
    if (!f) {
      $('#empty').hidden = false; $('#stageTop').hidden = true; $('#film').hidden = true;
      pv.hidden = true; pa.hidden = true; pv.removeAttribute('src'); pa.removeAttribute('src');
      $('#timeline').hidden = true;
      return;
    }
    $('#empty').hidden = true; $('#stageTop').hidden = false;
    $('#fname').textContent = f.file.name;
    $('#fmeta').textContent = t('meta')(size(f.file.size), f.duration ? clock(f.duration) : '');
    if (isAudio(f.file)) {
      pv.hidden = true; pv.removeAttribute('src');
      pa.hidden = false; pa.src = f.url;
    } else {
      pa.hidden = true; pa.removeAttribute('src');
      pv.hidden = false; pv.src = f.url;
    }
    // tira de arquivos
    const film = $('#film');
    film.hidden = S.files.length < 2;
    film.textContent = '';
    S.files.forEach((x, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'film-i' + (i === S.cur ? ' on' : '');
      b.textContent = `${i + 1} · ${x.file.name}`;
      b.setAttribute('aria-pressed', String(i === S.cur));
      b.addEventListener('click', () => { S.cur = i; pintaPalco(); pintaTrilha(); });
      film.appendChild(b);
    });
    $('#timeline').hidden = S.mode !== 'cut';
    pintaTrilha();
    sincronizaCta();
  }

  function pintaTrilha() {
    const d = dur();
    const a = Math.min(S.start, d), b = Math.min(S.end || d, d);
    $('#thumbA').style.left = (a / d) * 100 + '%';
    $('#thumbB').style.left = (b / d) * 100 + '%';
    $('#tlFill').style.left = (a / d) * 100 + '%';
    $('#tlFill').style.width = Math.max(0, ((b - a) / d) * 100) + '%';
    $('#startLab').textContent = clock(a);
    $('#endLab').textContent = clock(b);
  }

  // ---------- arquivos ----------
  function extFor(file) {
    if (S.mode === 'cut') {
      const escolhido = $('#cutFormat') ? $('#cutFormat').value : 'same';
      if (escolhido && escolhido !== 'same') return escolhido;
      return extOf(file.name) || 'mp4';
    }
    return S.fmt;
  }
  function nomes() {
    const seen = new Set();
    for (const f of S.files) {
      const ext = extFor(f.file);
      const base = stemOf(f.outName || f.file.name) || 'arquivo';
      let name = `${base}.${ext}`;
      let n = 1;
      while (seen.has(name.toLowerCase())) { n += 1; name = `${base}-${n}.${ext}`; }
      seen.add(name.toLowerCase());
      f.outName = name;
    }
  }
  function targetExt() {
    if (S.mode === 'cut') {
      const escolhido = $('#cutFormat') ? $('#cutFormat').value : 'same';
      if (escolhido && escolhido !== 'same') return escolhido;
      return cur() ? (extOf(cur().file.name) || 'mp4') : 'mp4';
    }
    return S.fmt;
  }
  function addFiles(list) {
    clearFail();
    let added = 0;
    for (const file of list) {
      if (S.files.some((f) => f.file.name === file.name && f.file.size === file.size)) continue;
      const item = { file, url: URL.createObjectURL(file), duration: 0, outName: '', state: 'queued', msg: '', bytes: null, outSize: 0 };
      S.files.push(item);
      added += 1;
      if (file.size > 700 * 1048576) fail(t('tooBig')(size(file.size)));
      const probe = document.createElement(isAudio(file) ? 'audio' : 'video');
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        if (isFinite(probe.duration)) {
          item.duration = probe.duration;
          if (!S.end && item === S.files[0]) { S.end = probe.duration; }
          nomes(); pintaPalco();
        }
      };
      probe.src = item.url;
    }
    if (added && !cur()) S.cur = 0;
    nomes(); pintaPalco(); sincronizaCta();
  }

  // ---------- modo e chips ----------
  function setMode(m) {
    S.mode = m;
    $('#tab-conv').setAttribute('aria-selected', String(m === 'conv'));
    $('#tab-cut').setAttribute('aria-selected', String(m === 'cut'));
    $('#timeline').hidden = m !== 'cut';
    $('#fmtChips').style.display = m === 'cut' ? 'none' : '';
    $('#optChips').style.display = m === 'cut' ? 'none' : '';
    nomes(); sincronizaCta(); pintaTrilha();
  }
  $('#tab-conv').addEventListener('click', () => setMode('conv'));
  $('#tab-cut').addEventListener('click', () => setMode('cut'));

  const marcar = (sel, attr, valor) => { for (const b of document.querySelectorAll(`${sel} .chip`)) b.setAttribute('aria-pressed', String(b.dataset[attr] === valor)); };
  for (const b of document.querySelectorAll('#fmtChips .chip')) b.addEventListener('click', () => { S.fmt = b.dataset.fmt; marcar('#fmtChips', 'fmt', S.fmt); nomes(); });
  for (const b of document.querySelectorAll('#optChips .chip')) b.addEventListener('click', () => {
    if (b.dataset.q) { S.q = b.dataset.q; marcar('#optChips', 'q', S.q); }
    if (b.dataset.sz) { S.sz = b.dataset.sz; marcar('#optChips', 'sz', S.sz); }
  });

  function sincronizaCta() {
    const n = S.files.length;
    const go = $('#go');
    go.textContent = S.mode === 'cut' ? (n > 1 ? t('goCutN')(n) : t('goCut')) : (n > 1 ? t('goConvN')(n) : t('goConv'));
    go.disabled = S.running || n === 0;
  }

  // ---------- trilha ----------
  const razao = (clientX) => {
    const r = $('#tlTrack').getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
  };
  function definir(qual, segundos) {
    const d = dur();
    if (qual === 'a') S.start = Math.max(0, Math.min(segundos, (S.end || d) - 0.2));
    else S.end = Math.min(d, Math.max(segundos, S.start + 0.2));
    pintaTrilha(); nomes();
  }
  let arrastando = null;
  for (const id of ['#thumbA', '#thumbB']) {
    const el = $(id);
    const qual = id === '#thumbA' ? 'a' : 'b';
    el.addEventListener('pointerdown', (e) => { arrastando = qual; try { el.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
    el.addEventListener('pointermove', (e) => { if (arrastando === qual) definir(qual, razao(e.clientX) * dur()); });
    el.addEventListener('pointerup', (e) => { arrastando = null; try { el.releasePointerCapture(e.pointerId); } catch (_) {} });
    el.addEventListener('keydown', (e) => {
      const passo = e.shiftKey ? 5 : 1;
      const atual = qual === 'a' ? S.start : (S.end || dur());
      if (e.key === 'ArrowLeft') { definir(qual, atual - passo); e.preventDefault(); }
      if (e.key === 'ArrowRight') { definir(qual, atual + passo); e.preventDefault(); }
    });
  }
  $('#tlTrack').addEventListener('pointerdown', (e) => {
    if (e.target.classList.contains('tl-thumb')) return;
    const x = razao(e.clientX) * dur();
    definir(Math.abs(x - S.start) <= Math.abs(x - (S.end || dur())) ? 'a' : 'b', x);
  });

  // ---------- motor ----------
  async function loadEngine() {
    if (S.ffmpeg) return S.ffmpeg;
    if (S.loading) return S.loading;
    S.loading = (async () => {
      const ff = new FFmpeg();
      ff.on('log', ({ message }) => log(message));
      ff.on('progress', ({ progress }) => { if (S.running && isFinite(progress) && progress > 0) setProgress(Math.min(progress, 0.99)); });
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
          status(t('engineDl')(Math.round((got / total) * 100)));
        }
        return URL.createObjectURL(new Blob(chunks, { type }));
      };
      status(t('engineDl')(0));
      const coreURL = new URL('core/ffmpeg-core.js', location.href).href;
      let wasmURL = new URL('core/ffmpeg-core.wasm', location.href).href;
      try { wasmURL = await grab(wasmURL, 'application/wasm'); } catch (_) {}
      status(t('engineBoot'));
      await ff.load({ coreURL, wasmURL, classWorkerURL: workerURL });
      S.ffmpeg = ff;
      return ff;
    })().catch((e) => { S.loading = null; throw e; });
    return S.loading;
  }

  // ---------- argumentos ----------
  const CRF = { alta: '20', media: '24', baixa: '30' };
  function convArgs(input, out) {
    const f = S.fmt, q = S.q, sz = S.sz;
    const a = ['-i', input];
    const scale = sz !== '0' ? ['-vf', `scale=-2:${sz}:flags=lanczos`] : [];
    if (f === 'mp4') return [...a, ...scale, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', CRF[q], '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', q === 'alta' ? '192k' : q === 'baixa' ? '96k' : '128k', '-movflags', '+faststart', out];
    if (f === 'webm') return [...a, ...scale, '-c:v', 'libvpx-vp9', '-crf', q === 'alta' ? '28' : q === 'baixa' ? '40' : '34', '-b:v', '0', '-c:a', 'libopus', '-b:a', '96k', out];
    if (f === 'gif') return [...a, '-vf', 'fps=12,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse', '-loop', '0', out];
    if (f === 'mp3') return [...a, '-vn', '-c:a', 'libmp3lame', '-q:a', q === 'alta' ? '0' : q === 'baixa' ? '6' : '3', out];
    if (f === 'm4a') return [...a, '-vn', '-c:a', 'aac', '-b:a', q === 'alta' ? '192k' : '128k', out];
    if (f === 'wav') return [...a, '-vn', '-c:a', 'pcm_s16le', out];
    if (f === 'ogg') return [...a, '-vn', '-c:a', 'libvorbis', '-q:a', q === 'alta' ? '7' : q === 'baixa' ? '3' : '5', out];
    return [...a, out];
  }
  function cutArgs(input, out, a, b) {
    const seek = ['-ss', ffTime(a), '-to', ffTime(b), '-i', input];
    const ext = extOf(out), src = extOf(input);
    if (ext === src) return [...seek, '-c', 'copy', '-avoid_negative_ts', 'make_zero', out];
    if (ext === 'mp3') return [...seek, '-vn', '-c:a', 'libmp3lame', '-q:a', '3', out];
    if (ext === 'wav') return [...seek, '-vn', '-c:a', 'pcm_s16le', out];
    return [...seek, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', out];
  }

  // ---------- rodar ----------
  async function run() {
    if (S.running) return;
    clearFail();
    if (!S.files.length) { fail(t('noFile')); return; }
    const cut = S.mode === 'cut';
    if (cut && (!isFinite(S.end) || S.end <= S.start)) { fail(t('needEnd')); return; }
    S.running = true; S.cancelled = false;
    $('#prog').hidden = false; $('#cancel').hidden = false;
    $('#log').textContent = '';
    setProgress(0);
    sincronizaCta();
    const started = Date.now();
    let ok = 0;
    nomes();
    try {
      const ff = await loadEngine();
      status(t('engineReady'));
      for (let i = 0; i < S.files.length; i++) {
        if (S.cancelled) break;
        const item = S.files[i];
        item.state = cut ? 'cutting' : 'running';
        status(`${t('fileOf')(i + 1, S.files.length)} · ${item.file.name}`);
        try {
          const inName = `entrada-${i}.${extOf(item.file.name) || 'bin'}`;
          const outName = `saida-${i}.${extFor(item.file)}`;
          await ff.writeFile(inName, new Uint8Array(await item.file.arrayBuffer()));
          const args = cut ? cutArgs(inName, outName, S.start, Math.min(S.end, item.duration || S.end)) : convArgs(inName, outName);
          const code = await ff.exec(args);
          if (code !== 0) throw new Error(`ffmpeg ${code}`);
          const data = await ff.readFile(outName);
          try { await ff.deleteFile(inName); await ff.deleteFile(outName); } catch (_) {}
          const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
          item.bytes = bytes; item.outSize = bytes.length; item.state = 'ready'; ok += 1;
        } catch (e) {
          item.state = S.cancelled ? 'cancelled' : 'error';
          item.msg = String((e && e.message) || e);
          log(`${item.file.name}: ${item.msg}`);
        }
        setProgress((i + 1) / S.files.length);
      }
      setProgress(1);
      const secs = ((Date.now() - started) / 1000).toFixed(1);
      status(S.cancelled ? t('cancelledMsg') : (S.files.length > 1 ? t('finishedN')(ok, S.files.length, secs) : t('finished')(secs)));
      if (ok) abreResultados();
    } catch (e) {
      const msg = String((e && e.message) || e);
      status(S.cancelled ? t('cancelledMsg') : t('failed')(msg));
      log(msg);
    } finally {
      S.running = false;
      $('#cancel').hidden = true;
      sincronizaCta();
    }
  }

  // ---------- resultados ----------
  function abreResultados() {
    const box = $('#results');
    box.textContent = '';
    const prontos = S.files.filter((f) => f.state === 'ready');
    for (const f of prontos) {
      const li = document.createElement('li');
      li.className = 'res';
      const input = document.createElement('input');
      input.type = 'text';
      input.value = f.outName;
      input.setAttribute('aria-label', t('out'));
      input.addEventListener('input', () => { f.outName = input.value; a.href = URL.createObjectURL(new Blob([f.bytes], { type: mimeFor(extOf(f.outName)) })); a.download = f.outName; });
      const meta = document.createElement('span');
      meta.className = 'mono res-m';
      meta.textContent = size(f.outSize);
      const a = document.createElement('a');
      a.className = 'dl';
      a.textContent = t('download');
      a.download = f.outName;
      a.href = URL.createObjectURL(new Blob([f.bytes], { type: mimeFor(extOf(f.outName)) }));
      li.append(input, meta, a);
      box.appendChild(li);
    }
    $('#zip').hidden = prontos.length < 2;
    $('#sheet').hidden = false;
  }
  $('#sheetClose').addEventListener('click', () => { $('#sheet').hidden = true; });
  $('#zip').addEventListener('click', () => {
    const prontos = S.files.filter((f) => f.state === 'ready');
    if (!prontos.length) return;
    const entries = {};
    const used = new Set();
    for (const f of prontos) {
      let name = f.outName || 'arquivo';
      let n = 1;
      while (used.has(name)) { name = `${stemOf(f.outName)}-${n++}.${extOf(f.outName) || 'bin'}`; }
      used.add(name);
      entries[name] = f.bytes;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' }));
    a.download = `vulcao-${prontos.length}-arquivos.zip`;
    a.click();
  });

  // ---------- eventos ----------
  for (const id of ['#file', '#file2']) {
    const el = $(id);
    if (el) el.addEventListener('change', (e) => { addFiles([...(e.target.files || [])]); e.target.value = ''; });
  }
  const palco = $('#stage');
  ['dragenter', 'dragover'].forEach((ev) => palco.addEventListener(ev, (e) => { e.preventDefault(); palco.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => palco.addEventListener(ev, (e) => { e.preventDefault(); palco.classList.remove('over'); }));
  palco.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files; if (f && f.length) addFiles([...f]); });
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin) return;
    const d = e.data;
    if (d && d.tipo === 'vo-arquivo' && d.file) addFiles([d.file]);
  });
  $('#clear').addEventListener('click', () => {
    for (const f of S.files) URL.revokeObjectURL(f.url);
    S.files = []; S.cur = 0; S.start = 0; S.end = 0;
    $('#sheet').hidden = true; $('#prog').hidden = true;
    clearFail(); pintaPalco(); sincronizaCta();
  });
  $('#cancel').addEventListener('click', () => {
    S.cancelled = true;
    if (S.ffmpeg) { try { S.ffmpeg.terminate(); } catch (_) {} }
    S.ffmpeg = null; S.loading = null;
  });
  $('#go').addEventListener('click', run);

  // ---------- idioma ----------
  function setLang(l) {
    lang = l;
    localStorage.setItem('vo-tool-lang', l);
    document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
    $('#lang').textContent = l === 'en' ? 'PT' : 'EN';
    for (const el of document.querySelectorAll('[data-i18n]')) {
      const v = I18N[l][el.dataset.i18n];
      if (typeof v === 'string') el.textContent = v;
    }
    pintaPalco(); sincronizaCta();
  }
  $('#lang').addEventListener('click', () => setLang(lang === 'pt' ? 'en' : 'pt'));

  // ---------- rolagem das linhas de chips ----------
  // A linha de formatos rola na horizontal. A faixa na borda direita avisa
  // que ainda há formato fora do quadro (o W do WAV cortado, por exemplo).
  function marcaRolagem() {
    for (const el of document.querySelectorAll('.chips-scroll')) {
      const mais =
        el.scrollWidth - el.clientWidth > 2 &&
        el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      el.classList.toggle('mais', mais);
    }
  }
  for (const el of document.querySelectorAll('.chips-scroll')) {
    el.addEventListener('scroll', marcaRolagem, { passive: true });
  }
  window.addEventListener('resize', marcaRolagem);

  pintaPalco();
  sincronizaCta();
  setLang(lang);
  marcaRolagem();
  montarTema();
})();
