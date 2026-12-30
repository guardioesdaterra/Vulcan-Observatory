import assert from 'node:assert/strict';
import test from 'node:test';
import { captionPresets, knownCaptionPreset, paintCaption } from '../src/caption-presets.mjs';

// Contexto de mentira: registra o que o preset manda desenhar, sem canvas de verdade.
function recorder() {
  const calls = [];
  const noop = () => {};
  return {
    calls, save: noop, restore: noop, stroke: noop, fillRect: noop, strokeRect: noop, clearRect: noop,
    clip: noop, translate: noop, scale: noop, rotate: noop, moveTo: noop, lineTo: noop, arc: noop,
    ellipse: noop, quadraticCurveTo: noop, bezierCurveTo: noop, setLineDash: noop,
    createLinearGradient: () => ({ addColorStop: noop }), createRadialGradient: () => ({ addColorStop: noop }),
    createPattern: () => null, drawImage: noop,
    measureText(s) { return { width: [...String(s)].length * 28 }; },
    beginPath: noop,
    roundRect(x, y, w, h, r) { calls.push({ type: 'box', x, y, w, h, r, color: this.fillStyle }); },
    fill() {}, fillText(text, x, y) { calls.push({ type: 'text', text, x, y, color: this.fillStyle, font: this.font }); },
    strokeText(text, x, y) { calls.push({ type: 'stroke', text, x, y, color: this.strokeStyle }); },
  };
}

test('every preset paints text and each one paints differently', () => {
  const keys = Object.keys(captionPresets);
  assert.ok(keys.length >= 14, `esperava 14 estilos, achei ${keys.length}`);
  assert.deepEqual(keys.slice(0, 4), ['vulcao', 'documentary', 'contrast', 'reels']);
  assert.equal(knownCaptionPreset('__proto__'), false);
  assert.equal(knownCaptionPreset('vulcao'), true);
  const runs = keys.map((preset) => { const ctx = recorder(); paintCaption(ctx, { text: 'Ação: avó, ç e 1º.', width: 1080, height: 1920, preset }); return ctx.calls; });
  assert.equal(new Set(runs.map((x) => JSON.stringify(x))).size, runs.length, 'dois estilos desenham igual');
  for (const run of runs) assert.ok(run.some((x) => x.type === 'text' && x.text.includes('Ação')), 'um estilo não desenhou o texto');
});

test('safe placement in landscape and vertical frame, line wrapping and known tags', () => {
  for (const [width, height] of [[1080, 1920], [1080, 608]]) {
    for (const preset of Object.keys(captionPresets)) {
      const ctx = recorder();
      const lines = paintCaption(ctx, { text: '<i>Descrição: café do mês, águas da região e trilha do vulcão em um teste longo de prévia e impressão.</i>', width, height, preset });
      assert.ok(lines.length > 1 && lines.length <= 4, `${preset}: ${lines.length} linhas`);
      const texts = ctx.calls.filter((x) => x.type === 'text');
      assert.ok(texts.length > 0);
      for (const t of texts) {
        assert.ok(t.x >= 0 && t.x <= width, `${preset}: texto fora do quadro`);
        assert.ok(t.y > 0 && t.y < height, `${preset}: texto fora da altura`);
        assert.ok(!String(t.text).includes('<i>'), `${preset}: tag não removida`);
      }
    }
  }
});
