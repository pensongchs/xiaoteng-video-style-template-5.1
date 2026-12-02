// 5.1 出片前强制检查。任一失败则渲染视为无效。
//   npm run verify
//   npm run verify -- --quick  单期导出的轻量预检
//   npm run verify -- --dom    定位需要浏览器检查的排版问题
import {spawnSync} from 'node:child_process';
import {readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {ensurePreviewAudio} from './preview-audio.mjs';
import {ensureEpisode} from './episode.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
process.chdir(root);
const argv = process.argv.slice(2);
const quick = argv.includes('--quick');
const dom = argv.includes('--dom');
if (argv.includes('--opening')) {
  await import('./check-style.mjs');
  const {openingConfig} = await import('../src/opening/openingConfig.ts');
  const {openingFaults} = await import('../src/opening/openingBeats.ts');
  const {assetFaults} = await import('./lib/production-checks.mjs');
  const errors = [...openingFaults(openingConfig), ...assetFaults([], {...openingConfig, enabled:true})];
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('✓ 片头时间、文字与素材通过');
  process.exit(0);
}
ensurePreviewAudio(root);

// 未配置真实镜头时明确阻断，避免样例与本期口播混用。
const episode = ensureEpisode();
const plan = existsSync('episode-plan.json') ? JSON.parse(readFileSync('episode-plan.json', 'utf8')) : null;
if (!episode.previewOnly && String(plan?.purpose ?? '').includes('安装样例')) {
  console.error('✗ 检测到安装示例镜头与真实口播混用：请按本期口播替换 shots.ts 和 episode-plan.json，再重新运行 verify。');
  process.exit(1);
}
const {SHOTS} = await import('../src/demo/shots.ts');
if (!SHOTS.length) {
  console.error('✗ 本期镜头表为空：请根据口播与时间码完成选材、正式版式、锚点和 episode-plan.json，然后重新运行 verify。');
  process.exit(1);
}

const steps = [
  {name: '播前计划检查（口播起点入场/连线时序/卡面出处/片头节拍；纯静态，不渲染）', cmd: ['--experimental-strip-types', '--no-warnings', 'scripts/plan-check.mjs']},
  ...(!quick ? [
    {name: 'TypeScript', cmd: ['node_modules/typescript/bin/tsc', '--noEmit']},
    {name: '风格指纹', cmd: ['scripts/check-style.mjs']},
    {name: '颜色守卫', cmd: ['scripts/check-colors.mjs']},
    {name: '可读性/字阶', cmd: ['--experimental-strip-types', '--no-warnings', 'scripts/check-readability.mjs']},
    {name: '卡面内容守卫（占位字/空大圆大卡/稀疏长条卡/非墨蓝玻璃色）', cmd: ['--experimental-strip-types', '--no-warnings', 'scripts/check-card-content.mjs']},
    {name: '约束', cmd: ['--experimental-strip-types', '--no-warnings', 'scripts/check-constraints.mjs']},
    {name: '定格冻结', cmd: ['scripts/check-freeze.cjs']},
    {name: '顺序与连线', cmd: ['scripts/check-sequence.cjs']},
  ] : []),
];
if (quick && !episode.previewOnly) {
  steps.push({name: '准备本期背景亮度', cmd: ['--no-warnings', 'scripts/sample-luma.mjs', '--episode-only']});
}
const layoutArgs = ['--no-warnings', 'scripts/check-layout.mjs', '--planned'];
if (quick) layoutArgs.push('--quick');
if (dom && !episode.previewOnly) layoutArgs.push('--dom', ...argv.filter((arg) => arg.startsWith('--palette=')));
steps.push({name: dom && !episode.previewOnly ? '本期画面与字幕' : '镜头表与静态排版', cmd: layoutArgs});
if (dom && episode.previewOnly) {
  steps.push({name: '版式样例画面', cmd: ['--no-warnings', 'scripts/cards51-domcheck.mjs']});
}

let failed = 0;
for (const s of steps) {
  console.log(`\n—— ${s.name} ——`);
  const r = spawnSync(process.execPath, s.cmd, {stdio: 'inherit', cwd: root});
  if (r.error) { console.error(r.error); failed++; continue; }
  if (r.status !== 0) { console.error(`✗ ${s.name} 失败`); failed++; if (quick || dom) break; }
}
if (failed) {
  console.error(`\n✗ verify 未通过（${failed} 项）。渲染结果不能视为有效成片，禁止把失败当成风格已对齐。`);
  process.exit(1);
}
console.log(quick ? '\n✓ 本期预检通过' : '\n✓ 5.1.5 模板完整检查通过');
