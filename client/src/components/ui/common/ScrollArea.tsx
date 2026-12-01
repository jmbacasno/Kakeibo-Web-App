import {
  type ComponentPropsWithRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { cn } from '../../../utils/cn';

const DEFAULT_HIDE_DELAY_MS = 2000;

export interface ScrollAreaProps extends ComponentPropsWithRef<'div'> {
  hideDelay?: number;
}

export function ScrollArea({
  className,
  children,
  hideDelay = DEFAULT_HIDE_DELAY_MS,
  onScroll,
  onWheel,
  onPointerMove,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onTouchStart,
  onTouchMove,
  onKeyDown,
  ...props
}: ScrollAreaProps) {
  const [active, setActive] = useState(false);
  const hideTimerRef = useRef<number | null>(null);
  const pointerDownRef = useRef(false);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    if (hideDelay <= 0 || pointerDownRef.current) return;
    hideTimerRef.current = window.setTimeout(() => {
      setActive(false);
      hideTimerRef.current = null;
    }, hideDelay);
  }, [clearHideTimer, hideDelay]);

  const reveal = useCallback(() => {
    setActive(true);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    return () => {
      clearHideTimer();
    };
  }, [clearHideTimer]);

  const isVisible = hideDelay <= 0 || active;

  return (
    <div
      data-slot="scroll-area"
      data-scroll-active={isVisible ? 'true' : 'false'}
      className={cn(
        'relative overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-accent-text/40',
        className
      )}
      onScroll={(e) => {
        reveal();
        onScroll?.(e);
      }}
      onWheel={(e) => {
        reveal();
        onWheel?.(e);
      }}
      onPointerMove={(e) => {
        reveal();
        onPointerMove?.(e);
      }}
      onPointerDown={(e) => {
        pointerDownRef.current = true;
        clearHideTimer();
        setActive(true);
        onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        pointerDownRef.current = false;
        scheduleHide();
        onPointerUp?.(e);
      }}
      onPointerLeave={(e) => {
        pointerDownRef.current = false;
        scheduleHide();
        onPointerLeave?.(e);
      }}
      onTouchStart={(e) => {
        reveal();
        onTouchStart?.(e);
      }}
      onTouchMove={(e) => {
        reveal();
        onTouchMove?.(e);
      }}
      onKeyDown={(e) => {
        reveal();
        onKeyDown?.(e);
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function useDocumentAutoHideScrollbar(hideDelay = DEFAULT_HIDE_DELAY_MS) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const root = document.documentElement;
    if (hideDelay <= 0) {
      root.dataset.scrollActive = 'true';
      return () => {
        delete root.dataset.scrollActive;
      };
    }

    let timer: number | null = null;
    let pointerDown = false;
    root.dataset.scrollActive = 'false';

    const clearTimer = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };

    const scheduleHide = () => {
      clearTimer();
      if (pointerDown) return;
      timer = window.setTimeout(() => {
        root.dataset.scrollActive = 'false';
        timer = null;
      }, hideDelay);
    };

    const reveal = () => {
      if (root.dataset.scrollActive !== 'true') {
        root.dataset.scrollActive = 'true';
      }
      scheduleHide();
    };

    const handlePointerDown = () => {
      pointerDown = true;
      clearTimer();
      if (root.dataset.scrollActive !== 'true') {
        root.dataset.scrollActive = 'true';
      }
    };

    const handlePointerUp = () => {
      pointerDown = false;
      scheduleHide();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (
        event.clientX >= window.innerWidth - 32 ||
        event.clientY >= window.innerHeight - 32
      ) {
        reveal();
      }
    };

    window.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('wheel', reveal, { passive: true });
    window.addEventListener('touchstart', reveal, { passive: true });
    window.addEventListener('touchmove', reveal, { passive: true });
    window.addEventListener('keydown', reveal, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });

    return () => {
      clearTimer();
      delete root.dataset.scrollActive;
      window.removeEventListener('scroll', reveal);
      window.removeEventListener('wheel', reveal);
      window.removeEventListener('touchstart', reveal);
      window.removeEventListener('touchmove', reveal);
      window.removeEventListener('keydown', reveal);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [hideDelay]);
}
