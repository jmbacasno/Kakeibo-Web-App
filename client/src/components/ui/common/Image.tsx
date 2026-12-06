import { type ComponentPropsWithRef, type ReactNode, useState } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { ImageOff } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { Skeleton } from './Skeleton';

export const imageVariants = cva(
  'relative overflow-hidden rounded-lg bg-subtle',
  {
    variants: {
      aspect: {
        auto: '',
        square: 'aspect-square',
        video: 'aspect-video',
        '4/3': 'aspect-4/3',
        '3/4': 'aspect-3/4',
        '3/2': 'aspect-3/2',
        '21/9': 'aspect-21/9',
      },
    },
    defaultVariants: {
      aspect: 'auto',
    },
  }
);

export interface ImageProps
  extends Omit<ComponentPropsWithRef<'img'>, 'src'>,
    VariantProps<typeof imageVariants> {
  src?: string | null;
  /** Classes for the outer wrapper (the img gets `className`) */
  wrapperClassName?: string;
  /** Custom node rendered immediately when `src` is missing or fails to load */
  fallback?: ReactNode;
}

export function Image({
  src,
  alt = '',
  aspect,
  className,
  wrapperClassName,
  fallback,
  loading = 'lazy',
  decoding = 'async',
  onLoad,
  onError,
  ref,
  ...props
}: ImageProps) {
  const normalizedSrc = typeof src === 'string' ? src.trim() : '';
  const hasSrc = normalizedSrc.length > 0;

  const [loadResult, setLoadResult] = useState<{
    src: string;
    status: 'loaded' | 'error';
  } | null>(null);

  const status: 'empty' | 'loading' | 'loaded' | 'error' = !hasSrc
    ? 'empty'
    : loadResult?.src === normalizedSrc
    ? loadResult.status
    : 'loading';

  const handleImgRef = (node: HTMLImageElement | null) => {
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }

    if (node && node.complete && hasSrc) {
      setLoadResult((prev) =>
        prev?.src === normalizedSrc
          ? prev
          : {
              src: normalizedSrc,
              status: node.naturalWidth > 0 ? 'loaded' : 'error',
            }
      );
    }
  };

  const showFallback = status === 'empty' || status === 'error';

  return (
    <div
      data-slot="image"
      data-status={status}
      className={cn(imageVariants({ aspect }), wrapperClassName)}
    >
      {status === 'loading' && (
        <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
      )}

      {showFallback ? (
        fallback ?? (
          <div
            role={alt ? 'img' : undefined}
            aria-label={alt || undefined}
            className="flex h-full w-full items-center justify-center bg-subtle text-ink-secondary"
          >
            <ImageOff className="size-6" aria-hidden="true" />
          </div>
        )
      ) : (
        <img
          key={normalizedSrc}
          ref={handleImgRef}
          src={normalizedSrc}
          alt={alt}
          loading={loading}
          decoding={decoding}
          onLoad={(e) => {
            setLoadResult({ src: normalizedSrc, status: 'loaded' });
            onLoad?.(e);
          }}
          onError={(e) => {
            setLoadResult({ src: normalizedSrc, status: 'error' });
            onError?.(e);
          }}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-300',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
            className
          )}
          {...props}
        />
      )}
    </div>
  );
}
