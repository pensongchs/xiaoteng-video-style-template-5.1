// 为镜头背景抽一帧，算出平均亮度 L 和 P90，写入 src/demo/luma.json。
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {SHOTS} from '../src/demo/shots.ts';
import {NEW_GALLERY, OUTRO_INTERACT} from '../src/gallery/shots-mg-new.ts';
import {publicFile} from './lib/media-files.mjs';

const rel = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const Lof = (r, g, b) => 0.2126 * rel(r / 255) + 0.7152 * rel(g / 255) + 0.0722 * rel(b / 255);

export const measureFile = (file, trim = 0) => {
  const image = /\.(jpg|jpeg|png|webp|avif)$/i.test(file);
  const args = ['-v','error', ...(image ? [] : ['-ss',String(Math.max(0,trim))]), '-i',file,
    '-frames:v','1','-vf','scale=192:108','-f','rawvideo','-pix_fmt','rgb24','pipe:1'];
  const r = spawnSync('ffmpeg', args);
  if (r.error) throw Error('读取背景亮度需要本机 FFmpeg：' + r.error.message);
  if (r.status !== 0 || !r.stdout.length) return null;
  const buf = r.stdout;
  const px = Math.floor(buf.length / 3);
  const ls = [];
  for (let i = 0; i < px; i++) ls.push(Lof(buf[i * 3], buf[i * 3 + 1], buf[i * 3 + 2]));
  ls.sort((a, b) => a - b);
  const luma = ls.reduce((s, v) => s + v, 0) / ls.length;
  const p90 = ls[Math.min(ls.length - 1, Math.floor(ls.length * 0.9))];
  return {luma: Math.round(luma * 1000) / 1000, p90: Math.round(p90 * 1000) / 1000};
};

const episodeOnly = process.argv.includes('--episode-only');
const out = 'src/demo/luma.json';
const table = episodeOnly && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
const jobs = new Set();
let count = 0;
for (const s of episodeOnly ? SHOTS : [...SHOTS, ...NEW_GALLERY, ...OUTRO_INTERACT]) {
  for (const bg of [s.bg, ...(s.visuals ?? []).map(({media}) => media)]) {
    const src = bg?.src;
    if (!src || jobs.has(src)) continue;
    jobs.add(src);
    const file = publicFile(src);
    const got = file && measureFile(file, bg.trim ?? 0);
    if (got) {
      table[src] = got;
      count++;
    } else {
      delete table[src];
      console.log(`  读不到背景 ${src}`);
    }
  }
}
writeFileSync(out, JSON.stringify(table, null, 2) + '\n');
console.log(`✓ 实测亮度 ${count} 段 → ${out}`);
