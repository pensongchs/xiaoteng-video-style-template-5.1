// 准备一期：读取 episodes/<名字>/ 下的音频；缺少字幕时自动调用字幕 3.0，再生成 src/demo/episode.json
//   npm run episode -- demo           （默认沿用上次的期名，首次为 demo）
// 输入文件（任意命名均可，按扩展名识别）：
//   音频：*.mp3 / *.m4a / *.aac / *.wav / *.flac / *.ogg（只取一个）
//   字幕：*.srt / *.json 可选；只有音频时自动生成 3.0 字幕与逐词时间
import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, statSync, unlinkSync, mkdtempSync} from 'node:fs';
import {join, extname, dirname, resolve} from 'node:path';
import {homedir, tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {ROOT} from './_util.mjs';
import {probeMedia, videoFiles} from './lib/media-files.mjs';
import {parseSrt, parseCaptions, cuesFromWords, layoutCue, clean, charTimes} from './lib/subs.mjs';
process.chdir(ROOT);
const OUT = join('src', 'demo', 'episode.json');
const AUTO = {srt: '自动时间码字幕.srt', words: '自动动效时间轴.json', alignment: '视频对齐信息.json'};
const fileHash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const safeTheme = (name) => name.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/\s+/g, '_').replace(/^_+|_+$/g, '');

/** 保留显式配置与项目内工具，独立工程自动查找用户安装的字幕 3.0。 */
const findSubtitleTool = () => {
  const override = process.env.XIAOTENG_SUBTITLE_TOOL;
  if (override && existsSync(override)) return {script: override, cwd: ROOT};
  for (let cursor = ROOT; ; cursor = dirname(cursor)) {
    const script = join(cursor, 'outputs', '字幕转时间码工具', 'transcribe.mjs');
    if (existsSync(script)) return {script, cwd: cursor};
    const parent = dirname(cursor);
    if (parent === cursor) break;
  }
  const skills = [
    join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills'),
    join(homedir(), '.agents', 'skills'),
  ];
  for (const base of skills) {
    const script = resolve(base, 'generate-timestamped-subtitles', 'scripts', 'run.mjs');
    if (existsSync(script)) return {script, cwd: ROOT};
  }
  return null;
};

/** 仅收到音频时自动调用字幕 3.0，并把三份时间码资料放进当期输入目录。 */
const transcribeAudio = (dir, audioPath, name) => {
  const tool = findSubtitleTool();
  if (!tool) throw Error('未找到字幕 3.0。请按 5.1 安装说明检查 generate-timestamped-subtitles/scripts/run.mjs 并运行 doctor.mjs。');
  const temp = mkdtempSync(join(tmpdir(), 'xiaoteng-subtitle-3-'));
  try {
    // 3.0 Skill 默认打包 ZIP，制作工程直接读取三份文件。
    const theme = /\p{Script=Han}/u.test(name) ? name : '本期文案';
    const run = spawnSync(process.execPath, [tool.script, audioPath, theme, temp, '--fps', '30', '--loose'], {cwd: tool.cwd, stdio: 'inherit'});
    if (run.error) throw Error(`字幕 3.0 无法运行：${run.error.message}。请检查字幕入口及运行环境。`);
    if (run.status !== 0) throw Error(`字幕 3.0 运行失败（退出码 ${run.status ?? '未知'}）。请按上方报错检查字幕依赖和模型。`);
    const prefix = safeTheme(theme);
    const generated = [
      [join(temp, `${prefix}_自动时间码字幕.srt`), join(dir, AUTO.srt)],
      [join(temp, `${prefix}_自动动效时间轴.json`), join(dir, AUTO.words)],
      [join(temp, `${prefix}_视频对齐信息.json`), join(dir, AUTO.alignment)],
    ];
    if (generated.some(([source]) => !existsSync(source))) throw Error('字幕 3.0 未输出完整的 SRT、动效时间轴和对齐信息，停止制作。');
    const transcript = readFileSync(generated[0][0], 'utf8');
    const words = parseCaptions(readFileSync(generated[1][0], 'utf8'));
    const alignment = JSON.parse(readFileSync(generated[2][0], 'utf8'));
    if (!transcript.trim() || !words.length) throw Error('字幕 3.0 没有识别到有效口播，停止制作并保留原音频。');
    if (alignment?.source?.sha256 !== fileHash(audioPath)) throw Error('字幕 3.0 的对齐信息与当前音频不一致，停止制作。');
    for (const [source, destination] of generated) copyFileSync(source, destination);
    console.log(`✓ 仅音频输入：已用字幕 3.0 生成句级字幕、逐词时间轴和音频对齐信息 → ${dir}`);
  } finally {
    rmSync(temp, {recursive: true, force: true});
  }
};

