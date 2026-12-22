#!/usr/bin/env node
/**
 * 小滕风格模板 6.5 · 跨平台一键环境初始化（Mac / Windows / Codex / Antigravity 通用）
 * 1. 安装 Node 依赖（若本机存在 Codex 共享依赖脚本 ~/.codex/shared-node-dependencies/ensure.mjs 则优先复用）
 * 2. 按 scripts/resources.json 自动下载并 SHA256 校验 4 款免费商用字体到共享缓存与 public/fonts/
 * 3. 检查 ffmpeg / ffprobe
 * 4. 可选 --whisper：自动通过 @remotion/install-whisper-cpp 准备 Whisper.cpp 1.5.5 + small 多语言模型
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cacheBase = path.join(os.homedir(), '.cache', 'xiaoteng-template-6-5');
const fontCacheDir = path.join(cacheBase, 'fonts');
const whisperCacheDir = path.join(cacheBase, 'whisper.cpp');

const args = new Set(process.argv.slice(2));
const wantWhisper = args.has('--whisper');
const skipNpm = args.has('--skip-npm');

function run(cmd, cmdArgs, opts = {}) {
  const res = spawnSync(cmd, cmdArgs, {stdio: 'inherit', shell: process.platform === 'win32', ...opts});
  if (res.status !== 0) {
    throw new Error(`命令执行失败：${cmd} ${cmdArgs.join(' ')}`);
  }
}

function sha256File(filePath) {
  const h = crypto.createHash('sha256');
  h.update(fs.readFileSync(filePath));
  return h.digest('hex');
}

async function downloadFile(url, dstPath) {
  const res = await fetch(url, {headers: {'User-Agent': 'xiaoteng-style-template-6.5'}, redirect: 'follow', signal: AbortSignal.timeout(60000)});
  if (!res.ok) throw new Error(`下载失败 HTTP ${res.status}: ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(dstPath), {recursive: true});
  fs.writeFileSync(dstPath, buf);
}

async function ensureDependencies() {
  if (skipNpm) {
    console.log('↷ 已跳过 npm 依赖安装 (--skip-npm)');
    return;
  }
  const hasRemotion = fs.existsSync(path.join(rootDir, 'node_modules', 'remotion', 'package.json'));
  if (hasRemotion) {
    console.log('✓ 检测到已有 node_modules/remotion，跳过重复安装。');
    return;
  }

  const sharedEnsure = path.join(os.homedir(), '.codex', 'shared-node-dependencies', 'ensure.mjs');
  if (fs.existsSync(sharedEnsure)) {
    console.log('→ 检测到 Codex 共享依赖管理器，尝试复用共享依赖...');
    const res = spawnSync('node', [sharedEnsure, rootDir], {stdio: 'inherit'});
    if (res.status === 0 && fs.existsSync(path.join(rootDir, 'node_modules', 'remotion', 'package.json'))) {
      console.log('✓ 已复用 Codex 共享依赖组。');
      return;
    }
  }

  console.log('→ 正在运行 npm install 安装 Remotion 4 / React 19 / TypeScript...');
  run('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts'], {cwd: rootDir});
}

async function ensureFonts() {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'resources.json'), 'utf8'));
  fs.mkdirSync(fontCacheDir, {recursive: true});
  fs.mkdirSync(path.join(rootDir, 'public/fonts'), {recursive: true});

  for (const font of manifest.fonts) {
    const targetPath = path.join(rootDir, font.target);
    const cachedPath = path.join(fontCacheDir, path.basename(font.target));

    if (fs.existsSync(targetPath) && sha256File(targetPath) === font.sha256) {
      console.log(`✓ 字体已就绪：${font.target}`);
      continue;
    }
    if (!fs.existsSync(cachedPath) || sha256File(cachedPath) !== font.sha256) {
      console.log(`↓ 下载字体 ${font.id} (${font.license})...`);
      await downloadFile(font.url, cachedPath);
      const actual = sha256File(cachedPath);
      if (actual !== font.sha256) {
        fs.rmSync(cachedPath, {force: true});
        throw new Error(`字体校验失败 (${font.id})：期望 ${font.sha256}，实际 ${actual}`);
      }
    }
    fs.copyFileSync(cachedPath, targetPath);
    console.log(`✓ 字体校验通过：${font.target}`);
  }
}

function checkFfmpeg() {
  for (const tool of ['ffmpeg', 'ffprobe']) {
    const res = spawnSync(tool, ['-version'], {stdio: 'ignore', shell: process.platform === 'win32'});
    if (res.status !== 0) {
      console.error(`✗ 未检测到 ${tool}。请先安装 FFmpeg：`);
      console.error('  macOS:   brew install ffmpeg');
      console.error('  Windows: winget install Gyan.FFmpeg');
      process.exit(1);
    }
  }
  console.log('✓ FFmpeg 与 FFprobe 可用。');
}

async function ensureWhisper() {
  const exeName = process.platform === 'win32' ? 'main.exe' : 'main';
  const exePath = path.join(whisperCacheDir, exeName);
  const modelPath = path.join(whisperCacheDir, 'ggml-small.bin');
  if (fs.existsSync(exePath) && fs.existsSync(modelPath)) {
    console.log(`✓ Whisper.cpp 与 small 模型已就绪：${whisperCacheDir}`);
    return;
  }
  console.log('→ 正在自动安装 Whisper.cpp 1.5.5 与多语言 small 模型（用于内置字幕 3.0）...');
  const {installWhisperCpp, downloadWhisperModel} = await import('@remotion/install-whisper-cpp');
  fs.mkdirSync(whisperCacheDir, {recursive: true});
  await installWhisperCpp({to: whisperCacheDir, version: '1.5.5'});
  await downloadWhisperModel({model: 'small', folder: whisperCacheDir});
  console.log(`✓ Whisper.cpp 1.5.5 与 small 模型安装完成：${whisperCacheDir}`);
}

async function main() {
  console.log('=== 小滕风格模板 6.5 环境初始化 ===');
  checkFfmpeg();
  await ensureDependencies();
  await ensureFonts();
  if (wantWhisper) {
    await ensureWhisper();
  } else {
    console.log('提示：首次运行 npm run captions 时若本机无 Whisper.cpp，将自动引导或运行 npm run setup:whisper。');
  }
  console.log('=== 初始化完成 ===');
}

main().catch((err) => {
  console.error('✗ 初始化失败:', err.message);
  process.exit(1);
});
