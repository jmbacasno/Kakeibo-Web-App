import { type ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../../utils/cn';

export function Empty({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="empty"
      {...props}
      className={cn(
        'flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-line bg-surface p-6 text-center text-balance',
        className
      )}
    />
  );
}

export function EmptyHeader({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="empty-header"
      {...props}
      className={cn('flex max-w-md flex-col items-center gap-2', className)}
    />
  );
}

export const emptyMediaVariants = cva(
  'mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        icon: "flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft border border-accent-line text-accent-text [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface EmptyMediaProps
  extends ComponentPropsWithRef<'div'>,
    VariantProps<typeof emptyMediaVariants> {}

export function EmptyMedia({
  className,
  variant = 'default',
  ...props
}: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      {...props}
      className={cn(emptyMediaVariants({ variant }), className)}
    />
  );
}

export function EmptyTitle({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="empty-title"
      {...props}
      className={cn(
        'text-base font-semibold tracking-tight text-ink',
        className
      )}
    />
  );
}

export function EmptyDescription({
  className,
  ...props
}: ComponentPropsWithRef<'p'>) {
  return (
    <p
      data-slot="empty-description"
      {...props}
      className={cn(
        'text-sm/relaxed text-ink-muted [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-accent-text',
        className
      )}
    />
  );
}

export function EmptyContent({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="empty-content"
      {...props}
      className={cn(
        'flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance',
        className
      )}
    />
  );
}
