import { type ComponentPropsWithRef, type ReactNode } from 'react';
import {
  Dialog as AlertDialogPrimitive,
  type DialogProps as AlertDialogPrimitiveProps,
  DialogTrigger as AlertDialogTriggerPrimitive,
  type DialogTriggerProps as AlertDialogTriggerPrimitiveProps,
  Heading,
  Modal as ModalPrimitive,
  ModalOverlay as ModalOverlayPrimitive,
  type ModalOverlayProps as ModalOverlayPrimitiveProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { Button } from './Button';

function AlertDialogTrigger({ ...props }: AlertDialogTriggerPrimitiveProps) {
  return (
    <AlertDialogTriggerPrimitive data-slot="alert-dialog-trigger" {...props} />
  );
}

export interface AlertDialogOverlayProps
  extends Omit<ModalOverlayPrimitiveProps, 'className' | 'children'> {
  className?: string;
  children: ReactNode;
}

function AlertDialogOverlay({
  className,
  children,
  ...props
}: AlertDialogOverlayProps) {
  return (
    <ModalOverlayPrimitive
      data-slot="alert-dialog-overlay"
      className={cn(
        'fixed inset-0 isolate z-50 bg-scrim backdrop-blur-[1px] transition-opacity duration-150 data-[entering]:opacity-0 data-[exiting]:opacity-0',
        className
      )}
      {...props}
    >
      {children}
    </ModalOverlayPrimitive>
  );
}

export interface AlertDialogProps
  extends Omit<ModalOverlayPrimitiveProps, 'className' | 'children'>,
    Pick<ComponentPropsWithRef<typeof ModalPrimitive>, 'isDismissable'> {
  className?: string;
  overlayClassName?: string;
  size?: 'default' | 'sm';
  children: ReactNode;
}

function AlertDialog({
  className,
  overlayClassName,
  size = 'default',
  children,
  ...props
}: AlertDialogProps) {
  return (
    <AlertDialogOverlay className={overlayClassName} {...props}>
      <ModalPrimitive
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          'group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-surface border border-line p-5 text-ink shadow-lg outline-none transition duration-150 data-[entering]:opacity-0 data-[entering]:scale-95 data-[exiting]:opacity-0 data-[exiting]:scale-95 data-[size=default]:max-w-sm data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-md',
          className
        )}
      >
        <AlertDialogPrimitive
          data-slot="alert-dialog"
          role="alertdialog"
          className="[display:inherit] [gap:inherit] outline-none"
        >
          {children}
        </AlertDialogPrimitive>
      </ModalPrimitive>
    </AlertDialogOverlay>
  );
}

function AlertDialogContent({
  className,
  size = 'default',
  children,
  ...props
}: AlertDialogProps) {
  return (
    <AlertDialog className={className} size={size} {...props}>
      {children}
    </AlertDialog>
  );
}

function AlertDialogHeader({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        'grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-[[data-slot=alert-dialog-media]]:grid-rows-[auto_auto_1fr] has-[[data-slot=alert-dialog-media]]:gap-x-3.5 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-[[data-slot=alert-dialog-media]]:grid-cols-[auto_1fr] sm:group-data-[size=default]/alert-dialog-content:has-[[data-slot=alert-dialog-media]]:grid-rows-[auto_1fr]',
        className
      )}
      {...props}
    />
  );
}

function AlertDialogFooter({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        '-mx-5 -mb-5 flex flex-col-reverse gap-2 rounded-b-xl border-t border-line bg-subtle/50 px-5 py-3.5 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end',
        className
      )}
      {...props}
    />
  );
}

function AlertDialogMedia({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        'mb-2 sm:mb-0 inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-subtle border border-line text-ink sm:group-data-[size=default]/alert-dialog-content:row-span-2 [&_svg:not([class*="size-"])]:size-5',
        className
      )}
      {...props}
    />
  );
}

function AlertDialogTitle({
  className,
  ...props
}: Omit<ComponentPropsWithRef<typeof Heading>, 'slot'>) {
  return (
    <Heading
      slot="title"
      data-slot="alert-dialog-title"
      className={cn(
        'text-base font-semibold text-ink sm:group-data-[size=default]/alert-dialog-content:group-has-[[data-slot=alert-dialog-media]]/alert-dialog-content:col-start-2',
        className
      )}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: Omit<ComponentPropsWithRef<'div'>, 'slot'>) {
  return (
    <div
      data-slot="alert-dialog-description"
      className={cn(
        'text-sm text-balance text-ink-secondary md:text-pretty sm:group-data-[size=default]/alert-dialog-content:group-has-[[data-slot=alert-dialog-media]]/alert-dialog-content:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a:hover]:text-ink',
        className
      )}
      {...props}
    />
  );
}

function AlertDialogAction({
  className,
  ...props
}: ComponentPropsWithRef<typeof Button>) {
  return (
    <Button
      slot="close"
      data-slot="alert-dialog-action"
      {...props}
      className={cn(className)}
    />
  );
}

function AlertDialogCancel({
  className,
  variant = 'outline',
  size = 'default',
  ...props
}: ComponentPropsWithRef<typeof Button>) {
  return (
    <Button
      slot="close"
      data-slot="alert-dialog-cancel"
      variant={variant}
      size={size}
      {...props}
      className={cn(className)}
    />
  );
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogTitle,
  AlertDialogTrigger,
  type AlertDialogPrimitiveProps,
  type AlertDialogTriggerPrimitiveProps,
};
