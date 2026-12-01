import {
  type ComponentPropsWithRef,
  createContext,
  useContext,
  useMemo,
} from 'react';
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import { cn } from '../../../utils/cn';

type DrawerContextProps = {
  hasSnapPoints: boolean;
  modal: DrawerPrimitive.Root.Props['modal'];
  showSwipeHandle: boolean;
  swipeDirection: NonNullable<DrawerPrimitive.Root.Props['swipeDirection']>;
};

const DrawerContext = createContext<DrawerContextProps | null>(null);

function useDrawer() {
  const context = useContext(DrawerContext);

  if (!context) {
    throw new Error('useDrawer must be used within a Drawer.');
  }

  return context;
}

export type DrawerProps = DrawerPrimitive.Root.Props & {
  showSwipeHandle?: boolean;
};

function Drawer({
  modal = true,
  showSwipeHandle = false,
  snapPoints,
  swipeDirection = 'down',
  ...props
}: DrawerProps) {
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0;
  const contextValue = useMemo(
    () => ({ hasSnapPoints, modal, showSwipeHandle, swipeDirection }),
    [hasSnapPoints, modal, showSwipeHandle, swipeDirection]
  );

  return (
    <DrawerContext.Provider value={contextValue}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection={swipeDirection}
        {...props}
      />
    </DrawerContext.Provider>
  );
}

function DrawerTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({ ...props }: DrawerPrimitive.Portal.Props) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({ ...props }: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      className={cn(
        'fixed inset-0 z-50 min-h-dvh bg-scrim opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-[ending-style]:opacity-0 data-[ending-style]:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-[starting-style]:opacity-0 data-[swiping]:duration-0 supports-[-webkit-touch-callout:none]:fixed supports-[backdrop-filter]:backdrop-blur-[1px]',
        className
      )}
      {...props}
    />
  );
}

