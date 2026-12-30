// Timeline values are rounded to integer milliseconds at every edit boundary.
export const formats = { srt: 'SubRip (.srt)', vtt: 'WebVTT (.vtt)', ass: 'Advanced SubStation Alpha (.ass)', ssa: 'SubStation Alpha (.ssa)', ttml: 'TTML (.ttml)', sbv: 'YouTube SBV (.sbv)', sub: 'MicroDVD (.sub)' };
export const ms = (seconds) => Math.round(seconds * 1000);
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export function timestamp(seconds, separator = ',', digits = 3, padHours = true) {
  const scale = 10 ** digits;
  const n = Math.max(0, Math.round((Number(seconds) || 0) * scale));
  const whole = Math.floor(n / scale);
  return `${String(Math.floor(whole / 3600)).padStart(padHours ? 2 : 1, '0')}:${String(Math.floor(whole / 60) % 60).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}${separator}${String(n % scale).padStart(digits, '0')}`;
}
export function parseTime(s) {
  const value = String(s).trim();
  if (/^\d+(?:[.,]\d{1,3})?$/.test(value)) return Number(value.replace(',', '.'));
  const match = /^(?:(\d{1,3}):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?$/.exec(value);
  if (!match || +match[3] > 59 || (match[1] && +match[2] > 59)) return NaN;
  return +(match[1] || 0) * 3600 + +match[2] * 60 + +match[3] + +(match[4] || '').padEnd(3, '0') / 1000;
}
export function readSubtitleBytes(bytes, encoding = 'auto') {
  if (encoding !== 'auto') return new TextDecoder(encoding, { fatal: true }).decode(bytes);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le', { fatal: true }).decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be', { fatal: true }).decode(bytes);
  // Never silently substitute replacement characters or guess a legacy encoding.
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
const extension = (name) => /\.([^.]+)$/.exec(name || '')?.[1]?.toLowerCase();
export function cueStatistics(text, duration, locale = 'pt') {
  const clean = plainSubtitle(text);
  const count = (s) => typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter(locale).segment(s)].length : [...s].length;
  const lengths = clean.split('\n').map(count), chars = lengths.reduce((a, b) => a + b, 0);
  return { chars, lengths, cps: duration > 0 ? chars / duration : 0 };
}
export function plainSubtitle(text) {
  return text.replace(/<\/?(?:i|b|u|c(?:\.[^>\s]*)?)(?:\s[^>]*)?>/gi, '').replace(/<v [^>]*>|<\/v>/gi, '').replace(/<\d[\d:.]*>/g, '').replace(/\{\\[^}]*\}/g, '').replace(/&(?:amp|lt|gt|quot|apos|nbsp);/g, (s) => ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&nbsp;':'\u00a0'})[s]);
}
export function visualLines(text, limit = 42, locale = 'pt') {
  const stats = cueStatistics(text, 0, locale);
  if (stats.lengths.every((len) => len <= limit) && stats.lengths.length < 3) return text;
  const tokens = text.trim().split(/\s+/);
  if (tokens.length < 2) return text;
  const candidates = tokens.slice(1).map((_, i) => {
    const halves = [tokens.slice(0, i + 1).join(' '), tokens.slice(i + 1).join(' ')];
    const [a, b] = halves.map((line) => cueStatistics(line, 0, locale).chars);
    return { halves, score: Math.abs(a - b) + 10 * Math.max(0, Math.max(a, b) - limit) + (/[,:;.?!]$/.test(halves[0]) ? -4 : 0) };
  });
  return candidates.sort((a, b) => a.score - b.score)[0].halves.join('\n');
}
export function timing(start, end, duration = Infinity) {
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || ms(end) <= ms(start) || ms(end) > ms(duration)) return null;
  return { start: ms(start) / 1000, end: ms(end) / 1000 };
}
export function activeCue(cues, at) {
  // Playback does not alter the user-selected row; overlapping cues may coexist.
  return cues.filter((cue) => cue.start <= at && at < cue.end);
}
export function subtitleIssues(cues, maxCps = 20, maxLine = 42, locale = 'pt') {
  const found = new Map();
  let previous = null;
  for (const cue of [...cues].sort((a, b) => a.start - b.start)) {
    const row = [], delta = cue.end - cue.start, stats = cueStatistics(cue.text, delta, locale);
    if (!cue.text.trim()) row.push('empty');
    if (delta < .9) row.push('short');
    if (delta > 7) row.push('long');
    if (stats.lengths.some((n) => n > maxLine)) row.push('line');
    if (stats.lengths.length > 2) row.push('lines');
    if (stats.cps > maxCps) row.push('cps');
    if (previous && previous.end > cue.start) {
      row.push('overlap');
      if (!found.get(previous.id).includes('overlap')) found.get(previous.id).push('overlap');
    }
    found.set(cue.id, row);
    if (!previous || cue.end > previous.end) previous = cue;
  }
  return found;
}
function xmlEscape(s) { return s.replace(/[&<>"']/g, (c) => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'})[c]); }
function ssaFields(line) { return line.replace(/^\w+:\s*/,'').split(',').map((s)=>s.trim().toLowerCase()); }
export function parseSubtitles(raw, filename = '', opts = {}) {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const ext = extension(filename);
  const format = /^WEBVTT(?:\s|$)/.test(text) ? 'vtt' : /^\s*\[Script Info\]/i.test(text) ? (ext === 'ssa' || /ScriptType:\s*v4\.00\s*$/im.test(text) ? 'ssa' : 'ass') : /<(?:\w+:)?tt(?:\s|>)/i.test(text) ? 'ttml' : /^\{\d+\}\{\d+\}/m.test(text) ? 'sub' : /^\d{1,3}:\d{2}:\d{2}\.\d+,\d{1,3}:\d{2}:\d{2}\.\d+\s*$/m.test(text) ? 'sbv' : 'srt';
  if (ext && ![...Object.keys(formats), 'xml', 'dfxp'].includes(ext)) throw Error('format');
  const cues = [], warnings = new Set(), metadata = {};
  let invalid = 0;
  function add(start, end, caption, extra = {}) {
    const bounds = timing(start, end);
    if (!bounds) { invalid++; return; }
    if (cues.length >= 10000) throw Error('count');
    cues.push({ ...bounds, text: caption, ...extra });
  }
  if (format === 'vtt' || format === 'srt' || format === 'sbv') {
    const blocks = text.trimEnd().split(/\n[ \t]*\n/);
    metadata.vttBlocks = [];
    for (const block of blocks) {
      if (!block.trim()) continue;
      if (format === 'vtt' && /^(WEBVTT|NOTE|STYLE|REGION)(?:\s|$)/.test(block)) { metadata.vttBlocks.push(block); continue; }
      const lines = block.trimStart().split('\n');
      const i = lines.findIndex((line) => format === 'sbv' ? /^\d.*\d,\d.*\d\s*$/.test(line) : line.includes('-->'));
      if (i < 0 || i > 1) { invalid++; continue; }
      const [start, tail] = lines[i].trim().split(format === 'sbv' ? /,/ : /\s*-->\s*/);
      const [end, ...settings] = (tail || '').split(/\s+/);
      add(parseTime(start), parseTime(end), lines.slice(i + 1).join('\n'), format === 'vtt' ? { marker: i ? lines[0] : '', settings: settings.join(' ') } : {});
      if (settings.length) warnings.add('preview-format');
    }
  } else if (format === 'sub') {
    let fps = opts.fps ?? 25;
    for (const line of text.split('\n').filter((line)=>line.trim())) {
      const match = /^\{(\d+)\}\{(\d+)\}(.*)$/.exec(line);
      if (!match) { invalid++; continue; }
      if (match[1] === match[2] && /^[01]$/.test(match[1]) && /^\d+(?:\.\d+)?$/.test(match[3])) { fps = Number(match[3]); continue; }
      if (!(fps >= 1 && fps <= 240)) throw Error('fps');
      if (/\{[a-z]:/i.test(match[3])) warnings.add('style-loss');
      add(+match[1] / fps, +match[2] / fps, match[3].replace(/\{[a-z]:[^}]*\}/gi, '').replaceAll('|', '\n'));
    }
    metadata.fps = fps;
  } else if (format === 'ass' || format === 'ssa') {
    const lines = text.split('\n');
    const events = lines.findIndex((line) => /^\[events\]\s*$/i.test(line));
    const fieldsAt = lines.findIndex((line, i) => i > events && /^Format:/i.test(line));
    const fields = ssaFields(lines[fieldsAt] || 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text');
    const startAt = fields.indexOf('start'), endAt = fields.indexOf('end'), textAt = fields.indexOf('text');
    if (events < 0 || startAt < 0 || endAt < 0 || textAt !== fields.length - 1) throw Error('format');
    metadata.assFields = fields;
    metadata.assHead = lines.slice(0, fieldsAt < 0 ? events + 1 : fieldsAt + 1).join('\n');
    metadata.assRest = [];
    warnings.add('preview-format');
    for (const line of lines.slice(Math.max(events, fieldsAt) + 1)) {
      if (!/^Dialogue:/i.test(line)) { if (line.trim()) metadata.assRest.push(line); continue; }
      const parts = line.replace(/^Dialogue:\s*/i,'').split(',');
      if (parts.length < fields.length) { invalid++; continue; }
      const caption = parts.splice(textAt).join(',');
      add(parseTime(parts[startAt]), parseTime(parts[endAt]), caption.replace(/\\[Nn]/g, '\n').replace(/\\h/g,'\u00a0'), { ass: parts });
    }
  } else {
    if (typeof DOMParser === 'undefined') throw Error('xml-browser');
    const xml = new DOMParser().parseFromString(text, 'application/xml');
    if (xml.getElementsByTagName('parsererror').length || xml.doctype || xml.documentElement.localName !== 'tt') throw Error('format');
    warnings.add('style-loss');
    const root = xml.documentElement;
    const rate = Number(root.getAttributeNS('http://www.w3.org/ns/ttml#parameter', 'frameRate')) || opts.fps || 30;
    function ttTime(value) {
      const off = /^(\d+(?:\.\d+)?)(ms|s|m|h|f)$/.exec(value);
      if (off) return +off[1] * ({ms:.001,s:1,m:60,h:3600,f:1/rate})[off[2]];
      const frames = /^(\d{2}:\d{2}:\d{2}):(\d{2})$/.exec(value);
      if (frames) return parseTime(frames[1]) + +frames[2] / rate;
      return parseTime(value);
    }
    function nodes(node) { return [...node.childNodes].map((child) => child.nodeType === 3 ? child.nodeValue : child.localName === 'br' ? '\n' : nodes(child)).join(''); }
    for (const p of xml.getElementsByTagNameNS('*', 'p')) {
      // Relative timing containers are intentionally not read as absolute times.
      let ancestor = p.parentElement, unsupported = false;
      while (ancestor && ancestor !== root) {
        if (ancestor.hasAttribute('begin') || ancestor.getAttribute('timeContainer') === 'seq') unsupported = true;
        ancestor = ancestor.parentElement;
      }
      if (unsupported) { invalid++; continue; }
      const start = ttTime(p.getAttribute('begin')), end = p.hasAttribute('end') ? ttTime(p.getAttribute('end')) : start + ttTime(p.getAttribute('dur'));
      add(start, end, nodes(p));
    }
  }
  if (!cues.length) throw Error('empty');
  return { format, cues, metadata, warnings: [...warnings], invalid };
}
const assHead = `[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,Arial,52,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,2,0,2,40,40,40,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;
const ssaHead = `[Script Info]\nScriptType: v4.00\n\n[V4 Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, TertiaryColour, BackColour, Bold, Italic, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, AlphaLevel, Encoding\nStyle: Default,Arial,24,16777215,65535,0,0,0,0,1,2,0,2,30,30,30,0,1\n\n[Events]\nFormat: Marked, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;
export function serializeSubtitles(cues, format, { metadata = {}, source = '', fps = 25 } = {}) {
  const ordered = [...cues].sort((a,b) => a.start - b.start);
  const z = (n) => timestamp(n, '.');
  const target = format === 'ass' || format === 'ssa';
  const sourceAss = source === 'ass' || source === 'ssa';
  const convertText = (cue) => {
    if (target) return (sourceAss && source === format ? cue.text : plainSubtitle(cue.text)).replace(/\n/g, '\\N');
    if (['sbv','ttml','sub'].includes(format) || sourceAss) return plainSubtitle(cue.text);
    return cue.text;
  };
  if (target) {
    const same = source === format && metadata.assHead;
    const head = same ? metadata.assHead : format === 'ssa' ? ssaHead : assHead;
    const fields = same ? metadata.assFields : ssaFields(head.split('\n').at(-1));
    return `${head}\n${ordered.map((cue) => 'Dialogue: ' + fields.map((field,i) => {
      if(field==='start')return timestamp(cue.start,'.',2,false);
      if(field==='end')return timestamp(Math.max(cue.start+.01,cue.end),'.',2,false);
      if(field==='text')return convertText(cue);
      return same && cue.ass?.[i] != null ? cue.ass[i] : ({layer:'0',marked:'Marked=0',style:'Default',marginl:'0',marginr:'0',marginv:'0'})[field] || '';
    }).join(',')).join('\n')}\n${same ? (metadata.assRest || []).join('\n') : ''}\n`;
  }
  if (format === 'ttml') return `<?xml version="1.0" encoding="UTF-8"?>\n<tt xmlns="http://www.w3.org/ns/ttml"><body><div>\n${ordered.map((cue)=>`  <p begin="${z(cue.start)}" end="${z(cue.end)}">${xmlEscape(convertText(cue)).replaceAll('\n','<br/>')}</p>`).join('\n')}\n</div></body></tt>\n`;
  if (format === 'sub') {
    if (!(fps >= 1 && fps <= 240)) throw Error('fps');
    return `{1}{1}${fps}\n${ordered.map((cue)=>`{${Math.round(cue.start*fps)}}{${Math.max(Math.round(cue.start*fps)+1,Math.round(cue.end*fps))}}${convertText(cue).replaceAll('\n','|')}`).join('\n')}\n`;
  }
  if (format === 'sbv') return ordered.map((cue)=>`${timestamp(cue.start,'.',3,false)},${timestamp(cue.end,'.',3,false)}\n${convertText(cue)}`).join('\n\n') + '\n';
  if (format === 'vtt') {
    const head = source === 'vtt' && metadata.vttBlocks?.length ? metadata.vttBlocks.join('\n\n') : 'WEBVTT';
    return `${head}\n\n${ordered.map((cue)=>`${source === 'vtt' && cue.marker ? `${cue.marker}\n` : ''}${z(cue.start)} --> ${z(cue.end)}${source === 'vtt' && cue.settings ? ` ${cue.settings}` : ''}\n${convertText(cue)}`).join('\n\n')}\n`;
  }
  return ordered.map((cue,i)=>`${i+1}\n${timestamp(cue.start)} --> ${timestamp(cue.end)}\n${convertText(cue)}`).join('\n\n') + '\n';
}
export function transformTimings(cues, fn, duration) {
  const next = cues.map((cue) => {
    const bounds = timing(...fn(cue), duration);
    return bounds && {...cue,...bounds};
  });
  return next.every(Boolean) ? next : null;
}
