/* Converter e cortar · ffmpeg.wasm, todo no navegador.
   Um arquivo ou vários: cada um vira uma linha com nome de saída editável.
   Nada é enviado: os arquivos são lidos na memória e voltam como download. */
import { FFmpeg } from '@ffmpeg/ffmpeg';
import workerURL from './ffworker/worker.js?worker&url';
import { zipSync } from 'fflate';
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
      lede: 'Vídeo e áudio, convertidos e cortados dentro do navegador, um arquivo ou vários de uma vez. Nada sai do seu aparelho.',
      src: '1 · Arquivos', choose: 'Escolher vídeos ou áudios', dropHint: 'ou arraste os arquivos aqui. Pode escolher vários de uma vez.',
      prefix: 'Antes do nome', suffix: 'Depois do nome', applyRename: 'Renomear todos',
      what: '2 · O que fazer', tabConv: 'Converter', tabCut: 'Cortar',
      format: 'Formato de saída', quality: 'Qualidade', qHigh: 'Alta', qMid: 'Média', qLow: 'Baixa (arquivo menor)',
      res: 'Tamanho', rKeep: 'Manter o original', from: 'Começo', to: 'Fim', fast: 'Rápido, sem recodificar',
      cutHint: 'O mesmo corte vale para todos os arquivos. Sem recodificar é quase instantâneo, mas o corte cai no quadro-chave mais próximo. Desmarque para cortar no ponto exato (mais lento).',
      cutFormat: 'Formato do trecho', sameAsIn: 'O mesmo do arquivo',
      goConv: 'Converter arquivo', goCut: 'Cortar trecho', goConvN: (n) => `Converter ${n} arquivos`, goCutN: (n) => `Cortar ${n} arquivos`,
      cancel: 'Cancelar', engine: 'Na primeira vez o navegador baixa o motor de conversão (cerca de 31 MB). Ele fica guardado no aparelho e serve para as próximas vezes.',
      working: '3 · Andamento', log: 'Detalhes técnicos', done: '4 · Pronto', zip: 'Baixar todos (.zip)', built: 'Feito com',
      out: 'saída', remove: 'tirar', download: 'Baixar',
      queued: 'na fila', running: 'convertendo…', cutting: 'cortando…', ready: 'pronto', error: 'erro', cancelled: 'cancelado',
      engineDl: (p) => `Baixando o motor de conversão: ${p}%`,
      engineBoot: 'Preparando o motor…', engineReady: 'Motor pronto.',
      fileOf: (i, n) => `Arquivo ${i} de ${n}`,
      finished: (s) => `Pronto em ${s} s.`, finishedN: (ok, total, s) => `${ok} de ${total} prontos em ${s} s.`,
      cancelledMsg: 'Cancelado.', failed: (m) => `Não deu certo: ${m}`,
      noFile: 'Escolha pelo menos um arquivo.', badTime: 'Confira os tempos: o começo precisa ser antes do fim.',
      needEnd: 'Preencha o fim do trecho.',
      tooBig: (mb) => `Um destes arquivos tem ${mb}. Acima de 700 MB o navegador pode ficar sem memória.`,
      meta: (mb, d) => `${mb}${d ? ' · ' + d : ''}`,
      total: (n) => `${n} arquivo${n > 1 ? 's' : ''}`,
    },
    en: {
      lede: 'Video and audio, converted and cut inside the browser, one file or several at once. Nothing leaves your device.',
      src: '1 · Files', choose: 'Choose videos or audio files', dropHint: 'or drop the files here. You can pick several at once.',
      prefix: 'Before the name', suffix: 'After the name', applyRename: 'Rename all',
      what: '2 · What to do', tabConv: 'Convert', tabCut: 'Cut',
      format: 'Output format', quality: 'Quality', qHigh: 'High', qMid: 'Medium', qLow: 'Low (smaller file)',
      res: 'Size', rKeep: 'Keep the original', from: 'Start', to: 'End', fast: 'Fast, no re-encoding',
      cutHint: 'The same cut applies to every file. Without re-encoding it is almost instant, but the cut lands on the nearest keyframe. Uncheck to cut at the exact point (slower).',
      cutFormat: 'Clip format', sameAsIn: 'Same as the file',
      goConv: 'Convert file', goCut: 'Cut clip', goConvN: (n) => `Convert ${n} files`, goCutN: (n) => `Cut ${n} files`,
      cancel: 'Cancel', engine: 'The first time, the browser downloads the conversion engine (about 31 MB). It stays on the device for next time.',
      working: '3 · Progress', log: 'Technical details', done: '4 · Ready', zip: 'Download all (.zip)', built: 'Built with',
      out: 'output', remove: 'remove', download: 'Download',
      queued: 'queued', running: 'converting…', cutting: 'cutting…', ready: 'ready', error: 'error', cancelled: 'cancelled',
      engineDl: (p) => `Downloading the conversion engine: ${p}%`,
      engineBoot: 'Starting the engine…', engineReady: 'Engine ready.',
      fileOf: (i, n) => `File ${i} of ${n}`,
      finished: (s) => `Done in ${s} s.`, finishedN: (ok, total, s) => `${ok} of ${total} ready in ${s} s.`,
      cancelledMsg: 'Cancelled.', failed: (m) => `It did not work: ${m}`,
      noFile: 'Choose at least one file.', badTime: 'Check the times: the start must come before the end.',
      needEnd: 'Fill in the end of the clip.',
      tooBig: (mb) => `One of these files is ${mb}. Above 700 MB the browser can run out of memory.`,
      meta: (mb, d) => `${mb}${d ? ' · ' + d : ''}`,
      total: (n) => `${n} file${n > 1 ? 's' : ''}`,
    },
  };
  let lang = localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt';
  const t = (k) => I18N[lang][k];

  const S = { files: [], mode: 'conv', fmt: 'mp4', q: 'media', sz: '0', ffmpeg: null, loading: null, running: false, cancelled: false, statusKey: '', statusArg: '' };

  const size = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
  const clock = (s) => {
    if (!isFinite(s) || s <= 0) return '';
    const m = Math.floor(s / 60), sec = Math.round(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };
  const parseTime = (v) => {
    const s = String(v || '').trim().replace(',', '.');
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
  const extOf = (n) => (n.includes('.') ? n.slice(n.lastIndexOf('.') + 1).toLowerCase() : '');
  const stemOf = (n) => (n.includes('.') ? n.slice(0, n.lastIndexOf('.')) : n);
  const withExt = (name, ext) => `${stemOf(name) || 'arquivo'}.${ext}`;
  // nomes de saída únicos: dois arquivos com o mesmo nome não podem gerar o mesmo download
  function uniqueNames() {
    const seen = new Set();
    for (const f of S.files) {
      const ext = extOf(f.outName) || targetExt();
      const base = stemOf(f.outName) || stemOf(f.file.name) || 'arquivo';
      let name = `${base}.${ext}`;
      let n = 1;
      while (seen.has(name.toLowerCase())) { n += 1; name = `${base}-${n}.${ext}`; }
      seen.add(name.toLowerCase());
      f.outName = name;
    }
  }

  function status(key, arg) {
    S.statusKey = key; S.statusArg = arg;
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
  function fail(msg) { const el = $('#err'); el.textContent = msg; el.hidden = false; }
  function clearFail() { $('#err').hidden = true; }

  // ---------- lista ----------
  function targetExt() {
    if (S.mode === 'cut') {
      const chosen = $('#cutFormat').value;
      if (chosen !== 'same') return chosen;
      return S.files[0] ? extOf(S.files[0].file.name) || 'mp4' : 'mp4';
    }
    return S.fmt;
  }
  function defaultOut(f) {
    const ext = S.mode === 'cut' ? (($('#cutFormat').value === 'same') ? (extOf(f.file.name) || 'mp4') : $('#cutFormat').value) : S.fmt;
    const stem = stemOf(f.file.name) || 'arquivo';
    if (S.mode === 'cut') {
      const a = parseTime($('#start').value), b = parseTime($('#end').value);
      if (isFinite(a) && isFinite(b) && b > a) return `${stem}-${Math.round(a)}s-${Math.round(b)}s.${ext}`;
    }
    return `${stem}.${ext}`;
  }
  function render() {
    const ul = $('#files');
    ul.textContent = '';
    for (const f of S.files) {
      const li = document.createElement('li');
      li.className = 'frow';
      li.dataset.id = f.id;

      const left = document.createElement('div');
      left.className = 'frow-l';
      const name = document.createElement('p');
      name.className = 'frow-name';
      name.textContent = f.file.name;
      const meta = document.createElement('p');
      meta.className = 'mono frow-meta';
      meta.textContent = I18N[lang].meta(size(f.file.size), clock(f.duration));
      left.append(name, meta);

      const out = document.createElement('label');
      out.className = 'frow-out';
      const outLabel = document.createElement('span');
      outLabel.textContent = I18N[lang].out;
      const input = document.createElement('input');
      input.type = 'text';
      input.value = f.outName;
      input.setAttribute('aria-label', `${I18N[lang].out}: ${f.file.name}`);
      input.addEventListener('input', () => { f.outName = input.value; f.touched = true; });
      out.append(outLabel, input);

      const state = document.createElement('span');
      state.className = 'mono frow-st';
      state.textContent = I18N[lang][f.state] || f.state;
      if (f.state === 'error') state.title = f.msg || '';

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'frow-x';
      rm.setAttribute('aria-label', I18N[lang].remove);
      rm.textContent = '×';
      rm.addEventListener('click', () => { S.files = S.files.filter((x) => x.id !== f.id); render(); syncGo(); });

      li.append(left, out, state, rm);
      ul.appendChild(li);
    }
    $('#rename').hidden = S.files.length === 0;
    syncGo();
  }
  function syncGo() {
    const n = S.files.length;
    const go = $('#go');
    go.textContent = S.mode === 'cut' ? (n > 1 ? t('goCutN')(n) : t('goCut')) : (n > 1 ? t('goConvN')(n) : t('goConv'));
    go.disabled = S.running;
  }

  function addFiles(list) {
    clearFail();
    const known = new Set(S.files.map((f) => f.file.name + f.file.size));
    for (const file of list) {
      if (known.has(file.name + file.size)) continue;
      const item = { id: `f${Date.now()}${Math.random().toString(36).slice(2, 7)}`, file, duration: 0, outName: '', state: 'queued', msg: '', touched: false };
      item.outName = defaultOut(item);
      S.files.push(item);
      if (file.size > 700 * 1048576) fail(I18N[lang].tooBig(size(file.size)));
      const url = URL.createObjectURL(file);
      const probe = document.createElement(file.type.startsWith('audio') ? 'audio' : 'video');
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        if (isFinite(probe.duration)) {
          item.duration = probe.duration;
          if (!item.touched) item.outName = defaultOut(item);
          if (!$('#end').value && S.files[0] === item) $('#end').value = clock(item.duration);
          render();
        }
        URL.revokeObjectURL(url);
      };
      probe.onerror = () => URL.revokeObjectURL(url);
      probe.src = url;
    }
    uniqueNames();
    render();
    pintarTrilha();
  }

  $('#file').addEventListener('change', (e) => { addFiles([...(e.target.files || [])]); e.target.value = ''; });
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files; if (f && f.length) addFiles([...f]); });

  // ---------- renomear em lote ----------
  $('#applyRename').addEventListener('click', () => {
    const pre = $('#prefix').value.trim();
    const suf = $('#suffix').value.trim();
    for (const f of S.files) {
      const ext = extOf(f.outName) || targetExt();
      f.outName = `${pre}${stemOf(f.file.name)}${suf}.${ext}`;
      f.touched = true;
    }
    render();
  });

  // ---------- modo ----------
  function setMode(m) {
    S.mode = m;
    $('#tab-conv').setAttribute('aria-selected', String(m === 'conv'));
    $('#tab-cut').setAttribute('aria-selected', String(m === 'cut'));
    $('#p-conv').hidden = m !== 'conv';
    $('#p-cut').hidden = m !== 'cut';
    for (const f of S.files) if (!f.touched) f.outName = defaultOut(f);
    uniqueNames();
    render();
  }
  $('#tab-conv').addEventListener('click', () => setMode('conv'));
  $('#tab-cut').addEventListener('click', () => setMode('cut'));

  const AUDIO_FORMATS = ['mp3', 'm4a', 'wav', 'ogg'];
  function syncFormatFields() {
    const f = S.fmt;
    const video = !AUDIO_FORMATS.includes(f);
    $('#qRow').hidden = f === 'wav' || f === 'gif';
    $('#sRow').hidden = !video;
    if (S.mode === 'conv') {
      const ext = targetExt();
      for (const x of S.files) x.outName = withExt(x.outName || x.file.name, ext);
      uniqueNames();
      render();
    }
  }

  $('#cutFormat').addEventListener('change', () => {
    if (S.mode === 'cut') {
      const ext = targetExt();
      for (const x of S.files) x.outName = withExt(x.outName || x.file.name, ext);
      uniqueNames();
      render();
    }
  });

  // ---------- chips e trilha ----------
  function marcar(sel, attr, valor) {
    for (const b of document.querySelectorAll(sel + ' .chip')) b.setAttribute('aria-pressed', String(b.dataset[attr] === valor));
  }
  for (const b of document.querySelectorAll('#fmtChips .chip')) b.addEventListener('click', () => {
    S.fmt = b.dataset.fmt; marcar('#fmtChips', 'fmt', S.fmt); syncFormatFields();
    for (const x of S.files) x.outName = withExt(x.outName || x.file.name, targetExt());
    uniqueNames(); render();
  });
  for (const b of document.querySelectorAll('#qChips .chip')) b.addEventListener('click', () => { S.q = b.dataset.q; marcar('#qChips', 'q', S.q); });
  for (const b of document.querySelectorAll('#sChips .chip')) b.addEventListener('click', () => { S.sz = b.dataset.sz; marcar('#sChips', 'sz', S.sz); });

  const dur = () => Math.max(0.1, ...S.files.map((f) => f.duration || 0));
  function pintarTrilha() {
    const d = dur();
    const a = Math.min(parseTime($('#start').value) || 0, d);
    const b = Math.min(parseTime($('#end').value) || d, d);
    $('#startLab').textContent = clock(a);
    $('#endLab').textContent = clock(b);
    $('#rangeFill').style.left = ((a / d) * 100) + '%';
    $('#rangeFill').style.width = (Math.max(0, ((b - a) / d) * 100)) + '%';
  }
  $('#startR').addEventListener('input', (e) => {
    const d = dur();
    const a = (Number(e.target.value) / 1000) * d;
    const b = parseTime($('#end').value) || d;
    $('#start').value = clock(Math.max(0, Math.min(a, b - 0.2)));
    pintarTrilha();
  });
  $('#endR').addEventListener('input', (e) => {
    const d = dur();
    const b = (Number(e.target.value) / 1000) * d;
    const a = parseTime($('#start').value) || 0;
    $('#end').value = clock(Math.max(b, a + 0.2));
    pintarTrilha();
  });
  for (const id of ['#start', '#end']) $(id).addEventListener('input', pintarTrilha);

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
      S.ffmpeg = ff;
      return ff;
    })().catch((e) => { S.loading = null; throw e; });
    return S.loading;
  }

  // ---------- argumentos ----------
  const CRF = { alta: '20', media: '24', baixa: '30' };
  function convArgs(input, out) {
    const f = S.fmt;
    const q = S.q;
    const sz = S.sz;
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
  function cutArgs(input, out, start, end) {
    const seek = ['-ss', ffTime(start), '-to', ffTime(end), '-i', input];
    const ext = extOf(out);
    const srcExt = extOf(input);
    const fast = $('#fast').checked && ext === srcExt;
    if (fast) return [...seek, '-c', 'copy', '-avoid_negative_ts', 'make_zero', out];
    if (ext === 'mp3') return [...seek, '-vn', '-c:a', 'libmp3lame', '-q:a', '3', out];
    if (ext === 'wav') return [...seek, '-vn', '-c:a', 'pcm_s16le', out];
    return [...seek, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', out];
  }
  const MIME = { mp4: 'video/mp4', webm: 'video/webm', gif: 'image/gif', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', mov: 'video/quicktime', mkv: 'video/x-matroska' };
  const mimeFor = (e) => MIME[e] || 'application/octet-stream';

  // ---------- rodar ----------
  async function run() {
    if (S.running) return;
    clearFail();
    if (!S.files.length) { fail(t('noFile')); return; }
    const cut = S.mode === 'cut';
    let start = 0, end = 0;
    if (cut) {
      start = parseTime($('#start').value);
      end = parseTime($('#end').value);
      if (!isFinite(start) || start < 0) start = 0;
      if (!isFinite(end)) { fail(t('needEnd')); return; }
      if (end <= start) { fail(t('badTime')); return; }
    }

    const outExt = targetExt();
    for (const f of S.files) f.outName = withExt(f.outName || f.file.name, outExt);
    uniqueNames();
    render();

    S.running = true;
    S.cancelled = false;
    $('#run').hidden = false;
    $('#out').hidden = true;
    $('#results').textContent = '';
    $('#log').textContent = '';
    $('#cancel').hidden = false;
    setProgress(0);
    syncGo();
    const started = Date.now();
    let ok = 0;

    try {
      const ff = await loadEngine();
      status('engineReady');
      for (let i = 0; i < S.files.length; i++) {
        if (S.cancelled) break;
        const item = S.files[i];
        item.state = cut ? 'cutting' : 'running';
        render();
        $('#st').textContent = `${t('fileOf')(i + 1, S.files.length)} · ${item.file.name}`;
        try {
          const inName = `entrada-${i}.${extOf(item.file.name) || 'bin'}`;
          const outName = `saida-${i}.${outExt || 'mp4'}`;
          await ff.writeFile(inName, new Uint8Array(await item.file.arrayBuffer()));
          const args = cut ? cutArgs(inName, outName, start, Math.min(end, item.duration || end)) : convArgs(inName, outName);
          const code = await ff.exec(args);
          if (code !== 0) throw new Error(`ffmpeg ${code}`);
          const data = await ff.readFile(outName);
          try { await ff.deleteFile(inName); await ff.deleteFile(outName); } catch (_) {}
          const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
          item.bytes = bytes;
          item.outSize = bytes.length;
          item.state = 'ready';
          ok += 1;
        } catch (e) {
          item.state = S.cancelled ? 'cancelled' : 'error';
          item.msg = String((e && e.message) || e);
          log(`${item.file.name}: ${item.msg}`);
        }
        setProgress((i + 1) / S.files.length);
        render();
        showResults();
      }
      setProgress(1);
      const secs = ((Date.now() - started) / 1000).toFixed(1);
      if (S.cancelled) { S.statusKey = 'cancelledMsg'; S.statusArg = ''; $('#st').textContent = t('cancelledMsg'); }
      else if (S.files.length > 1) { S.statusKey = 'finishedN'; S.statusArg = [ok, S.files.length, secs]; $('#st').textContent = t('finishedN')(ok, S.files.length, secs); }
      else { S.statusKey = 'finished'; S.statusArg = secs; $('#st').textContent = t('finished')(secs); }
    } catch (e) {
      const msg = String((e && e.message) || e);
      if (S.cancelled) status('cancelledMsg');
      else { status('failed', msg); log(msg); }
    } finally {
      S.running = false;
      $('#cancel').hidden = true;
      syncGo();
    }
  }

  function showResults() {
    const done = S.files.filter((f) => f.state === 'ready');
    if (!done.length) return;
    const box = $('#results');
    box.textContent = '';
    for (const f of done) {
      const li = document.createElement('li');
      li.className = 'res';
      const name = document.createElement('p');
      name.className = 'res-n';
      name.textContent = f.outName;
      const meta = document.createElement('p');
      meta.className = 'mono res-m';
      meta.textContent = size(f.outSize);
      const a = document.createElement('a');
      a.className = 'dl';
      a.textContent = I18N[lang].download;
      a.download = f.outName;
      a.href = URL.createObjectURL(new Blob([f.bytes], { type: mimeFor(extOf(f.outName)) }));
      li.append(name, meta, a);
      box.appendChild(li);
    }
    $('#zip').hidden = done.length < 2;
    $('#out').hidden = false;
  }

  $('#zip').addEventListener('click', () => {
    const done = S.files.filter((f) => f.state === 'ready');
    if (!done.length) return;
    const entries = {};
    const used = new Set();
    for (const f of done) {
      let name = f.outName || 'arquivo';
      let n = 1;
      while (used.has(name)) { name = `${stemOf(f.outName)}-${n++}.${extOf(f.outName) || 'bin'}`; }
      used.add(name);
      entries[name] = f.bytes;
    }
    const zipped = zipSync(entries, { level: 0 });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([zipped], { type: 'application/zip' }));
    a.download = `vulcao-${done.length}-arquivos.zip`;
    a.click();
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
    for (const el of document.querySelectorAll('[data-i18n-opt]')) {
      const v = I18N[l][el.dataset.i18nOpt];
      if (typeof v === 'string') el.textContent = v;
    }
    render();
    if (S.statusKey) status(S.statusKey, S.statusArg);
    if (S.files.some((f) => f.state === 'ready')) showResults();
  }
  $('#lang').addEventListener('click', () => setLang(lang === 'pt' ? 'en' : 'pt'));

  syncFormatFields();
  render();
  setLang(lang);
  if (!document.documentElement.classList.contains('embed')) { montarTema(); montarHeader({ atual: '/ferramentas' }); }
})();
