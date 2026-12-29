/**
 * WebGPU backend for the GEGL bridge (experimental).
 *
 * Two operations that map cleanly onto compute shaders:
 *   - blur: separable box blur (horizontal pass, then vertical pass)
 *   - adjust: per-pixel brightness / contrast / saturation
 *
 * The same two operations exist as CPU kernels in ./ops.js (wasm). This module
 * never throws into the caller: create() resolves to null when WebGPU is
 * missing or refuses to give a device, and every op resolves to null on
 * failure, so callers can fall back to the CPU kernels.
 */

const BLUR_WGSL = /* wgsl */ `
struct P { w: u32, h: u32, r: u32, horiz: u32 };
@group(0) @binding(0) var<storage, read> src: array<u32>;
@group(0) @binding(1) var<storage, read_write> dst: array<u32>;
@group(0) @binding(2) var<uniform> p: P;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= p.w || gid.y >= p.h) { return; }
  let ri = i32(p.r);
  var acc = vec4<f32>(0.0, 0.0, 0.0, 0.0);
  var n = 0.0;
  for (var d = -ri; d <= ri; d = d + 1) {
    var x = i32(gid.x);
    var y = i32(gid.y);
    if (p.horiz == 1u) { x = clamp(x + d, 0, i32(p.w) - 1); }
    else { y = clamp(y + d, 0, i32(p.h) - 1); }
    let px = src[u32(y) * p.w + u32(x)];
    acc = acc + vec4<f32>(
      f32(px & 255u),
      f32((px >> 8u) & 255u),
      f32((px >> 16u) & 255u),
      f32((px >> 24u) & 255u)
    );
    n = n + 1.0;
  }
  acc = acc / n;
  let o = u32(round(acc.r)) | (u32(round(acc.g)) << 8u) | (u32(round(acc.b)) << 16u) | (u32(round(acc.a)) << 24u);
  dst[gid.y * p.w + gid.x] = o;
}
`;

const ADJUST_WGSL = /* wgsl */ `
struct P { w: u32, h: u32, brightness: f32, contrast: f32, saturation: f32, pad: f32 };
@group(0) @binding(0) var<storage, read> src: array<u32>;
@group(0) @binding(1) var<storage, read_write> dst: array<u32>;
@group(0) @binding(2) var<uniform> p: P;

fn to255(v: f32) -> u32 {
  return u32(clamp(round(v), 0.0, 255.0));
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= p.w || gid.y >= p.h) { return; }
  let px = src[gid.y * p.w + gid.x];
  let a = (px >> 24u) & 255u;
  var r = f32(px & 255u);
  var g = f32((px >> 8u) & 255u);
  var b = f32((px >> 16u) & 255u);

  // brightness is a -1..1 offset in 0..255 space, contrast pivots on mid grey
  r = (r + p.brightness * 255.0 - 127.5) * p.contrast + 127.5;
  g = (g + p.brightness * 255.0 - 127.5) * p.contrast + 127.5;
  b = (b + p.brightness * 255.0 - 127.5) * p.contrast + 127.5;

  // saturation pulls each channel away from its luma
  let luma = 0.299 * r + 0.587 * g + 0.114 * b;
  r = luma + (r - luma) * p.saturation;
  g = luma + (g - luma) * p.saturation;
  b = luma + (b - luma) * p.saturation;

  dst[gid.y * p.w + gid.x] = to255(r) | (to255(g) << 8u) | (to255(b) << 16u) | (a << 24u);
}
`;

export class WebGpuOps {

	constructor(device, blur_pipeline, adjust_pipeline, adapter_info) {
		this.device = device;
		this.blur_pipeline = blur_pipeline;
		this.adjust_pipeline = adjust_pipeline;
		this.adapter_info = adapter_info || {};
		this.lost = false;
	}

	/**
	 * @returns {Promise<WebGpuOps|null>} null when WebGPU is not usable here
	 */
	static async create() {
		if (typeof navigator === 'undefined' || !navigator.gpu) return null;
		try {
			const adapter = await navigator.gpu.requestAdapter();
			if (!adapter) return null;
			const device = await adapter.requestDevice();
			const make = (code) => device.createComputePipeline({
				layout: 'auto',
				compute: { module: device.createShaderModule({ code }), entryPoint: 'main' },
			});
			device.pushErrorScope('validation');
			const blur_pipeline = make(BLUR_WGSL);
			const adjust_pipeline = make(ADJUST_WGSL);
			const bad = await device.popErrorScope();
			if (bad) {
				console.warn('WebGpuOps: shader rejected', bad.message);
				return null;
			}
			const ops = new WebGpuOps(device, blur_pipeline, adjust_pipeline, adapter.info);
			device.lost.then(() => { ops.lost = true; });
			return ops;
		} catch (e) {
			console.warn('WebGpuOps: unavailable', e && e.message);
			return null;
		}
	}

