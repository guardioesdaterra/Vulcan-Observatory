// This script parses media. Run it inside the isolated per-file container, not on the web Worker.
import { execFile } from 'node:child_process';
import { open, stat } from 'node:fs/promises';
import { promisify } from 'node:util';
const run = promisify(execFile);
const MAX_VIDEO_SECONDS = 180;
const MAX_OUTPUT = 48_000_000;
const MAX_INPUT = 500_000_000;
const PIXELS = 26_000_000;
const PREFIX = ['-v', 'error', '-protocol_whitelist', 'file', '-probesize', '5000000', '-analyzeduration', '5000000'];
async function format(input, kind) {
  const f = await open(input, 'r');
  const hdr = Buffer.alloc(16);
  try { await f.read(hdr, 0, hdr.length, 0); } finally { await f.close(); }
  if (kind === 'photo') {
    if (hdr.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return 'jpeg_pipe';
    if (hdr.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png_pipe';
    if (hdr.toString('ascii', 0, 4) === 'RIFF' && hdr.toString('ascii', 8, 12) === 'WEBP') return 'webp_pipe';
  } else if (kind === 'video') {
    if (hdr.toString('ascii', 4, 8) === 'ftyp') return 'mov';
    if (hdr.subarray(0, 4).equals(Buffer.from([26, 69, 223, 163]))) return 'matroska';
  }
  throw new Error('unsupported media signature');
}
export async function sanitize(input, output, kind) {
  const size = (await stat(input)).size;
  if (size < 1 || size > MAX_INPUT) throw new Error('bad size');
  const demuxer = await format(input, kind);
  const probe = async (file, demux) => JSON.parse((await run('ffprobe', [...PREFIX, ...(demux === 'mov' ? ['-enable_drefs', '0'] : []), '-f', demux, '-show_entries', 'stream=index,codec_type,width,height:stream_disposition=attached_pic:format=duration,format_name', '-of', 'json', '-i', file], { timeout: 18_000, maxBuffer: 256 * 1024 })).stdout);
  const meta = await probe(input, demuxer);
  const src = (meta.streams || []).find(s => s.codec_type === 'video' && !s.disposition?.attached_pic);
  if (!src || !Number.isInteger(src.width) || !Number.isInteger(src.height) || src.width <= 0 || src.height <= 0 || src.width > 10000 || src.height > 10000 || src.width * src.height > PIXELS) throw new Error('bad dimensions');
  const duration = Number(meta.format?.duration);
  if (kind === 'video' && (!Number.isFinite(duration) || duration <= 0 || duration > MAX_VIDEO_SECONDS)) throw new Error('bad duration');
  const args = [
    ...PREFIX, '-nostdin', '-n', '-xerror', '-max_alloc', '134217728', '-threads', '2', '-filter_threads', '2',
    ...(demuxer === 'mov' ? ['-enable_drefs', '0'] : []), '-f', demuxer, '-i', input,
    '-map', `0:${src.index}`, '-sn', '-dn', '-map_metadata', '-1', '-map_metadata:s', '-1', '-map_chapters', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact',
  ];
  if (kind === 'photo') args.push('-an', '-vf', "scale='min(2048,iw)':'min(2048,ih)':force_original_aspect_ratio=decrease,setsar=1", '-frames:v', '1', '-c:v', 'mjpeg', '-q:v', '3', '-pix_fmt', 'yuvj420p', '-f', 'image2', '-update', '1');
  else args.push('-map', '0:a:0?', '-vf', "fps=30,scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1,format=yuv420p", '-t', String(MAX_VIDEO_SECONDS), '-c:v', 'libx264', '-threads:v', '2', '-preset', 'veryfast', '-crf', '23', '-maxrate', '1700k', '-bufsize', '3400k', '-c:a', 'aac', '-b:a', '112k', '-ac', '2', '-movflags', '+faststart', '-f', 'mp4');
  await run('ffmpeg', [...args, output], { timeout: 95_000, maxBuffer: 256 * 1024, killSignal: 'SIGKILL' });
  const outSize = (await stat(output)).size;
  if (outSize < 1 || outSize > MAX_OUTPUT) throw new Error('bad output size');
  const verified = await probe(output, kind === 'photo' ? 'jpeg_pipe' : 'mov');
  if (!verified.streams?.some(s => s.codec_type === 'video' && s.width > 0 && s.height > 0)) throw new Error('invalid output');
}

if (process.argv[2] === 'encode') {
  try { await sanitize(process.argv[4], process.argv[5], process.argv[3]); }
  catch { process.exitCode = 1; }
}
