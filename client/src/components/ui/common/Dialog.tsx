import { type HTMLAttributes } from 'react';
import {
  composeRenderProps,
  Dialog as AriaDialog,
  type DialogProps as AriaDialogProps,
  DialogTrigger,
  Heading,
  type HeadingProps,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  type ModalOverlayProps as AriaModalOverlayProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { ScrollArea, type ScrollAreaProps } from './ScrollArea';

export { DialogTrigger };

export function DialogOverlay({ className, ...props }: AriaModalOverlayProps) {
  return (
    <AriaModalOverlay
      data-slot="dialog-overlay"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim backdrop-blur-[1px] overflow-y-auto',
          cls
        )
      )}
    />
  );
}

export function DialogModal({
  className,
  ...props
}: React.ComponentProps<typeof AriaModal>) {
  return (
    <AriaModal
      data-slot="dialog-modal"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'w-full max-w-lg rounded-xl bg-surface border border-line shadow-lg overflow-hidden outline-none',
          cls
        )
      )}
    />
  );
}

export function DialogContent({ className, ...props }: AriaDialogProps) {
  return (
    <AriaDialog
      data-slot="dialog-content"
      {...props}
      className={cn('outline-none flex flex-col', className)}
    />
  );
}

export function DialogHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-header"
      {...props}
      className={cn(
        'flex items-start justify-between gap-4 px-6 py-4 border-b border-line',
        className
      )}
    />
  );
}

export function DialogTitle({ className, ...props }: HeadingProps) {
  return (
    <Heading
      slot="title"
      data-slot="dialog-title"
      {...props}
      className={cn('text-base font-semibold text-ink leading-none', className)}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="dialog-description"
      {...props}
      className={cn('text-xs text-ink-muted mt-1', className)}
    />
  );
}

export function DialogBody({
  className,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollArea
      data-slot="dialog-body"
      {...props}
      className={cn('px-6 py-5 max-h-[82vh]', className)}
    />
  );
}

export function DialogFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-footer"
      {...props}
      className={cn(
        'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3 pt-2 border-t border-line',
        className
      )}
    />
  );
}
