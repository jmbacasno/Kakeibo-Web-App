import { type ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  Button as AriaButton,
  composeRenderProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:pointer-events-none disabled:opacity-45 data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[pending]:pointer-events-none data-[pending]:opacity-65 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-accent text-white hover:bg-accent-hover data-[hovered]:bg-accent-hover',
        destructive:
          'bg-danger-accent text-white hover:bg-danger-hover data-[hovered]:bg-danger-hover',
        outline:
          'bg-surface text-ink-secondary border border-line-strong shadow-2xs hover:bg-subtle hover:text-ink data-[hovered]:bg-subtle data-[hovered]:text-ink',
        secondary:
          'bg-accent-soft text-accent-text border border-accent-line hover:bg-accent-soft-hover data-[hovered]:bg-accent-soft-hover',
        ghost:
          'bg-transparent text-ink-secondary hover:bg-subtle hover:text-ink data-[hovered]:bg-subtle data-[hovered]:text-ink',
        link: 'bg-transparent text-accent-text underline-offset-4 hover:underline data-[hovered]:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 text-sm rounded-lg',
        sm: 'h-8 px-3 py-1.5 text-xs rounded-lg gap-1.5',
        lg: 'h-10 px-5 py-2.5 text-sm rounded-lg',
        icon: 'size-9 rounded-lg',
        iconSm: 'size-7 rounded-lg',
        iconCircle: 'w-8 h-8 sm:w-9 sm:h-9 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends ComponentPropsWithRef<typeof AriaButton>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <AriaButton
      data-slot="button"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(buttonVariants({ variant, size }), cls)
      )}
    />
  );
}