export const prepare = (name, {quiet = false} = {}) => {
  const dir = join('episodes', name);
  if (!existsSync(dir)) { console.error(`✗ 没有找到 ${dir}/（把配音蜂音频放进去即可）`); process.exit(1); }
  let files = readdirSync(dir);
  const audio = files.find((f) => /\.(mp3|m4a|aac|wav|flac|ogg)$/i.test(f));
  if (!audio) { console.error(`✗ ${dir}/ 里没有音频（mp3/m4a/aac/wav/flac/ogg）`); process.exit(1); }
  const audioPath = resolve(ROOT, dir, audio);
  const generatedPaths = Object.fromEntries(Object.entries(AUTO).map(([key, filename]) => [key, join(dir, filename)]));
  const priorAlignment = existsSync(generatedPaths.alignment) ? (() => { try { return JSON.parse(readFileSync(generatedPaths.alignment, 'utf8')); } catch { return null; } })() : null;
  const generatedCurrent = priorAlignment?.source?.sha256 === fileHash(audioPath)
    && existsSync(generatedPaths.srt) && existsSync(generatedPaths.words);
  const manualSrt = files.find((f) => /\.srt$/i.test(f) && f !== AUTO.srt);
  const manualJson = files.find((f) => /\.json$/i.test(f) && !['episode.json', AUTO.words, AUTO.alignment].includes(f));
  const hasManualCaptions = Boolean(manualSrt || manualJson);
  if (!generatedCurrent) {
    for (const filename of Object.values(AUTO)) if (existsSync(join(dir, filename))) unlinkSync(join(dir, filename));
    if (!hasManualCaptions) transcribeAudio(dir, audioPath, name);
    files = readdirSync(dir);
  }
  const srt = manualSrt && files.includes(manualSrt) ? manualSrt : files.includes(AUTO.srt) ? AUTO.srt : files.find((f) => /\.srt$/i.test(f));
  const json = manualJson && files.includes(manualJson) ? manualJson : files.includes(AUTO.words) ? AUTO.words : files.find((f) => /\.json$/i.test(f) && !['episode.json', AUTO.alignment].includes(f));
  if (!srt && !json) { console.error(`✗ ${dir}/ 里没有可用字幕；仅有音频时应自动调用字幕 3.0。`); process.exit(1); }
  const words = json ? parseCaptions(readFileSync(join(dir, json), 'utf8')) : [];
  const cues = srt ? parseSrt(readFileSync(join(dir, srt), 'utf8')) : cuesFromWords(words);
  const probe = (f) => { for (const run of [() => spawnSync(process.execPath, [join('node_modules', '@remotion', 'cli', 'remotion-cli.js'), 'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8'}),
    () => spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8', shell: process.platform === 'win32'})]) {
    const r = run(); if (r.status === 0 && parseFloat(r.stdout) > 0) return Math.round(parseFloat(r.stdout) * 1000); } return null; };
  const alignment = existsSync(generatedPaths.alignment) ? JSON.parse(readFileSync(generatedPaths.alignment, 'utf8')) : null;
  const audioMs = alignment?.composition?.sourceDurationMs ?? probe(audioPath);
  if (!audioMs) { console.error('✗ 读不到音频时长（ffprobe 不可用或文件损坏）'); process.exit(1); }
  const pub = join('public', 'episode'); rmSync(pub, {recursive: true, force: true}); mkdirSync(pub, {recursive: true});
  const ext = extname(audio).toLowerCase(); copyFileSync(join(dir, audio), join(pub, 'audio' + ext));
  // 视频素材时长（给慢放补足用）
  const mediaFiles = videoFiles();
  const clips = Object.fromEntries(mediaFiles.flatMap((src) => {
    const info = probeMedia(join('public', src));
    return info?.video && info.duration ? [[src, Math.round(info.duration * 1000)]] : [];
  }));
  const out = {
    name, audio: `episode/audio${ext}`, audioMs, hasWords: words.length > 0,
    alignment: alignment ? {fps: alignment.composition?.fps, durationInFrames: alignment.composition?.durationInFrames,
      sourceDurationMs: alignment.composition?.sourceDurationMs, status: alignment.alignment?.status,
      review: alignment.alignment?.review ?? []} : null,
    cues: cues.map((c, i) => { const t = clean(c.text); const ct = charTimes({...c, text: t}, words);
      return {i: i + 1, startMs: c.startMs, endMs: c.endMs, text: t, cs: ct.s}; }),
    subs: cues.flatMap((c) => layoutCue(c, words)),
    clips, videoFiles: mediaFiles,
  };
  writeFileSync(OUT, JSON.stringify(out));
  if (!quiet) console.log(`✓ 本期「${name}」：音频 ${(audioMs / 1000).toFixed(2)}s，${out.cues.length} 句字幕 → ${out.subs.length} 条显示，${words.length ? '有' : '无'}逐词时间 → ${OUT}`);
  return out;
};
/** 其他脚本调用：沿用当前期名，音频没拷贝或输入更新过就重建 */
export const ensureEpisode = () => {
  let name = 'demo'; let stale = true;
  if (existsSync(OUT)) { try { const j = JSON.parse(readFileSync(OUT, 'utf8')); if(j.previewOnly&&existsSync(join('public',j.audio)))return j;name = j.name || name;
    const dir = join('episodes', name); const t = statSync(OUT).mtimeMs;
    const videos = videoFiles();
    stale = !existsSync(join('public', j.audio || '')) || readdirSync(dir).some((f) => statSync(join(dir, f)).mtimeMs > t)
      || JSON.stringify(j.videoFiles) !== JSON.stringify(videos) || videos.some((src) => statSync(join('public', src)).mtimeMs > t); } catch {} }
  return stale ? prepare(name, {quiet: false}) : JSON.parse(readFileSync(OUT, 'utf8'));
};
if (process.argv[1] && process.argv[1].endsWith('episode.mjs')) {
  const [command, ...rest] = process.argv.slice(2);
  const stages = {prepare: ['prepare-production.mjs'], media: ['production-media.mjs'], storyboard: ['write-storyboard.mjs'], review: ['verify.mjs', '--quick', '--dom']};
  if (Object.hasOwn(stages, command)) {
    const [script, ...options] = stages[command];
    const run = spawnSync(process.execPath, [join('scripts', script), ...options, ...rest], {cwd: ROOT, stdio: 'inherit'});
    if (run.error) throw run.error;
    process.exitCode = run.status ?? 1;
  } else if (command && !command.startsWith('--')) prepare(command);
  else ensureEpisode();
}
