// Pull worker. Give it only the processor bearer secret; the decoder receives no credentials,
// writable host filesystem outside the per-file output, or network access.
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdtemp, mkdir, chmod, rm, lstat, open } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';
const run = promisify(execFile);
const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const MAX = 500_000_000;
const MAX_OUTPUT = 48_000_000;
const jobTimeout = 190_000;
const script = fileURLToPath(import.meta.url);
const outputName = f => f.kind === 'photo' ? 'encoded.jpg' : 'encoded.mp4';

const dockerEnv = () => {
  const r = process.env.XDG_RUNTIME_DIR || `/run/user/${process.getuid()}`;
  return { PATH: process.env.PATH, HOME: process.env.HOME, XDG_RUNTIME_DIR: r, DOCKER_HOST: `unix://${r}/docker.sock` };
};
async function checkRootless() {
  if (process.getuid() === 0) throw new Error('Processor must run as the rootless Docker account');
  const info = await run('docker', ['info', '--format', '{{json .SecurityOptions}}'], { timeout: 15_000, env: dockerEnv() });
  if (!JSON.parse(info.stdout)?.includes('name=rootless')) throw new Error('Processor requires a rootless Docker daemon');
}
async function checkOutputSignature(path, kind) {
  const f = await open(path, 'r');
  const b = Buffer.alloc(12);
  try { await f.read(b, 0, b.length, 0); } finally { await f.close(); }
  if (kind === 'photo' ? !b.subarray(0, 3).equals(Buffer.from([255, 216, 255])) : b.toString('ascii', 4, 8) !== 'ftyp') throw new Error('Derivative is not in the expected output format');
}

async function encode(dir, f, localTest, image, abort) {
  const input = join(dir, 'source');
  const output = join(dir, 'output');
  if (localTest) {
    await run(process.execPath, [join(dirname(script), 'sanitize.mjs'), 'encode', f.kind, input, join(output, outputName(f))], { timeout: 130_000, signal: abort, env: { PATH: process.env.PATH } });
    return;
  }
  const name = `project-media-${randomUUID()}`;
  try {
    await run('docker', ['run', '--rm', '--pull=never', '--name', name, '--network=none', '--read-only', '--cap-drop=ALL', '--security-opt=no-new-privileges', '--memory=768m', '--memory-swap=768m', '--cpus=2', '--pids-limit=48', '--ulimit', 'fsize=50000000:50000000', '--user', '0:0', '--mount', `type=bind,source=${input},target=/source,readonly`, '--mount', `type=bind,source=${output},target=/output`, image, f.kind, '/source', `/output/${outputName(f)}`], { timeout: 130_000, signal: abort, maxBuffer: 256 * 1024, env: dockerEnv() });
  } finally { await run('docker', ['rm', '-f', name], { timeout: 10_000, env: dockerEnv() }).catch(() => {}); }
}

export async function runOnce({ base, secret, localTest = false, image = 'vulcan-project-media:approved', log = console }) {
  const api = new URL(base);
  const loopback = ['127.0.0.1', '[::1]', 'localhost'].includes(api.hostname);
  if ((localTest && !loopback) || (api.protocol !== 'https:' && !(localTest && api.protocol === 'http:' && loopback)) || api.username || api.password || secret?.length < 32 || !secret) throw new Error('Invalid processor configuration');
  const call = async (path, opts = {}, signal = AbortSignal.timeout(30_000), expectedConflict = false) => {
    const r = await fetch(new URL(`/api/internal/project-media/${path}`, api), { ...opts, signal, redirect: 'error', headers: { authorization: `Bearer ${secret}`, ...opts.headers } });
    if (!r.ok && !(expectedConflict && r.status === 409)) { await r.body?.cancel(); throw new Error(`Worker returned ${r.status}`); }
    return r;
  };
  if (!localTest) await checkRootless();
  const { job } = await (await call('claim', { method: 'POST' })).json();
  if (!job) return false;
  if (!UUID.test(job.id) || !UUID.test(job.lease) || !Array.isArray(job.files) || !job.files.length || job.files.length > 20 || job.files.some(f => !UUID.test(f.id) || !['photo', 'video'].includes(f.kind) || !Number.isSafeInteger(f.size) || f.size <= 0) || job.files.reduce((s, f) => s + f.size, 0) > MAX) throw new Error('Invalid job manifest');
  const headers = { 'x-media-lease': job.lease };
  const results = [];
  for (const f of job.files) {
    if (Date.parse(job.expiresAt) < Date.now() + jobTimeout) throw new Error('Job lease nearly exhausted');
    const dir = await mkdtemp(join(tmpdir(), 'project-media-'));
    try {
      const abort = AbortSignal.timeout(jobTimeout);
      await mkdir(join(dir, 'output'), { mode: 0o700 });
      const input = join(dir, 'source');
      const response = await call(`original/${job.id}/${f.id}`, { headers }, abort);
      let bytes = 0;
      await pipeline(response.body, new Transform({ transform(chunk, enc, cb) { bytes += chunk.length; cb(bytes > f.size ? new Error('Original exceeded reservation') : null, chunk); } }), createWriteStream(input, { mode: 0o600, flags: 'wx' }), { signal: abort });
      if (bytes !== f.size) throw new Error('Original size mismatch');
      await chmod(input, 0o400);
      try { await encode(dir, f, localTest, image, abort); }
      catch (e) {
        if (!localTest && (e.code === 125 || e.code === 126 || e.code === 127 || e.code === 'ENOENT' || e.code === 'EACCES')) throw new Error('Decoder container could not start');
        results.push({ id: f.id, ok: false });
        log.warn(`Rejected media ${f.id} from job ${job.id}`);
        continue;
      }
      const file = join(dir, 'output', outputName(f));
      const info = await lstat(file);
      if (!info.isFile() || info.nlink !== 1 || info.size < 1 || info.size > MAX_OUTPUT) throw new Error('Bad derivative');
      await checkOutputSignature(file, f.kind);
      const result = await call(`derivative/${job.id}/${f.id}`, { method: 'PUT', headers: { ...headers, 'content-length': String(info.size) }, body: createReadStream(file), duplex: 'half' }, abort, true);
      await result.body?.cancel();
      results.push({ id: f.id, ok: true });
    } finally { await rm(dir, { recursive: true, force: true }); }
  }
  const r = await call(`result/${job.id}`, { method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: JSON.stringify({ files: results }) });
  await r.body?.cancel();
  return true;
}

if (process.argv[1] === script) {
  const opts = { base: process.env.PROJECT_MEDIA_API, secret: process.env.PROJECT_MEDIA_PROCESSOR_SECRET, image: process.env.PROJECT_MEDIA_IMAGE };
  try { while (await runOnce(opts)) { if (process.argv.includes('--once')) break; } }
  catch (error) { console.error(`Project media processor: ${error.message}`); process.exitCode = 1; }
}
