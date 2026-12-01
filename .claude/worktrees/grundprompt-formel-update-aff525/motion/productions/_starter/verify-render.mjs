import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';

const project = dirname(fileURLToPath(import.meta.url));
const output = resolve(project, '../../../tmp/review/t013');
mkdirSync(output, { recursive: true });
const reports = [];
for (const [name, width, height] of [['landscape', 1920, 1080], ['portrait', 1080, 1920], ['square', 1080, 1080]]) {
  const file = join(project, 'renders', `${name}.mp4`);
  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries',
    'stream=width,height,r_frame_rate,nb_frames:format=duration', '-of', 'json', file], { encoding: 'utf8', windowsHide: true });
  if (probe.error) throw probe.error;
  if (probe.status !== 0) throw new Error(probe.stderr);
  const metadata = JSON.parse(probe.stdout), stream = metadata.streams[0];
  if (stream.width !== width || stream.height !== height || stream.r_frame_rate !== '30/1' ||
    Number(stream.nb_frames) !== 180 || Number(metadata.format.duration) !== 6) {
    throw new Error(`Incorrect render contract: ${name}`);
  }
  reports.push({ name, ...metadata });
  const sheet = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf',
    'select=eq(n\\,0)+eq(n\\,22)+eq(n\\,36)+eq(n\\,60)+eq(n\\,177),scale=384:-1,tile=5x1',
    '-frames:v', '1', join(output, `${name}-contact.png`)], { encoding: 'utf8', windowsHide: true });
  if (sheet.error) throw sheet.error;
  if (sheet.status !== 0) throw new Error(sheet.stderr);
  console.log(`${name}: ${width}×${height}, 6 s, 30 fps, 180 frames; contact sheet 0/0.733/1.2/2/5.9 s`);
}
writeFileSync(join(output, 'probe.json'), JSON.stringify(reports, null, 2) + '\n');
