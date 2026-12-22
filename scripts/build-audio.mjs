#!/usr/bin/env node
/**
 * 小滕风格模板 6.5 · 抓耳实录音效 + 五阶录音室配乐混音引擎
 * -----------------------------------------------------------
 * 1. 自动按需下载并全局缓存 17 类真实录音室 Mixkit 音效（~/.cache/xiaoteng-template-6-5/audio/），仓库不囤音频文件
 * 2. 自动按需下载并全局缓存 3 首免费商用真实录音室管弦/钢琴纯音乐（Silent Descent / Driving Ambition / Dreaming Big）
 * 3. 对音效施加 2.8–5.2kHz 明亮度提振（+4.5 dB 抓耳存在感），按真实人声包络做 14% 轻避让；
 *    对配乐施加 2.2kHz -3dB 人声口袋避让 EQ + 温和侧链压低；
 * 4. 按 10ms RMS 包络自动找每条音效峰值并精准对齐动作帧（±1 帧）；
 * 5. 输出 public/audio/music_sfx_bed.wav 与 public/audio/audio-manifest.json，并自动把 voiceLevels 同步写入 src/episode.json。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cacheAudioDir = path.join(os.homedir(), '.cache', 'xiaoteng-template-6-5', 'audio');
const sfxCacheDir = path.join(cacheAudioDir, 'sfx');
const musicCacheDir = path.join(cacheAudioDir, 'music');
fs.mkdirSync(sfxCacheDir, {recursive: true});
fs.mkdirSync(musicCacheDir, {recursive: true});

const episodePath = path.join(rootDir, 'src/episode.json');
const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
const FPS = episode.fps || 30;
const TOTAL_FRAMES = episode.totalFrames;
const SR = 48000;
const durationSec = TOTAL_FRAMES / FPS;
const N = Math.ceil(durationSec * SR);

export const BGM_LIBRARY = {
  silent_descent: {
    id: 'mixkit_614',
    name: 'Silent Descent (Mixkit 614 · 悬念钢琴低音)',
    url: 'https://assets.mixkit.co/music/614/614.mp3',
  },
  driving_ambition: {
    id: 'mixkit_32',
    name: 'Driving Ambition (Mixkit 32 · 律动钢琴与推进弦乐)',
    url: 'https://assets.mixkit.co/music/32/32.mp3',
  },
  dreaming_big: {
    id: 'mixkit_31',
    name: 'Dreaming Big (Mixkit 31 · 暖心上扬管弦钢琴)',
    url: 'https://assets.mixkit.co/music/31/31.mp3',
  },
};

export const SFX_SPECS = {
  impact_slam: {mixkitId: '788', maxKeep: 0.95, eq: 'highpass=f=36,equalizer=f=80:t=q:w=1.0:g=4.5,equalizer=f=3200:t=q:w=1.2:g=2.5'},
  bass_drop: {mixkitId: '2298', maxKeep: 1.05, eq: 'highpass=f=32,lowpass=f=1800,equalizer=f=68:t=q:w=1.0:g=5.0'},
  drum_stamp: {mixkitId: '488', maxKeep: 0.72, eq: 'highpass=f=45,equalizer=f=110:t=q:w=1.1:g=4.0,equalizer=f=2800:t=q:w=1.2:g=2.5'},
  water_splash: {mixkitId: '1311', maxKeep: 0.92, eq: 'highpass=f=220,equalizer=f=4500:t=q:w=1.1:g=3.5'},
  paper_flip: {mixkitId: '1104', maxKeep: 0.45, eq: 'highpass=f=260,equalizer=f=3800:t=q:w=1.2:g=3.5'},
  coin_sparkle: {mixkitId: '1993', maxKeep: 0.80, eq: 'highpass=f=420,equalizer=f=5200:t=q:w=1.2:g=3.0'},
  magic_sweep: {mixkitId: '2350', maxKeep: 1.00, eq: 'highpass=f=340,equalizer=f=4200:t=q:w=1.2:g=2.8'},
  gear_lock: {mixkitId: '1131', maxKeep: 0.34, eq: 'highpass=f=220,equalizer=f=3400:t=q:w=1.1:g=3.5'},
  type_tick: {mixkitId: '1386', maxKeep: 0.24, eq: 'highpass=f=300,equalizer=f=4000:t=q:w=1.2:g=3.8'},
  mouse_click: {mixkitId: '1113', maxKeep: 0.28, eq: 'highpass=f=280,equalizer=f=4200:t=q:w=1.2:g=4.0'},
  fast_swoosh: {mixkitId: '1486', maxKeep: 0.62, eq: 'highpass=f=160,equalizer=f=2600:t=q:w=1.1:g=2.5'},
  whoosh_air: {mixkitId: '1492', maxKeep: 0.85, eq: 'highpass=f=110,equalizer=f=240:t=q:w=1.1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=2.0'},
  glass_tick: {mixkitId: '2568', maxKeep: 0.28, eq: 'highpass=f=240,equalizer=f=4200:t=q:w=1.2:g=3.5'},
  shutter_snap: {mixkitId: '1430', maxKeep: 0.38, eq: 'highpass=f=200,equalizer=f=3800:t=q:w=1.2:g=3.2'},
  chime_ok: {mixkitId: '2354', maxKeep: 0.72, eq: 'highpass=f=280,equalizer=f=4400:t=q:w=1.2:g=3.0'},
  alert_buzz: {mixkitId: '2182', maxKeep: 0.65, eq: 'highpass=f=55,lowpass=f=3400,equalizer=f=115:t=q:w=1.1:g=3.8'},
  pop_bubble: {mixkitId: '2358', maxKeep: 0.32, eq: 'highpass=f=160,equalizer=f=3200:t=q:w=1.2:g=3.2'},
};

async function ensureMusicTrack(trackKey) {
  const t = BGM_LIBRARY[trackKey];
  if (!t) throw new Error(`未知配乐曲目：${trackKey}（可选：silent_descent | driving_ambition | dreaming_big）`);
  const dst = path.join(musicCacheDir, `${t.id}.mp3`);
  if (fs.existsSync(dst) && fs.statSync(dst).size > 200000) return {path: dst, meta: t};
  console.log(`↓ 下载录音室配乐 ${t.name}...`);
  const res = await fetch(t.url, {headers: {'User-Agent': 'Mozilla/5.0'}, signal: AbortSignal.timeout(45000)});
  if (!res.ok) throw new Error(`下载配乐失败 HTTP ${res.status}: ${t.url}`);
  fs.writeFileSync(dst, Buffer.from(await res.arrayBuffer()));
  return {path: dst, meta: t};
}

async function ensureStudioSFX(catName) {
  const spec = SFX_SPECS[catName];
  if (!spec) throw new Error(`未知音效类别：${catName}`);
  const cleanWav = path.join(sfxCacheDir, `v65_${catName}.wav`);
  if (fs.existsSync(cleanWav) && fs.statSync(cleanWav).size > 2000) {
    return {wav: cleanWav, source: `Mixkit SFX #${spec.mixkitId}`};
  }
  const tmpMp3 = path.join(sfxCacheDir, `${catName}_${spec.mixkitId}.mp3`);
  if (!fs.existsSync(tmpMp3) || fs.statSync(tmpMp3).size < 800) {
    const mp3Url = `https://assets.mixkit.co/active_storage/sfx/${spec.mixkitId}/${spec.mixkitId}-preview.mp3`;
    const res = await fetch(mp3Url, {headers: {'User-Agent': 'Mozilla/5.0'}, signal: AbortSignal.timeout(20000)});
    if (!res.ok) throw new Error(`下载音效失败 HTTP ${res.status}: ${mp3Url}`);
    fs.writeFileSync(tmpMp3, Buffer.from(await res.arrayBuffer()));
  }
  execFileSync('ffmpeg', [
    '-y', '-v', 'error', '-i', tmpMp3,
    '-t', String(spec.maxKeep),
    '-af', `silenceremove=start_periods=1:start_threshold=-45dB:start_duration=0.008,${spec.eq},afade=t=in:d=0.004,afade=t=out:st=${Math.max(0.05, spec.maxKeep - 0.08).toFixed(3)}:d=0.08,loudnorm=I=-13.5:TP=-1.0:LRA=7`,
    '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', cleanWav,
  ]);
  return {wav: cleanWav, source: `Mixkit SFX #${spec.mixkitId}`};
}

function decodeAudioToStereoFloat(filePath, extraFilter = '') {
  const args = ['-v', 'error', '-i', filePath];
  if (extraFilter) args.push('-af', extraFilter);
  args.push('-ac', '2', '-ar', String(SR), '-f', 'f32le', '-');
  const buf = execFileSync('ffmpeg', args, {maxBuffer: 256 * 1024 * 1024});
  const f32 = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
  const frames = f32.length / 2;
  const L = new Float32Array(frames);
  const R = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    L[i] = f32[i * 2];
    R[i] = f32[i * 2 + 1];
  }
  return {L, R, frames};
}

function parseWavStereoFloat(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 12;
  let channels = 2;
  let dataOffset = 44;
  let dataSize = buf.length - 44;
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    if (id === 'fmt ') channels = buf.readUInt16LE(pos + 10);
    else if (id === 'data') {
      dataOffset = pos + 8;
      dataSize = Math.min(size, buf.length - dataOffset);
      break;
    }
    pos += 8 + size + (size % 2);
  }
  const frames = Math.floor(dataSize / (2 * channels));
  const L = new Float32Array(frames);
  const R = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    const o = dataOffset + i * 2 * channels;
    const vl = buf.readInt16LE(o) / 32768;
    const vr = channels > 1 ? buf.readInt16LE(o + 2) / 32768 : vl;
    L[i] = vl;
    R[i] = vr;
  }
  return {L, R, frames};
}

function findRmsPeakOffset(L, R) {
  const win = Math.floor(0.01 * SR);
  let maxE = -1;
  let peakIdx = 0;
  for (let i = 0; i < Math.min(L.length, Math.floor(0.32 * SR)); i += Math.floor(win / 2)) {
    let e = 0;
    const end = Math.min(L.length, i + win);
    for (let j = i; j < end; j++) e += L[j] * L[j] + R[j] * R[j];
    if (e > maxE) {
      maxE = e;
      peakIdx = i + Math.floor(win / 2);
    }
  }
  return peakIdx;
}

function writeWavStereo(filePath, L, R) {
  const frames = L.length;
  const dataSize = frames * 4;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < frames; i++) {
    const sl = Math.max(-1, Math.min(1, Math.tanh(L[i] * 0.96) / Math.tanh(0.96)));
    const sr = Math.max(-1, Math.min(1, Math.tanh(R[i] * 0.96) / Math.tanh(0.96)));
    buf.writeInt16LE(Math.round(sl * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(sr * 32767), 44 + i * 4 + 2);
  }
  fs.mkdirSync(path.dirname(filePath), {recursive: true});
  fs.writeFileSync(filePath, buf);
}

async function main() {
  console.log(`=== 小滕风格模板 6.5 音频引擎 (${durationSec.toFixed(2)}s / ${TOTAL_FRAMES} 帧 @ 48kHz Stereo) ===`);

  const outL = new Float32Array(N);
  const outR = new Float32Array(N);

  // 1. Optional Voiceover Envelope for Ducking + Live Subtitle Waveform
  const voiceEnv = new Float32Array(N);
  const voSrc = episode.audio?.voiceoverSrc ? path.join(rootDir, 'public', episode.audio.voiceoverSrc) : null;
  if (voSrc && fs.existsSync(voSrc)) {
    const vo = parseWavStereoFloat(voSrc);
    let env = 0;
    const atk = 0.0028;
    const rel = 0.00018;
    for (let i = 0; i < N; i++) {
      const s = i < vo.frames ? Math.max(Math.abs(vo.L[i]), Math.abs(vo.R[i])) : 0;
      env += (s > env ? atk : rel) * (s - env);
      voiceEnv[i] = Math.min(1, env * 5.2);
    }
    // Sync per-frame voiceLevels back into episode.json
    const spf = Math.floor(SR / FPS);
    const levels = [];
    for (let f = 0; f < TOTAL_FRAMES; f++) {
      const idx = Math.min(N - 1, f * spf + Math.floor(spf / 2));
      levels.push(Number(voiceEnv[idx].toFixed(3)));
    }
    episode.voiceLevels = levels;
    console.log(`✓ 已载入人声包络并同步 ${levels.length} 帧音浪数据。`);
  } else {
    console.log('↷ 当前工程未配置真人原声 voiceover.wav（样片模式），跳过人声避让计算。');
  }

  // 2. Render Multi-Stage Real Studio Orchestral/Piano BGM
  const bgmStages = episode.audio?.bgmStages ?? [];
  const loadedBgm = {};
  for (const st of bgmStages) {
    if (!loadedBgm[st.track]) {
      const {path: mp3Path, meta} = await ensureMusicTrack(st.track);
      const pcm = decodeAudioToStereoFloat(mp3Path, 'highpass=f=36,equalizer=f=2200:t=q:w=1.1:g=-3.0,lowpass=f=15000');
      loadedBgm[st.track] = {pcm, meta};
    }
    const {pcm} = loadedBgm[st.track];
    const s0 = Math.max(0, Math.floor(st.startSec * SR));
    const s1 = Math.min(N, Math.ceil(st.endSec * SR));
    const fadeSamples = Math.floor(1.4 * SR);
    const offsetSamples = Math.floor((st.offsetSec ?? 0) * SR);
    const baseGain = st.gain ?? 0.19;

    for (let i = s0; i < s1; i++) {
      const local = i - s0;
      const remain = s1 - 1 - i;
      let env = 1;
      if (local < fadeSamples) env = Math.min(env, local / fadeSamples);
      if (remain < fadeSamples) env = Math.min(env, remain / fadeSamples);
      // Gentle sidechain ducking when narrator speaks (preserves musical energy without muddying voice!)
      const duck = 1 - 0.34 * voiceEnv[i];
      const srcIdx = (offsetSamples + local) % pcm.frames;
      const g = baseGain * env * duck;
      outL[i] += pcm.L[srcIdx] * g;
      outR[i] += pcm.R[srcIdx] * g;
    }
  }
  console.log(`✓ 已混入 ${bgmStages.length} 段真实录音室情绪配乐。`);

  // 3. Mix 17-Category Catchy Studio SFX (Peak-Aligned ±1 frame, +4.5dB Presence!)
  const sfxEvents = episode.audio?.sfxEvents ?? [];
  const usedCats = [...new Set(sfxEvents.map((e) => e.cat))];
  const loadedSfx = {};
  for (const cat of usedCats) {
    const info = await ensureStudioSFX(cat);
    const pcm = parseWavStereoFloat(info.wav);
    const peakOffset = findRmsPeakOffset(pcm.L, pcm.R);
    loadedSfx[cat] = {pcm, peakOffset, source: info.source};
  }

  for (const ev of sfxEvents) {
    const entry = loadedSfx[ev.cat];
    if (!entry) continue;
    const targetSample = Math.round((ev.frame / FPS) * SR);
    const startSample = targetSample - entry.peakOffset;
    const isHeavy = ['impact_slam', 'bass_drop', 'drum_stamp', 'water_splash'].includes(ev.cat);
    const baseMult = isHeavy ? 0.84 : 0.72;
    const gain = (ev.gain ?? 0.72) * baseMult;

    for (let j = 0; j < entry.pcm.frames; j++) {
      const idx = startSample + j;
      if (idx < 0 || idx >= N) continue;
      // Light 14% voice ducking keeps SFX vivid and ear-grabbing on mobile speakers!
      const duck = 1 - 0.14 * voiceEnv[idx];
      outL[idx] += entry.pcm.L[j] * gain * duck;
      outR[idx] += entry.pcm.R[j] * gain * duck;
    }
  }

  const outWav = path.join(rootDir, 'public/audio/music_sfx_bed.wav');
  writeWavStereo(outWav, outL, outR);

  // Sync musicSfxBedSrc back into src/episode.json
  episode.audio = episode.audio || {};
  episode.audio.musicSfxBedSrc = 'audio/music_sfx_bed.wav';
  fs.writeFileSync(episodePath, JSON.stringify(episode, null, 2) + '\n');

  const manifest = {
    engine: 'xiaoteng-style-template-6.5',
    generatedAt: new Date().toISOString(),
    durationSec: Number(durationSec.toFixed(3)),
    bgmTracksUsed: Object.values(loadedBgm).map((x) => x.meta),
    sfxCategoriesUsed: Object.fromEntries(
      Object.entries(loadedSfx).map(([k, v]) => [k, {source: v.source, peakOffsetMs: Number(((v.peakOffset / SR) * 1000).toFixed(1))}])
    ),
    sfxEventCount: sfxEvents.length,
  };
  fs.writeFileSync(path.join(rootDir, 'public/audio/audio-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  console.log(`✓ 已完成 ${sfxEvents.length} 处抓耳实录音效混音（覆盖 ${usedCats.length} 类）-> public/audio/music_sfx_bed.wav`);
}

main().catch((err) => {
  console.error('✗ 音频合成失败:', err.message);
  process.exit(1);
});
