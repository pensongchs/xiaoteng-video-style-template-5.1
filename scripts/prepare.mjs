#!/usr/bin/env node
/**
 * 小滕风格模板 6.5 · 单音频一键入口（深度融合《时间码字幕生成工具 3.0》）
 * -------------------------------------------------------------------------
 * 学员只需提供 1 个音频或视频文件即可自动完成：
 * 1. 0ms 原位提取 48kHz 立体声 public/audio/voiceover.wav（绝不裁切静音、零漂移）
 * 2. 计算逐帧人声 RMS 响度包络 work/voice-levels.json（驱动底部字幕音浪图标）
 * 3. 调用内置字幕 3.0 引擎（Whisper.cpp 1.5.5 DTW + 停顿边缘修正），输出：
 *    - subtitles/{主题}_自动时间码字幕.srt
 *    - subtitles/{主题}_自动动效时间轴.json
 *    - subtitles/{主题}_视频对齐信息.json
 *    - 可选 --zip：同步导出剪映可用的《时间码字幕包.zip》
 * 4. 生成 work/captions-draft.json（自动去标点空格断句 + 关键词候选 + 需复核同音词清单 + 停顿分幕参考）
 *
 * 用法：
 *   npm run captions -- "/完整路径/口播音频.mp3" "当期中文主题" [--fps 30] [--zip] [--auto-install-whisper]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {transcribe} from '../tools/subtitle3/pipeline.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function parseCli(argv) {
  const pos = [];
  let fps = 30;
  let zip = false;
  let autoInstallWhisper = true;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--fps') fps = Number(argv[++i]) || 30;
    else if (a === '--zip') zip = true;
    else if (a === '--no-install-whisper') autoInstallWhisper = false;
    else if (!a.startsWith('--')) pos.push(a);
  }
  if (!pos[0]) {
    console.error('用法：npm run captions -- "/完整路径/音频或视频.mp3" "当期中文主题" [--fps 30] [--zip]');
    process.exit(1);
  }
  return {
    inputPath: path.resolve(pos[0]),
    theme: pos[1] || '本期口播视频',
    fps,
    zip,
    autoInstallWhisper,
  };
}

function findExistingWhisper() {
  const exeName = process.platform === 'win32' ? 'main.exe' : 'main';
  const envExe = process.env.WHISPER_BIN;
  const envModel = process.env.WHISPER_MODEL;
  if (envExe && envModel && fs.existsSync(envExe) && fs.existsSync(envModel)) {
    return {whisperExecutable: envExe, modelPath: envModel};
  }

  const candidates = [
    path.join(os.homedir(), '.cache', 'xiaoteng-template-6-5', 'whisper.cpp'),
    path.join(rootDir, 'runtime', 'whisper.cpp'),
  ];

  // Walk upward to reuse local workspace Subtitle 3.0 runtime if available
  let cur = rootDir;
  for (let i = 0; i < 6; i++) {
    candidates.push(path.join(cur, 'outputs', '字幕转时间码工具', 'runtime', 'whisper.cpp'));
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }

  for (const dir of candidates) {
    const exe = path.join(dir, exeName);
    const model = path.join(dir, 'ggml-small.bin');
    if (fs.existsSync(exe) && fs.existsSync(model)) {
      return {whisperExecutable: exe, modelPath: model};
    }
  }
  return null;
}

async function resolveWhisper(autoInstall) {
  const found = findExistingWhisper();
  if (found) return found;
  if (!autoInstall) {
    throw new Error('未找到 Whisper.cpp 1.5.5 与 ggml-small.bin。请先运行 npm run setup:whisper，或通过环境变量 WHISPER_BIN / WHISPER_MODEL 指定路径。');
  }
  const cacheDir = path.join(os.homedir(), '.cache', 'xiaoteng-template-6-5', 'whisper.cpp');
  console.log('→ 本机尚未缓存 Whisper.cpp，正在自动下载 Whisper.cpp 1.5.5 与 small 多语言模型（仅首次需要）...');
  const {installWhisperCpp, downloadWhisperModel} = await import('@remotion/install-whisper-cpp');
  fs.mkdirSync(cacheDir, {recursive: true});
  await installWhisperCpp({to: cacheDir, version: '1.5.5'});
  await downloadWhisperModel({model: 'small', folder: cacheDir});
  const exeName = process.platform === 'win32' ? 'main.exe' : 'main';
  return {
    whisperExecutable: path.join(cacheDir, exeName),
    modelPath: path.join(cacheDir, 'ggml-small.bin'),
  };
}

function extractAlignedVoiceover(inputPath, durationSeconds, outWav) {
  fs.mkdirSync(path.dirname(outWav), {recursive: true});
  const targetSamples = Math.round(durationSeconds * 48000);
  execFileSync('ffmpeg', [
    '-y',
    '-v', 'error',
    '-copyts', '-start_at_zero',
    '-i', inputPath,
    '-vn',
    '-af', `aresample=48000:async=1:first_pts=0,apad=whole_len=${targetSamples},atrim=end_sample=${targetSamples}`,
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
    outWav,
  ], {stdio: 'inherit'});
}

function computeVoiceLevels(wavPath, fps, totalFrames) {
  const raw = execFileSync('ffmpeg', [
    '-v', 'error', '-i', wavPath, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-',
  ], {maxBuffer: 128 * 1024 * 1024});
  const f32 = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const spf = Math.floor(16000 / fps);
  const levels = [];
  for (let f = 0; f < totalFrames; f++) {
    const s0 = f * spf;
    const s1 = Math.min(f32.length, s0 + spf);
    let sum = 0;
    for (let i = s0; i < s1; i++) sum += f32[i] * f32[i];
    const rms = Math.sqrt(sum / Math.max(1, s1 - s0));
    levels.push(Number(Math.min(1, rms * 5.2).toFixed(3)));
  }
  return levels;
}

function cleanNoPunctuation(text) {
  return text
    .replace(/[，、；：。！？…—《》“”"'（）()【】\[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function suggestKeywords(cleanText) {
  const nums = cleanText.match(/[+-]?\d+(?:\.\d+)?[%万亿元年个月倍套成]?/g) ?? [];
  const pieces = cleanText.split(' ').filter((p) => p.length >= 2 && p.length <= 6);
  const out = [];
  for (const n of nums) {
    if (out.length < 2 && n.length >= 2 && !out.includes(n)) out.push(n);
  }
  for (const p of pieces) {
    if (out.length < 2 && p.length >= 2 && p.length <= 5 && !out.some((x) => p.includes(x) || x.includes(p))) {
      out.push(p);
    }
  }
  return out.slice(0, 2);
}

async function main() {
  const opts = parseCli(process.argv.slice(2));
  if (!fs.existsSync(opts.inputPath)) {
    throw new Error(`找不到输入音视频文件：${opts.inputPath}`);
  }

  console.log(`=== 小滕风格模板 6.5 · 字幕 3.0 单音频对轨 ===`);
  const {whisperExecutable, modelPath} = await resolveWhisper(opts.autoInstallWhisper);

  const subDir = path.join(rootDir, 'subtitles');
  const workDir = path.join(rootDir, 'work');
  fs.mkdirSync(subDir, {recursive: true});
  fs.mkdirSync(workDir, {recursive: true});

  const result = transcribe({
    inputPath: opts.inputPath,
    name: opts.theme,
    outputDir: subDir,
    fps: opts.fps,
    zip: opts.zip,
    whisperExecutable,
    modelPath,
  });

  const {timeline, manifest} = result;
  const totalFrames = manifest.composition.durationInFrames;
  const durationSeconds = manifest.source.durationSeconds;

  const voiceWav = path.join(rootDir, 'public/audio/voiceover.wav');
  console.log(`→ 提取 0ms 精确对齐原声轨道 (${durationSeconds.toFixed(2)}s / ${totalFrames} 帧 @ ${opts.fps}fps)...`);
  extractAlignedVoiceover(opts.inputPath, durationSeconds, voiceWav);

  console.log('→ 计算逐帧 RMS 声波包络（驱动底部字幕音浪图标）...');
  const voiceLevels = computeVoiceLevels(voiceWav, opts.fps, totalFrames);
  fs.writeFileSync(path.join(workDir, 'voice-levels.json'), JSON.stringify(voiceLevels));

  const captionsDraft = timeline.map((c, idx) => {
    const clean = cleanNoPunctuation(c.text);
    return {
      id: idx + 1,
      startFrame: c.startFrame,
      endFrame: c.endFrame,
      startSec: Number((c.startMs / 1000).toFixed(2)),
      endSec: Number((c.endMs / 1000).toFixed(2)),
      rawText: c.text,
      text: clean,
      hl: suggestKeywords(clean),
    };
  });

  const longGaps = (manifest.gaps ?? [])
    .filter((g) => g.endMs - g.startMs >= 450)
    .map((g) => ({
      startSec: Number((g.startMs / 1000).toFixed(2)),
      endSec: Number((g.endMs / 1000).toFixed(2)),
      midFrame: Math.round(((g.startMs + g.endMs) / 2) * opts.fps / 1000),
      durationMs: g.endMs - g.startMs,
    }));

  const draftSummary = {
    theme: opts.theme,
    fps: opts.fps,
    totalFrames,
    durationSeconds: Number(durationSeconds.toFixed(3)),
    voiceoverSrc: 'audio/voiceover.wav',
    captionCount: captionsDraft.length,
    reviewTokensCount: manifest.alignment.review.length,
    suggestedActPauses: longGaps,
    captions: captionsDraft,
  };

  fs.writeFileSync(path.join(workDir, 'captions-draft.json'), JSON.stringify(draftSummary, null, 2));

  console.log('\n✓ 字幕 3.0 对轨与原声准备全部完成！');
  console.log(`  - 原声轨道：public/audio/voiceover.wav (${durationSeconds.toFixed(2)}s, ${totalFrames} 帧)`);
  console.log(`  - 字幕草稿：work/captions-draft.json (${captionsDraft.length} 句，请人工/AI 校对同音错字与违禁词)`);
  console.log(`  - 音浪包络：work/voice-levels.json (${voiceLevels.length} 帧)`);
  console.log('下一步：由 AI 根据 work/captions-draft.json 校对文案、规划五材质模块并写入 src/episode.json！');
}

main().catch((err) => {
  console.error('✗ 准备阶段失败:', err.message);
  process.exit(1);
});
