import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mediaFixtures, probeFixture, EXIF_MARK, VIDEO_MARK, TAIL_MARK } from './test-fixtures.mjs';
import { sanitize } from './sanitize.mjs';

test('decodes and re-encodes JPEG and MP4, dropping EXIF, location, tags and trailers', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'test-project-media-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const { jpg, video, invalid } = await mediaFixtures(dir);
  const outPhoto = join(dir, 'out.jpg'), outVideo = join(dir, 'out.mp4');
  assert.ok((await readFile(jpg)).includes(Buffer.from('Exif\0\0')));
  assert.ok((await readFile(jpg)).includes(Buffer.from(EXIF_MARK)));
  assert.equal(probeFixture(video).format.tags.comment, VIDEO_MARK);
  assert.ok(probeFixture(video).format.tags.location);
  await sanitize(jpg, outPhoto, 'photo'); await sanitize(video, outVideo, 'video');
  for (const [out, original] of [[outPhoto, jpg], [outVideo, video]]) {
    const b = await readFile(out);
    assert.notDeepEqual(b, await readFile(original));
    for (const marker of ['Exif\0\0', EXIF_MARK, VIDEO_MARK, TAIL_MARK]) assert.ok(!b.includes(Buffer.from(marker)));
  }
  assert.equal(probeFixture(outPhoto).streams[0].codec_name, 'mjpeg');
  const mp4 = probeFixture(outVideo);
  assert.equal(mp4.streams[0].codec_name, 'h264');
  assert.equal(mp4.streams[1].codec_name, 'aac');
  assert.equal(mp4.format.tags.comment, undefined); assert.equal(mp4.format.tags.location, undefined);
  await assert.rejects(sanitize(invalid, join(dir, 'bad.jpg'), 'photo'));
  await assert.rejects(sanitize(jpg, join(dir, 'bad.mp4'), 'video'));
});