	get available() {
		return !this.lost;
	}

	/**
	 * One submit: every params entry is one pass, ping-ponging src/dst.
	 * @param {GPUComputePipeline} pipeline
	 * @param {GPUBuffer} src_in
	 * @param {GPUBuffer} src_out
	 * @param {ArrayBufferView[]} params_list
	 * @param {number} w
	 * @param {number} h
	 * @param {GPUBuffer} read
	 * @param {number} bytes
	 */
	async _run(pipeline, src_in, src_out, params_list, w, h, read, bytes) {
		const device = this.device;
		const layout = pipeline.getBindGroupLayout(0);
		const pbuffers = params_list.map((p) => {
			const buf = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
			device.queue.writeBuffer(buf, 0, p);
			return buf;
		});
		const enc = device.createCommandEncoder();
		let src = src_in, dst = src_out;
		for (const pb of pbuffers) {
			const bind = device.createBindGroup({
				layout,
				entries: [
					{ binding: 0, resource: { buffer: src } },
					{ binding: 1, resource: { buffer: dst } },
					{ binding: 2, resource: { buffer: pb } },
				],
			});
			const pass = enc.beginComputePass();
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, bind);
			pass.dispatchWorkgroups(Math.ceil(w / 8), Math.ceil(h / 8));
			pass.end();
			const t = src; src = dst; dst = t;
		}
		enc.copyBufferToBuffer(src, 0, read, 0, bytes);
		device.queue.submit([enc.finish()]);
		await read.mapAsync(GPUMapMode.READ);
		const out = new Uint8Array(read.getMappedRange(0, bytes).slice(0));
		read.unmap();
		for (const pb of pbuffers) { try { pb.destroy(); } catch (e) { /* gone */ } }
		return out;
	}

	async _with_buffers(data, w, h, fn) {
		const bytes = w * h * 4;
		const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST;
		const bufs = [
			this.device.createBuffer({ size: bytes, usage }),
			this.device.createBuffer({ size: bytes, usage }),
			this.device.createBuffer({ size: bytes, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }),
		];
		try {
			this.device.queue.writeBuffer(bufs[0], 0, data.buffer, data.byteOffset, bytes);
			return await fn(bufs[0], bufs[1], bufs[2], bytes);
		} finally {
			for (const b of bufs) { try { b.destroy(); } catch (e) { /* gone */ } }
		}
	}

	/**
	 * @param {Uint8Array} data RGBA bytes
	 * @param {number} w
	 * @param {number} h
	 * @param {number} radius
	 * @returns {Promise<Uint8Array|null>}
	 */
	async blur(data, w, h, radius) {
		if (this.lost || radius <= 0) return null;
		try {
			const r = Math.max(1, Math.min(radius | 0, 64));
			return await this._with_buffers(data, w, h, (a, b, read, bytes) => this._run(
				this.blur_pipeline, a, b,
				[new Uint32Array([w, h, r, 1, 0, 0, 0, 0]), new Uint32Array([w, h, r, 0, 0, 0, 0, 0])],
				w, h, read, bytes,
			));
		} catch (e) {
			console.warn('WebGpuOps.blur failed', e && e.message);
			return null;
		}
	}

	/**
	 * @param {Uint8Array} data RGBA bytes
	 * @param {number} w
	 * @param {number} h
	 * @param {{brightness?:number, contrast?:number, saturation?:number}} opts
	 * @returns {Promise<Uint8Array|null>}
	 */
	async adjust(data, w, h, opts = {}) {
		if (this.lost) return null;
		try {
			const params = new Float32Array([
				w, h,
				opts.brightness ?? 0,
				opts.contrast ?? 1,
				opts.saturation ?? 1,
				0, 0, 0,
			]);
			return await this._with_buffers(data, w, h, (a, b, read, bytes) => this._run(
				this.adjust_pipeline, a, b, [params], w, h, read, bytes,
			));
		} catch (e) {
			console.warn('WebGpuOps.adjust failed', e && e.message);
			return null;
		}
	}

}

export default WebGpuOps;
