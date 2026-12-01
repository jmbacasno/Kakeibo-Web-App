import { type ComponentPropsWithRef, type ReactNode } from 'react';
import { XIcon } from 'lucide-react';
import {
  Dialog as SheetPrimitive,
  type DialogProps as SheetPrimitiveProps,
  DialogTrigger as SheetTriggerPrimitive,
  type DialogTriggerProps as SheetTriggerPrimitiveProps,
  Heading,
  Modal as ModalPrimitive,
  ModalOverlay as ModalOverlayPrimitive,
  type ModalOverlayProps as ModalOverlayPrimitiveProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { Button } from './Button';

function SheetTrigger({ ...props }: SheetTriggerPrimitiveProps) {
  return <SheetTriggerPrimitive data-slot="sheet-trigger" {...props} />;
}

function SheetClose({
  className,
  variant = 'outline',
  size = 'default',
  ...props
}: ComponentPropsWithRef<typeof Button>) {
  return (
    <Button
      slot="close"
      data-slot="sheet-close"
      variant={variant}
      size={size}
      className={cn(className)}
      {...props}
    />
  );
}

function SheetOverlay({
  className,
  children,
  isDismissable = true,
  ...props
}: Omit<ModalOverlayPrimitiveProps, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
}) {
  return (
    <ModalOverlayPrimitive
      data-slot="sheet-overlay"
      isDismissable={isDismissable}
      className={cn(
        'fixed inset-0 z-50 bg-scrim backdrop-blur-[1px] transition-opacity duration-150 data-[entering]:opacity-0 data-[exiting]:opacity-0',
        className
      )}
      {...props}
    >
      {children}
    </ModalOverlayPrimitive>
  );
}

export type SheetSide = 'top' | 'right' | 'bottom' | 'left';

export interface SheetProps
  extends Omit<ModalOverlayPrimitiveProps, 'className' | 'children'>,
    Pick<ComponentPropsWithRef<typeof ModalPrimitive>, 'isDismissable'> {
  className?: string;
  overlayClassName?: string;
  children: ReactNode;
  side?: SheetSide;
  showCloseButton?: boolean;
  closeLabel?: string;
}

function Sheet({
  className,
  overlayClassName,
  children,
  side = 'right',
  showCloseButton = true,
  closeLabel = 'Close',
  ...props
}: SheetProps) {
  return (
    <SheetOverlay className={overlayClassName} {...props}>
      <ModalPrimitive
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          'fixed z-50 flex flex-col gap-4 bg-surface bg-clip-padding border-line text-sm text-ink shadow-lg outline-none transition duration-200 ease-in-out data-[entering]:opacity-0 data-[exiting]:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-[entering]:translate-y-10 data-[side=bottom]:data-[exiting]:translate-y-10 data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-[entering]:-translate-x-10 data-[side=left]:data-[exiting]:-translate-x-10 data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-[entering]:translate-x-10 data-[side=right]:data-[exiting]:translate-x-10 data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-[entering]:-translate-y-10 data-[side=top]:data-[exiting]:-translate-y-10 data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm',
          className
        )}
      >
        <SheetPrimitive
          data-slot="sheet"
          className="[display:inherit] h-full max-h-[inherit] [flex-direction:inherit] [gap:inherit] outline-none"
        >
          {children}
          {showCloseButton && (
            <SheetClose
              variant="ghost"
              size="iconSm"
              aria-label={closeLabel}
              className="absolute top-3 right-3 text-ink-muted hover:text-ink"
            >
              <XIcon className="size-4" />
            </SheetClose>
          )}
        </SheetPrimitive>
      </ModalPrimitive>
    </SheetOverlay>
  );
}

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}: SheetProps) {
  return (
    <Sheet
      className={className}
      side={side}
      showCloseButton={showCloseButton}
      {...props}
    >
      {children}
    </Sheet>
  );
}

function SheetHeader({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="sheet-header"
      className={cn('flex flex-col gap-0.5 p-4', className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn('mt-auto flex flex-col gap-2 p-4', className)}
      {...props}
    />
  );
}

function SheetTitle({
  className,
  ...props
}: Omit<ComponentPropsWithRef<typeof Heading>, 'slot'>) {
  return (
    <Heading
      slot="title"
      data-slot="sheet-title"
      className={cn('text-base font-semibold text-ink', className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: Omit<ComponentPropsWithRef<'div'>, 'slot'>) {
  return (
    <div
      data-slot="sheet-description"
      className={cn('text-sm text-ink-muted', className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetTitle,
  SheetTrigger,
  type SheetPrimitiveProps,
  type SheetTriggerPrimitiveProps,
};
