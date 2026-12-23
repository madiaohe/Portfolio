import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import './editorial-equation.css';

export type EditorialEquationSize = 'default' | 'lg';

export type EditorialEquationProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /** Formula terms, operators, and fractions rendered on the central math axis. */
  children: ReactNode;
  /** Optional right-aligned academic equation number (e.g. "(1)"). */
  number?: string;
  /** Typography scale preset: 'default' (16px) or 'lg' (20px). */
  size?: EditorialEquationSize;
};

/**
 * Standalone academic paper-style display equation sitting directly on the
 * editorial sheet without a background plate.
 */
export function EditorialEquation({
  children,
  number,
  size = 'default',
  className,
  ...props
}: EditorialEquationProps) {
  return (
    <div
      data-slot="editorial-equation"
      data-size={size}
      data-numbered={number ? 'true' : undefined}
      className={cn('editorial-equation', className)}
      {...props}
    >
      <span className="editorial-equation__expr">{children}</span>
      {number ? (
        <span className="editorial-equation__number" aria-hidden="true">
          {number}
        </span>
      ) : null}
    </div>
  );
}

export function EquationTerm({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('editorial-equation__term', className)}>
      {children}
    </span>
  );
}

export function EquationOperator({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('editorial-equation__op', className)}>{children}</span>
  );
}

export function EquationFraction({
  numerator,
  denominator,
  className,
}: {
  numerator: ReactNode;
  denominator: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('editorial-equation__frac', className)}>
      <span className="editorial-equation__num">{numerator}</span>
      <span className="editorial-equation__den">{denominator}</span>
    </span>
  );
}
