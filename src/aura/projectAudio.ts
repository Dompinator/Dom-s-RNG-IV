/**
 * An aura song and a custom cutscene sound share one cloud document, so
 * together they must stay under a fixed size. Without this, the cutscene sound
 * was silently dropped whenever the song was large.
 */
import { shrinkAuraSong } from './audioEncoder';
import type { AuraProject } from './types';

/** Matches the combined limit used by the validator and the cloud upload. */
const COMBINED_LIMIT = 878_000;

export function needsAudioFit(project: AuraProject): boolean {
  const song = project.audio?.dataUrl.length ?? 0;
  const sfx = project.cutscene?.customAudio?.dataUrl.length ?? 0;
  return song > 0 && sfx > 0 && song + sfx > COMBINED_LIMIT;
}

/** Re-compresses the song (the whole track is kept) so both sounds fit. */
export async function fitProjectAudio(project: AuraProject): Promise<AuraProject> {
  if (!needsAudioFit(project)) return project;
  const limit = COMBINED_LIMIT - project.cutscene!.customAudio!.dataUrl.length;
  const audio = await shrinkAuraSong(project.audio!, limit);
  return { ...project, audio };
}
