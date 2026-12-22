#!/usr/bin/env node
/**
 * 小滕风格模板 6.5 · 每期现搜现下高清实景取材工具（100% 正放、零倒放、自动生成目检接触表）
 * -----------------------------------------------------------------------------------------
 * 读取 work/media-plan.json，按清单下载并规范化为 1920x1080 30fps 正放 H.264 静音视频或高清配图。
 * 支持：
 * - Mixkit 直链流式截取（无需 API Key，例如 https://assets.mixkit.co/videos/40640/40640-1080.mp4）
 * - Pexels 视频 / 图片直链（或提供 PEXELS_API_KEY 自动解析）
 * - 任意可商用 HTTPS 1080p 视频/图片链接
 *
 * work/media-plan.json 格式示例：
 * {
 *   "items": [
 *     {
 *       "target": "video/v_01_skyline.mp4",
 *       "kind": "video",
 *       "url": "https://assets.mixkit.co/videos/40640/40640-1080.mp4",
 *       "durationSec": 14,
 *       "startSec": 0,
 *       "desc": "黄昏蓝调都市摩天楼群航拍",
 *       "license": "Mixkit Free License"
 *     }
 *   ]
 * }
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const planPath = path.resolve(process.argv[2] || path.join(rootDir, 'work/media-plan.json'));

if (!fs.existsSync(planPath)) {
  console.error(`找不到取材清单：${planPath}`);
  console.error('请先创建 work/media-plan.json（参考 references/字幕3.0与素材取材指南.md）。');
  process.exit(1);
}

const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
const items = plan.items ?? [];
if (!items.length) {
  console.error('work/media-plan.json 中 items 为空。');
  process.exit(1);
}

const thumbsDir = path.join(rootDir, 'work/media-thumbs');
fs.mkdirSync(thumbsDir, {recursive: true});
const manifestEntries = [];

async function fetchImage(url, dstPath) {
  const res = await fetch(url, {headers: {'User-Agent': 'Mozilla/5.0'}, redirect: 'follow', signal: AbortSignal.timeout(45000)});
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  fs.mkdirSync(path.dirname(dstPath), {recursive: true});
  fs.writeFileSync(dstPath, Buffer.from(await res.arrayBuffer()));
}

async function main() {
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const dst = path.join(rootDir, 'public', it.target);
    fs.mkdirSync(path.dirname(dst), {recursive: true});

    if (it.kind === 'video') {
      const startSec = Number(it.startSec ?? 0);
      const durSec = Math.max(4, Number(it.durationSec ?? 12));
      console.log(`[${i + 1}/${items.length}] 流式截取 1080p 正放视频 -> public/${it.target} (${durSec}s)`);
      // Stream-trim directly over HTTP so we never download bloated 100MB+ originals!
      execFileSync('ffmpeg', [
        '-y', '-v', 'error',
        ...(startSec > 0 ? ['-ss', String(startSec)] : []),
        '-i', it.url,
        '-t', String(durSec),
        '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30',
        '-an',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p',
        dst,
      ], {stdio: 'inherit'});

      const probeDur = Number(
        execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', dst], {encoding: 'utf8'}).trim()
      );
      if (probeDur < durSec - 0.8) {
        console.warn(`⚠ 警告：public/${it.target} 实际时长 ${probeDur.toFixed(1)}s 小于目标 ${durSec}s，请确认该段长度或换更长实景（严禁倒放循环）。`);
      }

      const thumb = path.join(thumbsDir, `${String(i + 1).padStart(2, '0')}.jpg`);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(Math.min(2, probeDur / 2)), '-i', dst, '-frames:v', '1', '-vf', 'scale=640:360', '-q:v', '3', thumb]);
      manifestEntries.push({...it, actualDurationSec: Number(probeDur.toFixed(2)), forwardOnly: true, thumb});
    } else {
      console.log(`[${i + 1}/${items.length}] 下载高清配图 -> public/${it.target}`);
      await fetchImage(it.url, dst);
      const thumb = path.join(thumbsDir, `${String(i + 1).padStart(2, '0')}.jpg`);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', dst, '-vf', 'scale=640:360:force_original_aspect_ratio=increase,crop=640:360', '-q:v', '3', thumb]);
      manifestEntries.push({...it, thumb});
    }
  }

  // Build visual audit contact sheet (zero drawtext dependency!)
  const cols = Math.min(4, manifestEntries.length);
  const rows = Math.ceil(manifestEntries.length / cols);
  const sheetPath = path.join(rootDir, 'work/media-contact-sheet.jpg');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-framerate', '1',
    '-i', path.join(thumbsDir, '%02d.jpg'),
    '-vf', `tile=${cols}x${rows}:padding=6:margin=6:color=#141312`,
    '-frames:v', '1', '-q:v', '3',
    sheetPath,
  ]);

  fs.writeFileSync(path.join(rootDir, 'work/media-manifest.json'), JSON.stringify({generatedAt: new Date().toISOString(), items: manifestEntries}, null, 2));
  console.log(`\n✓ 素材采集完成（共 ${manifestEntries.length} 条），请人工/AI 目检接触表排除外文招牌、水印、国旗或宗教建筑：`);
  console.log(`  work/media-contact-sheet.jpg`);
}

main().catch((err) => {
  console.error('✗ 素材采集失败:', err.message);
  process.exit(1);
});
