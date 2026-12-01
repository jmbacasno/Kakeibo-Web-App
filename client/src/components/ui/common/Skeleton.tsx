import { type ComponentPropsWithRef } from 'react';
import { cn } from '../../../utils/cn';

export type SkeletonProps = ComponentPropsWithRef<'div'>;

function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      className={cn('animate-pulse rounded-md bg-subtle', className)}
      {...props}
    />
  );
}

export { Skeleton };
