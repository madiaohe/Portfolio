import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Exact geometric constants derived from `coexist logo.ai` (artboard 3).
 *
 * The three petals share strict 120-degree rotational symmetry (equal area,
 * < 0.02 deg variance) inscribed inside a circle of diameter 76.755 pt.
 * The square viewBox aligns the true circumcircle center at (38.3775, 38.3775)
 * so rotations never wobble despite the right-side gap notch (width 76.5359).
 */
export const COEXIST_MARK_GEOMETRY = {
  size: 76.755,
  center: 38.3775,
  radius: 38.3775,
  lobeRadius: 15.526,
  lobeOrbit: 22.8515,
  innerRadius: 7.3255,
  gapWidth: 8.528,
  channelArcRadius: 19.79,
  /** Centroid polar angles (radians, SVG Y-down) matching `left`, `top`, `bottom`. */
  petalAngles: [
    (169.4591 * Math.PI) / 180,
    (-70.5282 * Math.PI) / 180,
    (49.4686 * Math.PI) / 180,
  ] as const,
} as const;

export const COEXIST_MARK_PATHS = {
  left: 'M31.405 58.5607C31.627 58.2357 31.84 57.8997 32.035 57.5627C33.391 55.2167 34.108 52.5337 34.108 49.8057C34.108 47.0757 33.391 44.3927 32.033 42.0437C30.725 39.7837 28.858 37.8767 26.625 36.5227L26.547 36.4847L26.426 36.4057C26.319 36.3447 26.213 36.2827 26.106 36.2197C26.079 36.2037 26.052 36.1877 26.027 36.1727C22.525 34.0737 19.59 31.0937 17.546 27.5577C17.242 27.0357 16.952 26.4887 16.689 25.9397C15.12 22.6807 14.323 19.1747 14.323 15.5267C14.323 12.7317 14.797 10.0087 15.707 7.4487C6.194 14.4487 0 25.7217 0 38.3777C0 45.1087 1.767 51.7297 5.109 57.5237L5.176 57.6397C5.185 57.6557 5.195 57.6727 5.205 57.6897C7.993 62.4027 13.118 65.3297 18.582 65.3297C23.71 65.3297 28.503 62.7997 31.405 58.5607Z',
  top: 'M38.6079 0.002L38.5569 0.001C38.4969 0 38.4369 0 38.3769 0C38.3169 0.001 38.2569 0 38.1969 0.001L38.1749 0.002C29.7249 0.108 22.8509 7.073 22.8509 15.526C22.8509 17.883 23.3649 20.144 24.3769 22.247C24.5459 22.6 24.7289 22.947 24.9249 23.282C26.2399 25.558 28.1209 27.474 30.3689 28.832C30.5159 28.915 30.6629 29.001 30.8079 29.087L30.8079 29.087C33.1049 30.373 35.7209 31.052 38.3769 31.052C40.9899 31.052 43.5689 30.393 45.8389 29.144C45.9459 29.081 46.0519 29.018 46.1599 28.957C46.2849 28.884 46.4119 28.812 46.5389 28.743C50.0799 26.786 54.0989 25.751 58.1629 25.751C58.7759 25.751 59.3899 25.774 59.9889 25.819C66.0269 26.275 71.6289 28.972 75.7669 33.413C76.0309 33.696 76.2869 33.985 76.5359 34.279C74.4859 15.149 58.2579 0.116 38.6079 0.002Z',
  bottom:
    'M59.3502 34.323C58.9642 34.294 58.5652 34.279 58.1672 34.279C55.5342 34.279 52.9402 34.947 50.6562 36.211L50.6292 36.226C50.5582 36.264 50.4882 36.305 50.4192 36.346L50.3562 36.381C50.3062 36.409 50.2562 36.44 50.2072 36.469L50.1582 36.499C47.9102 37.854 46.0272 39.77 44.7152 42.04C43.3552 44.388 42.6372 47.072 42.6372 49.805C42.6372 54.03 41.5232 58.189 39.4172 61.832C39.1142 62.356 38.7872 62.875 38.4432 63.378C34.7752 68.735 29.1542 72.33 22.8922 73.47C27.7062 75.599 32.9722 76.755 38.3772 76.755C51.8392 76.755 64.4072 69.612 71.3202 58.075L71.6142 57.564C72.9712 55.216 73.6892 52.534 73.6892 49.805C73.6892 41.731 67.3902 34.93 59.3502 34.323Z',
} as const;

export type CoexistMarkProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  size?: number | string;
  title?: string;
};

export function CoexistMark({
  size = 24,
  title,
  className,
  ...props
}: CoexistMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`0 0 ${COEXIST_MARK_GEOMETRY.size} ${COEXIST_MARK_GEOMETRY.size}`}
      fill="currentColor"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      className={cn('shrink-0', className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path data-petal="left" d={COEXIST_MARK_PATHS.left} />
      <path data-petal="top" d={COEXIST_MARK_PATHS.top} />
      <path data-petal="bottom" d={COEXIST_MARK_PATHS.bottom} />
    </svg>
  );
}
