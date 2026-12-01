import { type ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  composeRenderProps,
  TextArea as AriaTextArea,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';

export const textareaVariants = cva(
  'w-full min-w-0 text-sm text-ink placeholder:text-ink-placeholder outline-none transition-[color,box-shadow,border-color] resize-y disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60 data-[invalid]:border-danger-accent',
  {
    variants: {
      variant: {
        default:
          'min-h-20 px-3.5 py-2.5 bg-surface border border-line-strong rounded-lg shadow-2xs focus:border-accent-text focus:ring-2 focus:ring-accent/15',
        paper:
          'min-h-16 px-0 py-1.5 bg-transparent border-0 border-b border-line rounded-none focus:border-accent-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface TextareaProps
  extends ComponentPropsWithRef<typeof AriaTextArea>,
    VariantProps<typeof textareaVariants> {}

export function Textarea({ className, variant, ...props }: TextareaProps) {
  return (
    <AriaTextArea
      data-slot="textarea"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(textareaVariants({ variant }), cls)
      )}
    />
  );
}
