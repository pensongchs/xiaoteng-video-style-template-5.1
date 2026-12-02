import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {isAbsolute, join, resolve, relative} from 'node:path';
import {ROOT} from '../_util.mjs';

const VIDEO = /\.(mp4|mov|webm|ogv|m4v)$/i;
export const videoFiles = () => {
  const folder = join(ROOT, 'public', 'media');
  if (!existsSync(folder)) return [];
  return readdirSync(folder, {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile() && VIDEO.test(entry.name))
    .map((entry) => relative(join(ROOT, 'public'), join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();
};
export const publicFile = (src) => {
  if (typeof src !== 'string' || !src || isAbsolute(src) || /[:\\?#]/.test(src) || src.split('/').includes('..')) return null;
  const file = resolve(ROOT, 'public', src);
  try { const info = statSync(file); return info.isFile() && info.size > 0 ? file : null; }
  catch { return null; }
};
export const probeMedia = (file) => {
  const args = ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,pix_fmt', '-of', 'json', file];
  const native = spawnSync('ffprobe', args, {encoding:'utf8'});
  const run = native.error?.code === 'ENOENT'
    ? spawnSync(process.execPath, [join(ROOT, 'node_modules/@remotion/cli/remotion-cli.js'), 'ffprobe', ...args], {encoding:'utf8'})
    : native;
  if (run.status !== 0) return null;
  let result;
  try { result = JSON.parse(run.stdout); } catch { return null; }
  return {duration: Number(result.format?.duration) || 0, video: result.streams?.find((stream) => stream.codec_type === 'video')};
};
export const readMediaLedger = () => JSON.parse(readFileSync(join(ROOT, 'media_ledger.json'), 'utf8'));
