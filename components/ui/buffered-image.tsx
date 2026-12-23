'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import './buffered-image.css';

type LoadState = 'loading' | 'loaded' | 'instant' | 'error';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type BufferedImageProps = ImageProps & {
  /** Extra classes for the outer buffer wrapper (e.g. radius / shadow). */
  frameClassName?: string;
  /** Stretch wrapper height to 100% of an aspect-ratio / flex parent. */
  fillContainer?: boolean;
  /** Surface tone of the subtle editorial shimmer placeholder. */
  shimmerTone?: 'light' | 'dark';
};

export function BufferedImage({
  frameClassName,
  fillContainer = false,
  shimmerTone = 'light',
  className,
  onLoad,
  onError,
  src,
  ...rest
}: BufferedImageProps) {
  const frameRef = useRef<HTMLSpanElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const activeSrcRef = useRef(src);

  const setFrameState = useCallback((next: LoadState) => {
    if (frameRef.current) {
      frameRef.current.dataset.state = next;
    }
  }, []);

  // Synchronously detect already-cached or pre-hydration completed images before
  // paint so revisiting or switching cached frames never flashes the shimmer.
  useIsomorphicLayoutEffect(() => {
    activeSrcRef.current = src;
    const img = imgRef.current;
    if (img && img.complete && (img.currentSrc || img.getAttribute('src'))) {
      if (img.naturalWidth > 0) {
        setFrameState('instant');
      } else {
        setFrameState('error');
      }
      return;
    }
    setFrameState('loading');
  }, [src, setFrameState]);

  const handleLoad = useCallback(
    (event: React.SyntheticEvent<HTMLImageElement>) => {
      const img = event.currentTarget;
      const targetSrc = src;

      const reveal = () => {
        if (activeSrcRef.current !== targetSrc) return;
        const current = frameRef.current?.dataset.state;
        if (current !== 'instant') {
          setFrameState('loaded');
        }
      };

      if (typeof img.decode === 'function') {
        void img
          .decode()
          .catch(() => {})
          .finally(reveal);
      } else {
        reveal();
      }
      onLoad?.(event);
    },
    [onLoad, setFrameState, src],
  );

  const handleError = useCallback(
    (event: React.SyntheticEvent<HTMLImageElement>) => {
      if (activeSrcRef.current === src) {
        setFrameState('error');
      }
      onError?.(event);
    },
    [onError, setFrameState, src],
  );

  return (
    <span
      ref={frameRef}
      className={cn(
        'buffered-img',
        fillContainer && 'buffered-img--fill',
        shimmerTone === 'dark' && 'buffered-img--dark',
        frameClassName,
      )}
      data-state="loading"
    >
      <Image
        ref={imgRef}
        src={src}
        className={cn('buffered-img__media', className)}
        onLoad={handleLoad}
        onError={handleError}
        {...rest}
      />
      <span className="buffered-img__shimmer" aria-hidden="true" />
    </span>
  );
}
