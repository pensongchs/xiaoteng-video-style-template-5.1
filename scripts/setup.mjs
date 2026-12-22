#!/usr/bin/env node
// 在 Skill 目录只准备本机依赖，单期工程复用同一运行组和字体缓存。
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cacheBase = path.join(os.homedir(), '.cache', 'xiaoteng-template-6-5');
const fontCacheDir = path.join(cacheBase, 'fonts');
const inSkill = fs.existsSync(path.join(rootDir, 'SKILL.md'));
const manifestPath = path.join(rootDir, 'package.json');
const packageSpec = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const packages = {...packageSpec.dependencies, ...packageSpec.devDependencies};
const lockPath = path.join(rootDir, 'package-lock.json');
const fingerprint = crypto.createHash('sha256').update(fs.readFileSync(manifestPath));
if (fs.existsSync(lockPath)) fingerprint.update(fs.readFileSync(lockPath));
const runtime = path.join(cacheBase, 'runtime', [
  process.platform, process.arch, process.versions.node.split('.')[0], fingerprint.digest('hex').slice(0, 20),
].join('-'));
const runtimeRequire = createRequire(path.join(runtime, 'package.json'));

const args = new Set(process.argv.slice(2));
const wantWhisper = inSkill || args.has('--whisper');
const skipNpm = !inSkill && !wantWhisper && args.has('--skip-npm');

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
  const complete = (dir) => Object.entries(packages).every(([name, version]) => {
    const file = path.join(dir, name, 'package.json');
    return fs.existsSync(file) && JSON.parse(fs.readFileSync(file, 'utf8')).version === version;
  });
  const localModules = path.join(rootDir, 'node_modules');
  if (!inSkill && !wantWhisper && complete(localModules)) return;

  fs.mkdirSync(runtime, {recursive: true});
  fs.copyFileSync(manifestPath, path.join(runtime, 'package.json'));
  const lock = path.join(runtime, 'package-lock.json');
  if (fs.existsSync(lockPath)) fs.copyFileSync(lockPath, lock);
  const modules = path.join(runtime, 'node_modules');
  const shared = path.join(os.homedir(), '.codex', 'shared-node-dependencies', 'ensure.mjs');
  if (fs.existsSync(shared)) {
    if (!fs.existsSync(lock)) {
      run('npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'], {
        cwd: runtime, env: {...process.env, npm_config_cache: path.join(path.dirname(shared), 'npm-cache')},
      });
    }
    run(process.execPath, [shared, runtime], {cwd: runtime, shell: false});
  } else if (!complete(modules)) {
    if (fs.lstatSync(modules, {throwIfNoEntry: false})?.isSymbolicLink()) {
      throw new Error('共享依赖链接不完整，请先恢复对应运行组。');
    }
    run('npm', ['install', '--include=dev', '--include=optional', '--no-audit', '--no-fund', '--ignore-scripts'], {cwd: runtime});
  }
  if (!complete(modules)) throw new Error('本机运行包与 package.json 不一致：' + runtime);
  if (!inSkill && !complete(localModules)) {
    if (fs.lstatSync(localModules, {throwIfNoEntry: false})) {
      throw new Error('当期已有不同的依赖，请核对版本，未覆盖原目录：' + localModules);
    }
    fs.symlinkSync(fs.realpathSync(modules), localModules, process.platform === 'win32' ? 'junction' : 'dir');
  }
  console.log('✓ 本机运行包已就绪：' + runtime);
}

async function ensureFonts() {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'resources.json'), 'utf8'));
  fs.mkdirSync(fontCacheDir, {recursive: true});
  if (!inSkill) fs.mkdirSync(path.join(rootDir, 'public/fonts'), {recursive: true});

  for (const font of manifest.fonts) {
    const targetPath = path.join(rootDir, font.target);
    const cachedPath = path.join(fontCacheDir, path.basename(font.target));

    if (!inSkill && fs.existsSync(targetPath) && sha256File(targetPath) === font.sha256) {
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
    if (!inSkill) fs.copyFileSync(cachedPath, targetPath);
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

async function ensureBrowser() {
  const original = process.cwd();
  try {
    process.chdir(runtime);
    const browser = await runtimeRequire('@remotion/renderer').ensureBrowser({chromeMode: 'headless-shell'});
    if (!browser.path || !fs.existsSync(browser.path)) throw new Error('渲染浏览器未安装完成');
    console.log('✓ 渲染浏览器已就绪：' + browser.path);
  } finally {
    process.chdir(original);
  }
}

async function main() {
  console.log('=== 小滕风格模板 6.5 环境初始化 ===');
  checkFfmpeg();
  await ensureDependencies();
  await ensureFonts();
  if (inSkill) await ensureBrowser();
  if (wantWhisper) {
    const {resolveWhisper} = await import('./whisper.mjs');
    const files = await resolveWhisper(rootDir, true, runtimeRequire);
    console.log('✓ 字幕引擎与模型已就绪：', files.whisperExecutable, files.modelPath);
  }
  console.log('=== 初始化完成 ===');
}

main().catch((err) => {
  console.error('✗ 初始化失败:', err.message);
  process.exit(1);
});
