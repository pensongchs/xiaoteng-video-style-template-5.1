import {formatSrtTime} from '../tools/subtitle3/pipeline.mjs';

// 成片和 SRT 使用同一份校对稿，保留句间停顿与首句偏移。
export function finalSubtitles({fps, totalFrames, captions, isDemo}) {
  if (isDemo || !captions?.length || !(fps > 0)) throw new Error('缺少当期字幕或帧率');
  const time = frame => formatSrtTime(frame * 1000 / fps);
  return captions.map(({startFrame, endFrame, text}, index) => {
    if (!Number.isInteger(startFrame) || !Number.isInteger(endFrame) ||
        startFrame < 0 || endFrame <= startFrame || endFrame > totalFrames || !text?.trim()) {
      throw new Error('请检查第 ' + (index + 1) + ' 条字幕及时间码');
    }
    return [index + 1, time(startFrame) + ' --> ' + time(endFrame), text.trim()].join('\n');
  }).join('\n\n') + '\n';
}
