import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import episodeRaw from './episode.json';
import type {EpisodeBlueprint, EpisodeScene} from './types/episode';
import {GlobalFonts, PALETTE, SlimChapterRail, TRANS_OVERLAP, resolveToneColor} from './components/DesignSystem';
import {SubtitleOverlay} from './components/SubtitleOverlay';
import {
  RenderArchiveDiff,
  RenderHostMagazineCard,
  RenderKineticStatement,
  RenderMaterialBanners,
  RenderNewsprintCommunique,
  RenderOpeningHook,
  RenderPrismForkRibbons,
} from './modules/OpeningAndEditorial';
import {
  RenderDivergingBar3D,
  RenderFiscalSankeyFlow,
  RenderPolicyCompassOrbit,
  RenderRateWaterfallPair,
  RenderSlashedConsensus,
  RenderSplitPhotoDuel,
  RenderSwissPressureGauge,
} from './modules/DataAndSplit';
import {
  RenderBrassBalanceScale,
  RenderDualCitySparkHud,
  RenderEconomistLadder3D,
  RenderFramelessFloorLaser,
  RenderIvoryMagazineOutro,
  RenderThreeMaterialPillars,
} from './modules/MacroAndOutro';

export const episode = episodeRaw as unknown as EpisodeBlueprint;

const renderSceneModule = (scene: EpisodeScene) => {
  switch (scene.module) {
    case 'openingHook':
      return <RenderOpeningHook scene={scene} brand={episode.brand} />;
    case 'newsprintCommunique':
      return <RenderNewsprintCommunique scene={scene} />;
    case 'archiveDiff':
      return <RenderArchiveDiff scene={scene} />;
    case 'kineticStatement':
      return <RenderKineticStatement scene={scene} />;
    case 'prismForkRibbons':
      return <RenderPrismForkRibbons scene={scene} />;
    case 'hostMagazineCard':
      return <RenderHostMagazineCard scene={scene} brand={episode.brand} />;
    case 'materialBanners':
      return <RenderMaterialBanners scene={scene} />;
    case 'divergingBar3D':
      return <RenderDivergingBar3D scene={scene} />;
    case 'splitPhotoDuel':
      return <RenderSplitPhotoDuel scene={scene} />;
    case 'swissPressureGauge':
      return <RenderSwissPressureGauge scene={scene} />;
    case 'policyCompassOrbit':
      return <RenderPolicyCompassOrbit scene={scene} />;
    case 'rateWaterfallPair':
      return <RenderRateWaterfallPair scene={scene} />;
    case 'fiscalSankeyFlow':
      return <RenderFiscalSankeyFlow scene={scene} />;
    case 'slashedConsensus':
      return <RenderSlashedConsensus scene={scene} />;
    case 'dualCitySparkHud':
      return <RenderDualCitySparkHud scene={scene} />;
    case 'framelessFloorLaser':
      return <RenderFramelessFloorLaser scene={scene} />;
    case 'economistLadder3D':
      return <RenderEconomistLadder3D scene={scene} />;
    case 'brassBalanceScale':
      return <RenderBrassBalanceScale scene={scene} />;
    case 'threeMaterialPillars':
      return <RenderThreeMaterialPillars scene={scene} />;
    case 'ivoryMagazineOutro':
      return <RenderIvoryMagazineOutro scene={scene} brand={episode.brand} />;
    default:
      return null;
  }
};

export const MainComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const half = TRANS_OVERLAP / 2;

  const activeScene =
    episode.scenes.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? episode.scenes[episode.scenes.length - 1];

  const isLightSubtitle = Boolean(activeScene?.lightSubtitle || activeScene?.module === 'ivoryMagazineOutro');
  const subtitleAccent = resolveToneColor(activeScene?.subtitleTone ?? 'gold');

  const railChapters = episode.chapters.map((c) => ({
    id: c.id,
    navLabel: c.navLabel,
    startFrame: c.startFrame,
    endFrame: c.endFrame,
    accent: resolveToneColor(c.accentTone ?? 'gold'),
  }));

  return (
    <AbsoluteFill style={{backgroundColor: PALETTE.bgCharcoal, overflow: 'hidden'}}>
      <GlobalFonts />

      {/* Audio Layers (0ms voiceover + 17-cat catchy SFX & 5-stage studio BGM bed) */}
      {episode.audio.voiceoverSrc && <Audio src={staticFile(episode.audio.voiceoverSrc)} volume={1.0} />}
      {episode.audio.musicSfxBedSrc && <Audio src={staticFile(episode.audio.musicSfxBedSrc)} volume={1.0} />}

      {/* Render active scenes with smooth transition overlap */}
      {episode.scenes.map((scene) => {
        if (frame < scene.startFrame - half - 2 || frame > scene.endFrame + half + 2) return null;
        return (
          <React.Fragment key={scene.id}>
            {renderSceneModule(scene)}
          </React.Fragment>
        );
      })}

      {/* Top Warm Charcoal-Gold Chapter Rail (0px jitter) */}
      <SlimChapterRail chapters={railChapters} />

      {/* Bottom Centered Keyword-Highlighted Subtitle + Live RMS Audio Waveform */}
      <SubtitleOverlay
        captions={episode.captions}
        voiceLevels={episode.voiceLevels ?? []}
        accentColor={subtitleAccent}
        lightTheme={isLightSubtitle}
      />
    </AbsoluteFill>
  );
};
