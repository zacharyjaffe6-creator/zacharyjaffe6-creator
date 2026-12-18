import {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import gsap from 'gsap';

/**
 * GSAP piloté image par image (déterministe, compatible rendu Remotion) :
 * la timeline est créée en pause, puis « seek » au temps exact de l'image courante.
 */
export const useGsapTimeline = (construire: (tl: gsap.core.Timeline) => void) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scope = useRef<HTMLDivElement>(null);
  const tl = useMemo(() => gsap.timeline({paused: true}), []);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => construire(tl), scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    tl.seek(frame / fps, false);
  }, [frame, fps, tl]);
  return scope;
};
