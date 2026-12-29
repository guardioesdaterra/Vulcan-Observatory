/**
 * Front door for the GEGL bridge kernels: pick the fastest backend that
 * actually works here, and fall back to the wasm CPU kernels otherwise.
 *
 *   const ops = await create_ops();
 *   ops.backend                       // 'webgpu' | 'cpu'
 *   await ops.blur(rgba, w, h, 6)     // Uint8Array | null
 *   await ops.adjust(rgba, w, h, { brightness: 0.08, contrast: 1.35, saturation: 1.4 })
 *
 * Every method resolves to null when neither backend could run the operation,
 * so callers must keep their own path for that case.
 */

import CpuModule from './ops.js';
import { WebGpuOps } from './webgpu.js';

class CpuOps {

	constructor(module) {
		this.m = module;
	}

	get backend() { return 'cpu'; }

	_apply(data, w, h, fn) {
		const ptr = this.m._malloc(w * h * 4);
		try {
			this.m.HEAPU8.set(data, ptr);
			fn(ptr);
			return this.m.HEAPU8.slice(ptr, ptr + w * h * 4);
		} catch (e) {
			console.warn('CpuOps failed', e && e.message);
			return null;
		} finally {
			this.m._free(ptr);
		}
	}

	async blur(data, w, h, radius) {
		if (radius <= 0) return null;
		return this._apply(data, w, h, (ptr) => this.m._blur_rgba(ptr, w, h, radius));
	}

	async adjust(data, w, h, opts = {}) {
		return this._apply(data, w, h, (ptr) => this.m._adjust_rgba(
			ptr, w, h, opts.brightness ?? 0, opts.contrast ?? 1, opts.saturation ?? 1,
		));
	}

}

/**
 * @param {{prefer?: 'webgpu'|'cpu'}} opts
 */
export async function create_ops(opts = {}) {
	const cpu = async () => new CpuOps(await CpuModule());
	if (opts.prefer === 'cpu') return cpu();
	const gpu = await WebGpuOps.create();
	if (!gpu) return cpu();
	// the wasm kernels stay loaded as the safety net for a lost device
	const fallback = await cpu();
	return {
		backend: 'webgpu',
		gpu,
		cpu: fallback,
		async blur(data, w, h, radius) {
			const out = gpu.available ? await gpu.blur(data, w, h, radius) : null;
			return out || fallback.blur(data, w, h, radius);
		},
		async adjust(data, w, h, o = {}) {
			const out = gpu.available ? await gpu.adjust(data, w, h, o) : null;
			return out || fallback.adjust(data, w, h, o);
		},
	};
}

export { WebGpuOps };
export default create_ops;
