import {createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {Readable, Transform} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {ROOT} from './_util.mjs';
import {probeMedia, publicFile, readMediaLedger} from './lib/media-files.mjs';

const [command, id, choice] = process.argv.slice(2);
const manifest = resolve(ROOT, '制作任务.json');
const ceiling = 180 * 1024 * 1024;
const headers = {'User-Agent': 'XiaotengVideoTemplate/5.1 (https://github.com/pensongchs/xiaoteng-video-style-template-5.1)'};
const api = 'https://commons.wikimedia.org/w/api.php';
if (!['search','fetch'].includes(command) || !id) throw Error('用法：npm run episode -- media search S01-video 或 npm run episode -- media fetch S01-video 页面ID');
if (!existsSync(manifest)) throw Error('先运行 npm run episode -- prepare 期名，生成制作任务.json。');
const tasks = JSON.parse(readFileSync(manifest, 'utf8')).shots.flatMap(({video,image}) => [video,image]);
const task = tasks.find((row) => row?.id === id);
if (!task?.query?.trim() || !/^S\d+-(video|image)$/.test(id)) throw Error(`制作任务缺少有效的素材编号或关键词：${id}`);
const video = id.endsWith('-video');
const expected = `media/本期素材/${id}.${video ? 'mp4' : 'jpg'}`;
if (task.path !== expected || (video && (!Number.isFinite(task.seconds) || task.seconds <= 0))) throw Error(`制作任务的输出路径或时长无效：${id}`);
const clean = (value) => String(value ?? '').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();

const query = async (params) => {
  const url = new URL(api);
  url.search = new URLSearchParams({
    action:'query', format:'json', formatversion:2, prop:'imageinfo', iiprop:'url|size|mime|extmetadata',
    iiextmetadatafilter:'LicenseShortName|LicenseUrl|Artist|Restrictions', ...params,
  }).toString();
  const response = await fetch(url, {headers, signal: AbortSignal.timeout(18000)});
  if (!response.ok) throw Error(`Wikimedia 请求失败 HTTP ${response.status}，可改用代理联网搜索。`);
  const result = await response.json();
  if (result.error) throw Error(result.error.info);
  return result.query?.pages ?? [];
};
const candidate = (page) => {
  const i = page.imageinfo?.[0];
  if (!i?.url?.startsWith('https://upload.wikimedia.org/') || !i.descriptionurl?.startsWith('https://commons.wikimedia.org/') || i.size > ceiling) return null;
  const meta = i.extmetadata ?? {};
  const license = clean(meta.LicenseShortName?.value);
  const licenseUrl = meta.LicenseUrl?.value ?? '';
  const author = clean(meta.Artist?.value);
  const publicDomain = /^CC0(?: 1\.0)?$|^Public domain$/i.test(license);
  const attribution = /^CC BY (?:1\.0|2\.0|2\.5|3\.0|4\.0)$/.test(license) &&
    /^https?:\/\/creativecommons\.org\/licenses\/by\/[0-9.]+\//.test(licenseUrl) && author;
  if ((!publicDomain && !attribution) || clean(meta.Restrictions?.value)) return null;
  if (video ? !/^(video\/|application\/ogg)/.test(i.mime) || i.width < 1920 || i.height < 1080 || i.width / i.height < 1.45
    : !/^image\/(jpeg|png|webp)$/.test(i.mime) || Math.max(i.width, i.height) < 1600) return null;
  return {pageid:page.pageid, title:page.title, sourcePage:i.descriptionurl, url:i.url, width:i.width, height:i.height,
    license, licenseUrl, author, attributionRequired:!publicDomain};
};

if (command === 'search') {
  const pages = await query({generator:'search', gsrnamespace:6, gsrlimit:16, gsrsearch:`${task.query} filetype:${video ? 'video' : 'bitmap'}`});
  const matches = pages.sort((a,b) => a.index - b.index).map(candidate).filter(Boolean);
  console.log(JSON.stringify(matches, null, 2));
  if (!matches.length) console.error('当前关键词没有合格候选。调整关键词或使用可用的网页搜索、生图工具。');
} else {
  if (!/^\d+$/.test(choice ?? '')) throw Error('下载前先核对原页内容，提供 search 返回的页面 ID。');
  const selected = candidate((await query({pageids:choice}))[0] ?? {});
  if (!selected) throw Error('该页面的尺寸、类型、许可或来源不符合本期要求。');
  const ledger = readMediaLedger();
  const target = resolve(ROOT, 'public', task.path);
  if (publicFile(task.path)) {
    if (ledger.assets?.some((row) => row.path === task.path && row.sourcePage === selected.sourcePage)) {
      console.log(`已下载并登记 ${task.path}`);
      process.exit(0);
    }
    throw Error(`已有素材 ${task.path}，保留该文件，请复用或改回新镜头编号。`);
  }
  mkdirSync(dirname(target), {recursive:true});
  const input = `${target}.${process.pid}.download`;
  const output = `${target}.${process.pid}.${video ? 'mp4' : 'jpg'}`;
  let received = 0;
  try {
    const response = await fetch(selected.url, {headers, redirect:'error', signal:AbortSignal.timeout(120000)});
    if (!response.ok || !response.body || Number(response.headers.get('content-length')) > ceiling) throw Error(`不能下载原文件 HTTP ${response.status}`);
    await pipeline(Readable.fromWeb(response.body), new Transform({
      transform(chunk, encoding, done) {
        received += chunk.length;
        if (received > ceiling) done(Error('下载尺寸超过 180 MB'));
        else done(null, chunk);
      },
    }), createWriteStream(input, {flags:'wx'}));
    const original = probeMedia(input);
    if (!original?.video || (video && (original.video.width < 1920 || original.video.height < 1080 || original.duration < task.seconds)) ||
      (!video && Math.max(original.video.width, original.video.height) < 1600)) throw Error('原始素材分辨率不足、无法解码或长度不足');
    const encoding = video ? ['-an','-t',String(Math.ceil(task.seconds + 1)),'-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart'] : ['-frames:v','1','-q:v','2','-update','1'];
    const run = spawnSync('ffmpeg', ['-nostdin','-v','error','-i',input,'-map','0:v:0', ...encoding,output], {stdio:'inherit'});
    if (run.status !== 0 || !probeMedia(output)?.video) throw Error('FFmpeg 转换失败，请检查本机 ffmpeg 和下载文件');
    const lock = resolve(ROOT, '.runtime', 'media-ledger.lock');
    mkdirSync(dirname(lock), {recursive:true});
    try { mkdirSync(lock); }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      throw Error('其他素材任务正在写入素材台账，请稍后重试。');
    }
    const journal = resolve(ROOT, `media_ledger.json.${process.pid}.tmp`);
    let published = false;
    try {
      const current = readMediaLedger();
      if (publicFile(task.path)) throw Error(`素材已由另一任务写入：${task.path}`);
      current.assets = [...(current.assets ?? []).filter((row) => row.path !== task.path), {
        ...selected, path:task.path, kind:video ? 'video' : 'image', query:task.query, usage:id, changes:video ? '裁切时长、去音轨、转为 H.264' : '转为 JPEG',
      }];
      writeFileSync(journal, JSON.stringify(current,null,2)+'\n');
      renameSync(output,target);
      published = true;
      renameSync(journal,resolve(ROOT,'media_ledger.json'));
    } catch (e) {
      if (published) rmSync(target,{force:true});
      throw e;
    } finally {
      rmSync(journal,{force:true});
      rmSync(lock,{recursive:true,force:true});
    }
    console.log(`已下载并登记 ${task.path}`);
  } finally {
    rmSync(input,{force:true});
    rmSync(output,{force:true});
  }
}
