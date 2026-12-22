#!/usr/bin/env node
/**
 * 小滕风格模板 6.5 · 全片关键帧审片生成器 (npm run stills)
 * 为 src/episode.json 的每一幕输出 1 张 1920x1080 稳态关键帧 JPEG，并自动拼出总览接触表 preview/00_全片审片总览.jpg。
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const ep = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/episode.json'), 'utf8'));
const outDir = path.join(rootDir, 'preview');
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});

async function main() {
  console.log('正在打包 Remotion 工程以输出审片关键帧...');
  const serveUrl = await bundle({
    entryPoint: path.join(rootDir, 'src/index.ts'),
    publicDir: path.join(rootDir, 'public'),
  });
  const comp = await selectComposition({serveUrl, id: 'MainVideo'});

  const thumbsDir = path.join(outDir, '.thumbs');
  fs.mkdirSync(thumbsDir, {recursive: true});

  for (let i = 0; i < ep.scenes.length; i++) {
    const s = ep.scenes[i];
    const span = s.endFrame - s.startFrame;
    const frame = Math.min(
      s.endFrame - 12,
      Math.max(s.startFrame + 10, s.previewAtFrame ?? Math.round(s.startFrame + span * 0.72))
    );
    const fileName = `${String(i + 1).padStart(2, '0')}_${s.id}_${s.module}_f${frame}.jpg`;
    const dst = path.join(outDir, fileName);
    await renderStill({
      composition: comp,
      serveUrl,
      frame,
      output: dst,
      imageFormat: 'jpeg',
      jpegQuality: 90,
    });
    const thumb = path.join(thumbsDir, `${String(i + 1).padStart(2, '0')}.jpg`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', dst, '-vf', 'scale=640:360', '-q:v', '3', thumb]);
    console.log(`✓ [${i + 1}/${ep.scenes.length}] ${fileName}`);
  }

  const cols = Math.min(4, ep.scenes.length);
  const rows = Math.ceil(ep.scenes.length / cols);
  const mosaic = path.join(outDir, '00_全片审片总览.jpg');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-framerate', '1',
    '-i', path.join(thumbsDir, '%02d.jpg'),
    '-vf', `tile=${cols}x${rows}:padding=6:margin=6:color=#141312`,
    '-frames:v', '1', '-q:v', '3',
    mosaic,
  ]);
  fs.rmSync(thumbsDir, {recursive: true, force: true});
  console.log(`\n✓ 全部审片帧已输出至 preview/，总览图：preview/00_全片审片总览.jpg`);
}

main().catch((err) => {
  console.error('✗ 审片出图失败:', err);
  process.exit(1);
});
