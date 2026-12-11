import { execFileSync } from 'node:child_process';
import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const TAIL_MARK = 'LOCAL_TEST_NON_MEDIA_TRAILER_9c6c';
export const VIDEO_MARK = 'LOCAL_TEST_PRIVATE_VIDEO_METADATA';
export const EXIF_MARK = 'LOCAL_TEST_PRIVATE_PHOTO_METADATA';
export function encodeFixture(args) { execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' }); }
export function probeFixture(path) { return JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', path], { encoding: 'utf8' })); }
export async function mediaFixtures(dir) {
  const jpg = join(dir, 'fotos.jpg'), video = join(dir, 'video.mp4'), invalid = join(dir, 'nao-e-foto.jpg');
  encodeFixture(['-f', 'lavfi', '-i', 'color=c=orange:s=320x240:r=20', '-frames:v', '1', '-threads', '1', jpg]);
  const photo = await readFile(jpg);
  const comment = Buffer.from(EXIF_MARK + '\0');
  // TIFF IFD0/Artist ASCII tag, wrapped in an EXIF APP1 segment.
  const tiff = Buffer.alloc(26);
  tiff.write('II'); tiff.writeUInt16LE(42, 2); tiff.writeUInt32LE(8, 4);
  tiff.writeUInt16LE(1, 8); tiff.writeUInt16LE(315, 10); tiff.writeUInt16LE(2, 12);
  tiff.writeUInt32LE(comment.length, 14); tiff.writeUInt32LE(tiff.length, 18);
  const exif = Buffer.concat([Buffer.from('Exif\0\0'), tiff, comment]);
  const segment = Buffer.from([255, 225, 0, 0]); segment.writeUInt16BE(exif.length + 2, 2);
  await writeFile(jpg, Buffer.concat([photo.subarray(0, 2), segment, exif, photo.subarray(2), Buffer.from(TAIL_MARK)]));
  encodeFixture(['-f', 'lavfi', '-i', 'testsrc2=size=320x240:rate=20', '-f', 'lavfi', '-i', 'sine=frequency=440', '-t', '2', '-c:v', 'libx264', '-threads', '1', '-c:a', 'aac', '-metadata', `comment=${VIDEO_MARK}`, '-metadata', 'location=-21.7-046.6/', video]);
  await appendFile(video, TAIL_MARK);
  await writeFile(invalid, 'Local fixture plain text. This is not a photo.');
  return { jpg, video, invalid };
}
