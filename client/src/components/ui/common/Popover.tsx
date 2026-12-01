import {
  composeRenderProps,
  Dialog as AriaDialog,
  type DialogProps as AriaDialogProps,
  DialogTrigger as PopoverTrigger,
  Popover as AriaPopover,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';

export { PopoverTrigger };

export function Popover({ className, offset = 6, ...props }: AriaPopoverProps) {
  return (
    <AriaPopover
      data-slot="popover"
      offset={offset}
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'z-50 rounded-xl bg-surface border border-line shadow-lg outline-none text-ink',
          cls
        )
      )}
    />
  );
}

export function PopoverContent({ className, ...props }: AriaDialogProps) {
  return (
    <AriaDialog
      data-slot="popover-content"
      {...props}
      className={cn('p-4 outline-none', className)}
    />
  );
}
