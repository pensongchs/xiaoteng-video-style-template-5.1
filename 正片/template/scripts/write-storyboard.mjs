import {readFileSync, writeFileSync, renameSync} from 'node:fs';
import {POOL_LAYOUTS} from '../src/style/layouts.ts';
import {SHOTS} from '../src/demo/shots.ts';
import {ensureEpisode} from './episode.mjs';

const plan = JSON.parse(readFileSync('episode-plan.json', 'utf8'));
if (!Array.isArray(plan.shots) || !plan.shots.length) throw Error('请把实际镜头填入 episode-plan.json 的 shots');
if (String(plan.purpose ?? '').includes('安装样例')) throw Error('安装样例只用于画廊预览');
const force = process.argv.includes('--replace');
const file = 'src/demo/shots.ts';
const source = readFileSync(file, 'utf8');
const generated = '// 由 npm run episode -- storyboard 根据 episode-plan.json 生成。';
if (!force && SHOTS.length && !source.startsWith(generated)) throw Error('已有手写镜头。把改动合并到 episode-plan.json，再用 --replace 明确同步。');
const {shots} = plan;
const ids = new Set();
for (const shot of shots) {
  if (!/^[\p{L}\p{N}_-]+$/u.test(shot.id ?? '') || ids.has(shot.id)) throw Error(`镜头编号无效或重复：${shot.id}`);
  ids.add(shot.id);
  if (!POOL_LAYOUTS.includes(shot.layout)) throw Error(`${shot.id} 不是正式版式：${shot.layout}`);
  if (!shot.at || !shot.bg?.src || !shot.data || !shot.text?.trim() || !shot.anchors || !shot.visuals?.length) {
    throw Error(`${shot.id} 缺起点、背景、版式数据、口播原文、锚点或画面安排`);
  }
}
ensureEpisode();
const renderShots = shots.map(({text, ...shot}) => shot);
const temporary = file + '.tmp';
writeFileSync(temporary, `${generated}\nimport type {Shot} from '../style/types.ts';\nexport const SUBTITLE = {show: true, highlight: true};\nexport const SHOTS: Shot[] = ${JSON.stringify(renderShots, null, 2)};\n`);
renameSync(temporary, file);
console.log(`已同步 ${shots.length} 个镜头。运行 npm run luma，再运行 npm run episode -- review。`);
