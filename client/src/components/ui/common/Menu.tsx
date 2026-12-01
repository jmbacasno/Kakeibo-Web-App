import { type HTMLAttributes } from 'react';
import {
  composeRenderProps,
  Header,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  MenuSection as AriaMenuSection,
  type MenuSectionProps as AriaMenuSectionProps,
  MenuTrigger,
  Separator as AriaSeparator,
  type SeparatorProps as AriaSeparatorProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { Popover } from './Popover';

export { MenuTrigger };

export interface MenuPopoverProps<T extends object> extends AriaMenuProps<T> {
  placement?: React.ComponentProps<typeof Popover>['placement'];
  popoverClassName?: string;
}

export function MenuContent<T extends object>({
  className,
  popoverClassName,
  placement = 'bottom end',
  ...props
}: MenuPopoverProps<T>) {
  return (
    <Popover
      data-slot="menu-popover"
      placement={placement}
      className={cn('py-1.5 min-w-44', popoverClassName)}
    >
      <AriaMenu
        data-slot="menu-content"
        {...props}
        className={composeRenderProps(className, (cls) => cn('outline-none', cls))}
      />
    </Popover>
  );
}

export interface MenuItemProps extends AriaMenuItemProps {
  tone?: 'default' | 'danger';
  active?: boolean;
}

export function MenuItem({
  className,
  tone = 'default',
  active = false,
  ...props
}: MenuItemProps) {
  return (
    <AriaMenuItem
      data-slot="menu-item"
      data-variant={tone === 'danger' ? 'destructive' : 'default'}
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors outline-none cursor-pointer data-[disabled]:opacity-45 data-[disabled]:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
          tone === 'danger'
            ? 'font-medium text-danger data-[focused]:bg-danger-bg hover:bg-danger-bg'
            : active
            ? 'text-accent-text font-semibold bg-accent-soft/50 data-[focused]:bg-accent-soft'
            : 'text-ink-secondary data-[focused]:bg-subtle data-[focused]:text-ink hover:bg-subtle hover:text-ink',
          cls
        )
      )}
    />
  );
}

export function MenuSection<T extends object>({
  className,
  ...props
}: AriaMenuSectionProps<T>) {
  return (
    <AriaMenuSection
      data-slot="menu-section"
      {...props}
      className={cn('', className)}
    />
  );
}

export function MenuLabel({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <Header
      data-slot="menu-label"
      {...props}
      className={cn('px-3.5 py-1 text-[11px] font-semibold text-ink-muted', className)}
    />
  );
}

export function MenuSeparator({ className, ...props }: AriaSeparatorProps) {
  return (
    <AriaSeparator
      data-slot="menu-separator"
      {...props}
      className={cn('my-1.5 border-t border-line', className)}
    />
  );
}
