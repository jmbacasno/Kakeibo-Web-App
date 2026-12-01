import { type ComponentPropsWithRef } from 'react';
import { Check, Minus } from 'lucide-react';
import {
  Checkbox as AriaCheckbox,
  composeRenderProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';

export type CheckboxProps = ComponentPropsWithRef<typeof AriaCheckbox>;

export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <AriaCheckbox
      data-slot="checkbox"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'group inline-flex items-center gap-2 text-sm text-ink cursor-pointer select-none data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed',
          cls
        )
      )}
    >
      {(renderProps) => (
        <>
          <span
            data-slot="checkbox-indicator"
            className={cn(
              'size-4 rounded-[4px] border shadow-2xs flex items-center justify-center shrink-0 transition-shadow group-data-[focus-visible]:outline-2 group-data-[focus-visible]:outline-offset-2 group-data-[focus-visible]:outline-accent-text group-data-[invalid]:border-danger-accent',
              renderProps.isSelected || renderProps.isIndeterminate
                ? 'bg-accent border-accent text-white'
                : 'bg-surface border-line-strong text-transparent group-hover:border-accent-text'
            )}
          >
            {renderProps.isIndeterminate ? (
              <Minus className="size-3 stroke-[2.5]" />
            ) : renderProps.isSelected ? (
              <Check className="size-3 stroke-[2.5]" />
            ) : null}
          </span>
          {typeof children === 'function' ? children(renderProps) : children}
        </>
      )}
    </AriaCheckbox>
  );
}
