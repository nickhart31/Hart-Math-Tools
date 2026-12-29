import {useState} from 'react';

/** The art being faded out, keyed so each change starts a fresh fade. */
export interface IArtFade {
  readonly from: string;
  readonly key: number;
}

/**
 * Remembers the art shown before the last change, so the new art can appear at once
 * underneath while the old one fades out on top: a crossfade without a gap.
 * Nothing fades on first show.
 */
export function useArtFade(art: string): IArtFade | undefined {
  const [shown, setShown] = useState(art);
  const [fade, setFade] = useState<IArtFade>();
  if (shown !== art) {
    // adjusting state during render: React re-renders straight away, before painting
    setShown(art);
    setFade({from: shown, key: (fade?.key ?? 0) + 1});
  }
  return fade;
}
