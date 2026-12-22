import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import './editorial-plate.css';

export type EditorialPlatePadding = 'default' | 'compact' | 'generous' | 'none';
export type EditorialPlateAlign = 'stretch' | 'center';

export type EditorialPlateProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /** Primary visual, diagram, or object mounted inside the matte grey surface. */
  children: ReactNode;
  /** Optional centered caption displayed beneath the surface. */
  caption?: ReactNode;
  /** Optional edge-to-edge header strip inside the top of the surface. */
  header?: ReactNode;
  /** Optional edge-to-edge footer strip inside the bottom of the surface. */
  footer?: ReactNode;
  /** Inner stage padding preset aligned to the 4px spacing scale. */
  padding?: EditorialPlatePadding;
  /** Stage alignment: 'stretch' fills full width; 'center' centers compact visuals. */
  align?: EditorialPlateAlign;
  /** Wrapper element: use 'figure' when standalone, 'div' inside an existing <figure>. */
  as?: 'div' | 'figure';
  /** Extra classes for the grey surface container. */
  surfaceClassName?: string;
  /** Extra classes for the inner stage container. */
  stageClassName?: string;
  /** Extra classes for the centered caption element. */
  captionClassName?: string;
};

/**
 * Shared flat matte-grey plate (`#f7f7f7`, `8px` radius, `1px` neutral ring)
 * for case-study diagrams, iconic visuals, and framed media.
 */
export function EditorialPlate({
  children,
  caption,
  header,
  footer,
  padding = 'default',
  align = 'stretch',
  as = 'div',
  className,
  surfaceClassName,
  stageClassName,
  captionClassName,
  ...props
}: EditorialPlateProps) {
  const Wrapper = as;
  const CaptionTag = as === 'figure' ? 'figcaption' : 'p';

  return (
    <Wrapper
      data-slot="editorial-plate"
      className={cn('editorial-plate', className)}
      {...props}
    >
      <div
        data-slot="editorial-plate-surface"
        className={cn('editorial-plate__surface', surfaceClassName)}
      >
        {header}
        <div
          data-slot="editorial-plate-stage"
          data-padding={padding}
          data-align={align}
          className={cn('editorial-plate__stage', stageClassName)}
        >
          {children}
        </div>
        {footer}
      </div>
      {caption ? (
        <CaptionTag
          data-slot="editorial-plate-caption"
          className={cn('editorial-plate__caption', captionClassName)}
        >
          {caption}
        </CaptionTag>
      ) : null}
    </Wrapper>
  );
}
