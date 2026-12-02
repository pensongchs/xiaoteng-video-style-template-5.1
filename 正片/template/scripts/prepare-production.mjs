import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {prepare} from './episode.mjs';
import {matchEpisode} from '../src/match/matchCopy.ts';

const name = process.argv[2];
if (!name || name.startsWith('-')) throw Error('用法：npm run episode -- prepare 期名 [--refresh]');
const episode = prepare(name);
const output = '制作任务.json';
if (existsSync(output) && !process.argv.includes('--refresh')) {
  console.log('已更新口播时间轴。已有制作任务表继续使用，输入变化时用 --refresh 重建候选。');
  process.exit(0);
}
const cues = episode.cues;
if (!cues.length) throw Error('没有可用的字幕句子');
const groups = [];
let group = [];
const target = Math.max(4200, episode.audioMs / 24);
for (const cue of cues) {
  if (group.length && cue.startMs - group[0].startMs >= target && episode.audioMs - cue.startMs >= 1400) {
    groups.push(group);
    group = [];
  }
  group.push(cue);
}
groups.push(group);
const topics = [
  [/采光|日照|西晒|朝向|遮挡/, 'sunlight living room apartment windows China', 'bright apartment living room window sunlight'],
  [/户型|客厅|卧室|厨房|动线/, 'apartment residential interior China', 'apartment interior floor layout'],
  [/地铁|通勤|交通|道路/, 'China metro residential neighborhood', 'China metro residential street'],
  [/施工|工地|交房|交付|验房/, 'China residential construction site', 'apartment construction residential China'],
  [/小区|绿化|配套|园林/, 'China residential neighborhood apartment courtyard', 'China residential apartment courtyard'],
  [/房贷|贷款|首付|预算|月供|置换|房价/, 'China residential apartment buildings skyline', 'apartment building China'],
];
const options = matchEpisode(groups.map((rows) => ({text: rows.map((cue) => cue.text).join('，'), count: rows.length})), {title:name});
const shots = groups.map((rows, index) => {
  const id = `S${String(index + 1).padStart(2, '0')}`;
  const startMs = index ? rows[0].startMs : 0;
  const endMs = groups[index + 1]?.[0].startMs ?? episode.audioMs;
  const text = rows.map((cue) => cue.text).join('，');
  const candidates = topics.map(([pattern, video, image]) => ({
    video, image, matches: [...text.matchAll(new RegExp(pattern.source,'g'))].map((match) => match[0]),
  })).filter(({matches}) => matches.length).sort((a, b) => b.matches.length - a.matches.length);
  const {video = '', image = ''} = candidates[0] ?? {};
  const visualClues = [...new Set(candidates.flatMap(({matches}) => matches))];
  return {id, startMs, endMs, sourceText: text, visualClues, cues: rows.map(({i, text, startMs}) => ({i, text, startMs})),
    suggestion: options[index],
    video: {id: id + '-video', query: video, path: `media/本期素材/${id}-video.mp4`, seconds: (endMs - startMs) / 1000 + 0.5},
    image: {id: id + '-image', query: image, path: `media/本期素材/${id}-image.jpg`}};
});
writeFileSync(output, JSON.stringify({episode:name, firstSentence: cues[0].text, timing: episode.hasWords ? '逐词' : '句级', shots}, null, 2) + '\n');
console.log(`已生成 ${shots.length} 组镜头候选、取材关键词与真实字幕时间 → ${output}`);