function DrawerSwipeHandle({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  const { swipeDirection } = useDrawer();
  const swipeAxis =
    swipeDirection === 'up' || swipeDirection === 'down' ? 'y' : 'x';

  return (
    <div
      aria-hidden="true"
      data-slot="drawer-swipe-handle"
      data-swipe-axis={swipeAxis}
      data-swipe-direction={swipeDirection}
      className={cn(
        'pointer-events-none relative shrink-0 after:block after:rounded-full after:bg-line-strong',
        swipeDirection === 'down' &&
          'mx-auto pt-3 pb-1 after:h-1 after:w-10',
        swipeDirection === 'up' &&
          'order-last mx-auto pt-1 pb-3 after:h-1 after:w-10',
        swipeDirection === 'left' &&
          'order-last my-auto pr-3 pl-1 after:h-10 after:w-1',
        swipeDirection === 'right' &&
          'my-auto pr-1 pl-3 after:h-10 after:w-1',
        className
      )}
      {...props}
    />
  );
}

export type DrawerContentProps = DrawerPrimitive.Popup.Props & {
  overlayClassName?: string;
  viewportClassName?: string;
};

function DrawerContent({
  className,
  overlayClassName,
  viewportClassName,
  children,
  ...props
}: DrawerContentProps) {
  const { hasSnapPoints, modal, showSwipeHandle, swipeDirection } = useDrawer();

  return (
    <DrawerPortal>
      <DrawerOverlay className={overlayClassName} />
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        data-swipe-direction={swipeDirection}
        className={cn(
          'fixed inset-0 z-50 flex overflow-hidden p-[var(--drawer-inset,0px)]',
          swipeDirection === 'down' &&
            'flex-col items-center justify-end pt-[calc(1rem+env(safe-area-inset-top))]',
          swipeDirection === 'up' &&
            'flex-col items-center justify-start pb-[calc(1rem+env(safe-area-inset-bottom))]',
          swipeDirection === 'left' && 'flex-row items-center justify-start',
          swipeDirection === 'right' && 'flex-row items-center justify-end',
          viewportClassName
        )}
      >
        <DrawerPrimitive.Popup
          data-slot="drawer-popup"
          data-modal={modal === true ? '' : undefined}
          data-snap-points={hasSnapPoints ? '' : undefined}
          className={cn(
            'group/drawer-popup relative flex flex-col bg-surface text-ink text-sm shadow-lg outline-none ring-1 ring-line [--drawer-bleed:3rem] [--drawer-bleed-background:var(--bg-surface)] transition-[transform,opacity,box-shadow] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-[swiping]:select-none data-[swiping]:duration-0 data-[ending-style]:shadow-none data-[ending-style]:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-[nested-drawer-open]:scale-[calc(1-0.06*var(--nested-drawers,1))] data-[nested-drawer-swiping]:duration-0',
            'data-[swipe-direction=down]:w-full data-[swipe-direction=down]:max-h-[calc(100dvh-1rem-env(safe-area-inset-top))] data-[swipe-direction=down]:rounded-t-2xl data-[swipe-direction=down]:pb-[env(safe-area-inset-bottom)] data-[swipe-direction=down]:translate-y-[calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y))] data-[swipe-direction=down]:data-[starting-style]:translate-y-full data-[swipe-direction=down]:data-[ending-style]:translate-y-[calc(var(--drawer-swipe-movement-y)+100%)] data-[swipe-direction=down]:after:content-[""] data-[swipe-direction=down]:after:pointer-events-none data-[swipe-direction=down]:after:absolute data-[swipe-direction=down]:after:inset-x-0 data-[swipe-direction=down]:after:top-full data-[swipe-direction=down]:after:h-[var(--drawer-bleed)] data-[swipe-direction=down]:after:bg-[var(--drawer-bleed-background)]',
            'data-[swipe-direction=up]:w-full data-[swipe-direction=up]:max-h-[calc(100dvh-1rem-env(safe-area-inset-bottom))] data-[swipe-direction=up]:rounded-b-2xl data-[swipe-direction=up]:pt-[env(safe-area-inset-top)] data-[swipe-direction=up]:translate-y-[calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y))] data-[swipe-direction=up]:data-[starting-style]:-translate-y-full data-[swipe-direction=up]:data-[ending-style]:translate-y-[calc(var(--drawer-swipe-movement-y)-100%)] data-[swipe-direction=up]:after:content-[""] data-[swipe-direction=up]:after:pointer-events-none data-[swipe-direction=up]:after:absolute data-[swipe-direction=up]:after:inset-x-0 data-[swipe-direction=up]:after:bottom-full data-[swipe-direction=up]:after:h-[var(--drawer-bleed)] data-[swipe-direction=up]:after:bg-[var(--drawer-bleed-background)]',
            'data-[swipe-direction=left]:h-full data-[swipe-direction=left]:w-[min(85vw,24rem)] data-[swipe-direction=left]:rounded-r-2xl data-[swipe-direction=left]:translate-x-[var(--drawer-swipe-movement-x)] data-[swipe-direction=left]:data-[starting-style]:-translate-x-full data-[swipe-direction=left]:data-[ending-style]:translate-x-[calc(var(--drawer-swipe-movement-x)-100%)] data-[swipe-direction=left]:after:content-[""] data-[swipe-direction=left]:after:pointer-events-none data-[swipe-direction=left]:after:absolute data-[swipe-direction=left]:after:inset-y-0 data-[swipe-direction=left]:after:right-full data-[swipe-direction=left]:after:w-[var(--drawer-bleed)] data-[swipe-direction=left]:after:bg-[var(--drawer-bleed-background)]',
            'data-[swipe-direction=right]:h-full data-[swipe-direction=right]:w-[min(85vw,24rem)] data-[swipe-direction=right]:rounded-l-2xl data-[swipe-direction=right]:translate-x-[var(--drawer-swipe-movement-x)] data-[swipe-direction=right]:data-[starting-style]:translate-x-full data-[swipe-direction=right]:data-[ending-style]:translate-x-[calc(var(--drawer-swipe-movement-x)+100%)] data-[swipe-direction=right]:after:content-[""] data-[swipe-direction=right]:after:pointer-events-none data-[swipe-direction=right]:after:absolute data-[swipe-direction=right]:after:inset-y-0 data-[swipe-direction=right]:after:left-full data-[swipe-direction=right]:after:w-[var(--drawer-bleed)] data-[swipe-direction=right]:after:bg-[var(--drawer-bleed-background)]',
            'data-[snap-points]:data-[swipe-direction=down]:h-dvh data-[snap-points]:data-[swipe-direction=down]:max-h-dvh',
            className
          )}
          {...props}
        >
          {showSwipeHandle && modal === true && <DrawerSwipeHandle />}
          <DrawerPrimitive.Content
            data-slot="drawer-content"
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden outline-none"
          >
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  );
}

function DrawerHeader({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        'flex flex-col gap-0.5 p-4 text-center md:text-left',
        className
      )}
      {...props}
    />
  );
}

function DrawerFooter({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn('mt-auto flex flex-col gap-2 p-4', className)}
      {...props}
    />
  );
}

function DrawerTitle({
  className,
  ...props
}: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn('text-base font-medium text-ink', className)}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn('text-sm text-ink-muted', className)}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerSwipeHandle,
  DrawerTitle,
  DrawerTrigger,
};
