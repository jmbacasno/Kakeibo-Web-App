import { type ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  composeRenderProps,
  Input as AriaInput,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';

export const inputVariants = cva(
  'w-full min-w-0 text-sm text-ink placeholder:text-ink-placeholder selection:bg-accent-soft selection:text-ink outline-none transition-[color,box-shadow,border-color] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60 data-[invalid]:border-danger-accent',
  {
    variants: {
      variant: {
        default:
          'h-10 px-3.5 py-2 bg-surface border border-line-strong rounded-lg shadow-2xs focus:border-accent-text focus:ring-2 focus:ring-accent/15',
        paper:
          'px-0 py-1.5 bg-transparent border-0 border-b border-line rounded-none focus:border-accent-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface InputProps
  extends ComponentPropsWithRef<typeof AriaInput>,
    VariantProps<typeof inputVariants> {}

export function Input({ className, variant, ...props }: InputProps) {
  return (
    <AriaInput
      data-slot="input"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(inputVariants({ variant }), cls)
      )}
    />
  );
}
