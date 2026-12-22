import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';

// 与 @remotion/install-whisper-cpp 4.0.484 中多语言 small 的发布大小一致。
const validModel = file => fs.existsSync(file) && fs.statSync(file).size === 487601967;
const validBinary = file => {
  try {
    fs.accessSync(file, fs.constants.X_OK);
    return fs.statSync(file).isFile() && fs.statSync(file).size > 0;
  } catch {
    return false;
  }
};

function findExistingWhisper(rootDir) {
  const exeName = process.platform === 'win32' ? 'main.exe' : 'main';
  const envExe = process.env.WHISPER_BIN;
  const envModel = process.env.WHISPER_MODEL;
  if (envExe && envModel && validBinary(envExe) && validModel(envModel)) {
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
    if (validBinary(exe) && validModel(model)) {
      return {whisperExecutable: exe, modelPath: model};
    }
  }
  return null;
}

export async function resolveWhisper(rootDir, autoInstall, load = createRequire(import.meta.url)) {
  const existing = findExistingWhisper(rootDir);
  if (existing) return existing;
  if (!autoInstall) throw new Error('未找到 Whisper.cpp 1.5.5 与多语言 small 模型。');
  const base = path.join(os.homedir(), '.cache', 'xiaoteng-template-6-5');
  const dir = path.join(base, 'whisper.cpp');
  const exe = process.platform === 'win32' ? 'main.exe' : 'main';
  const {installWhisperCpp, downloadWhisperModel} = load('@remotion/install-whisper-cpp');
  fs.mkdirSync(base, {recursive: true});
  const whisperExecutable = path.join(dir, exe);
  const modelPath = path.join(dir, 'ggml-small.bin');
  if (!validBinary(whisperExecutable)) {
    // 安装器需要不存在的目标目录。保留之前未完成的下载，避免覆盖已有文件。
    const stage = fs.mkdtempSync(path.join(base, 'install-'));
    const target = path.join(stage, 'whisper.cpp');
    const cwd = process.cwd();
    try {
      process.chdir(stage);
      await installWhisperCpp({to: target, version: '1.5.5'});
    } finally {
      process.chdir(cwd);
    }
    if (!validBinary(path.join(target, exe))) throw new Error('Whisper.cpp 未生成可执行文件');
    if (fs.existsSync(dir)) {
      if (validModel(modelPath)) fs.copyFileSync(modelPath, path.join(target, 'ggml-small.bin'));
      fs.renameSync(dir, path.join(stage, 'previous'));
    }
    fs.renameSync(target, dir);
    if (!fs.readdirSync(stage).length) fs.rmdirSync(stage);
  }
  if (!validModel(modelPath)) {
    const stage = fs.mkdtempSync(path.join(base, 'model-'));
    await downloadWhisperModel({model: 'small', folder: stage});
    const file = path.join(stage, 'ggml-small.bin');
    if (!validModel(file)) throw new Error('多语言 small 模型下载不完整');
    if (fs.existsSync(modelPath)) fs.renameSync(modelPath, path.join(stage, 'previous.bin'));
    fs.renameSync(file, modelPath);
    if (!fs.readdirSync(stage).length) fs.rmdirSync(stage);
  }
  return {whisperExecutable, modelPath};
}
