#!/usr/bin/env node
/**
 * 在用户指定工作目录初始化干净的单期工程（绝不污染 Skill 安装目录）
 * 用法：node <SKILL_ROOT>/scripts/create-project.mjs <当期工程目录>
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(__dirname, '..');
const targetArg = process.argv[2];

if (!targetArg) {
  console.error('用法：node scripts/create-project.mjs <当期工程目录路径>');
  process.exit(1);
}

const projectRoot = path.resolve(targetArg);
if (projectRoot === skillRoot || projectRoot.startsWith(skillRoot + path.sep)) {
  console.error('错误：不能把单期工程创建在 Skill 安装目录内部，请指定独立的工作目录。');
  process.exit(1);
}

fs.mkdirSync(projectRoot, {recursive: true});

const copyItems = [
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'remotion.config.ts',
  '.gitignore',
  'src',
  'scripts',
  'tools',
];

for (const item of copyItems) {
  const srcPath = path.join(skillRoot, item);
  const dstPath = path.join(projectRoot, item);
  if (!fs.existsSync(srcPath)) continue;
  fs.cpSync(srcPath, dstPath, {recursive: true, force: true});
}

for (const dir of ['public/fonts', 'public/audio', 'public/video', 'public/images', 'subtitles', 'work', 'preview', 'out']) {
  fs.mkdirSync(path.join(projectRoot, dir), {recursive: true});
}

console.log(`✓ 已初始化小滕风格模板 6.5 单期工程：${projectRoot}`);
console.log('下一步：');
console.log(`  1) cd "${projectRoot}"`);
console.log('  2) npm run setup');
console.log('  3) npm run captions -- "/路径/口播音频.mp3" "当期中文主题"');
