import { Check, ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
  composeRenderProps,
  Label as AriaLabel,
  type LabelProps as AriaLabelProps,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  type ListBoxItemProps as AriaListBoxItemProps,
  type ListBoxProps as AriaListBoxProps,
  ListBoxSection as AriaListBoxSection,
  type ListBoxSectionProps as AriaListBoxSectionProps,
  Select as AriaSelect,
  type SelectProps as AriaSelectProps,
  SelectValue as AriaSelectValue,
  type SelectValueProps as AriaSelectValueProps,
  Separator as AriaSeparator,
  type SeparatorProps as AriaSeparatorProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { Popover } from './Popover';
import { ScrollArea } from './ScrollArea';

export type SelectProps<
  T extends object,
  M extends 'single' | 'multiple' = 'single',
> = AriaSelectProps<T, M>;

export function Select<T extends object, M extends 'single' | 'multiple' = 'single'>({
  className,
  ...props
}: SelectProps<T, M>) {
  return (
    <AriaSelect
      data-slot="select"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn('flex flex-col gap-1.5', cls)
      )}
    />
  );
}

export function SelectLabel({ className, ...props }: AriaLabelProps) {
  return (
    <AriaLabel
      data-slot="select-label"
      {...props}
      className={cn('text-xs font-medium text-ink-secondary', className)}
    />
  );
}

export interface SelectTriggerProps extends AriaButtonProps {
  variant?: 'default' | 'ghost';
  hideChevron?: boolean;
}

export function SelectTrigger({
  className,
  variant = 'default',
  hideChevron = false,
  children,
  ...props
}: SelectTriggerProps) {
  return (
    <AriaButton
      data-slot="select-trigger"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'inline-flex items-center justify-between gap-2 whitespace-nowrap transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent-text/40 data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
          variant === 'ghost'
            ? 'bg-transparent py-1 px-1.5 rounded-md text-ink hover:bg-subtle/70'
            : 'w-full h-10 px-3.5 py-2 text-sm bg-surface border border-line-strong rounded-lg shadow-2xs text-ink hover:bg-subtle/40',
          cls
        )
      )}
    >
      {(renderProps) => (
        <>
          {typeof children === 'function' ? children(renderProps) : children}
          {!hideChevron && (
            <ChevronDown className="w-3.5 h-3.5 text-ink-muted shrink-0" />
          )}
        </>
      )}
    </AriaButton>
  );
}

export function SelectValue<T extends object>({
  className,
  ...props
}: AriaSelectValueProps<T>) {
  return (
    <AriaSelectValue
      data-slot="select-value"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn('truncate data-[placeholder]:text-ink-placeholder', cls)
      )}
    />
  );
}

export interface SelectContentProps<T extends object> extends AriaListBoxProps<T> {
  popoverClassName?: string;
}

export function SelectContent<T extends object>({
  className,
  popoverClassName,
  ...props
}: SelectContentProps<T>) {
  return (
    <Popover
      data-slot="select-popover"
      className={cn(
        'min-w-[var(--trigger-width)] p-0 overflow-hidden',
        popoverClassName
      )}
    >
      <ScrollArea className="max-h-64 p-1">
        <AriaListBox
          data-slot="select-content"
          {...props}
          className={composeRenderProps(className, (cls) =>
            cn('outline-none space-y-0.5', cls)
          )}
        />
      </ScrollArea>
    </Popover>
  );
}

export function SelectGroup<T extends object>({
  className,
  ...props
}: AriaListBoxSectionProps<T>) {
  return (
    <AriaListBoxSection
      data-slot="select-group"
      {...props}
      className={cn('', className)}
    />
  );
}

export function SelectSeparator({ className, ...props }: AriaSeparatorProps) {
  return (
    <AriaSeparator
      data-slot="select-separator"
      {...props}
      className={cn('-mx-1 my-1 border-t border-line', className)}
    />
  );
}

export function SelectItem<T extends object>({
  className,
  children,
  ...props
}: AriaListBoxItemProps<T>) {
  return (
    <AriaListBoxItem
      data-slot="select-item"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'flex items-center justify-between gap-2 px-2.5 py-1.5 text-sm rounded-lg cursor-pointer outline-none transition-colors text-ink-secondary data-[focused]:bg-subtle data-[focused]:text-ink data-[selected]:font-semibold data-[selected]:text-accent-text data-[selected]:bg-accent-soft/50 data-[disabled]:opacity-45 data-[disabled]:pointer-events-none',
          cls
        )
      )}
    >
      {(renderProps) => (
        <>
          <span className="truncate">
            {typeof children === 'function' ? children(renderProps) : children}
          </span>
          {renderProps.isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
        </>
      )}
    </AriaListBoxItem>
  );
}
