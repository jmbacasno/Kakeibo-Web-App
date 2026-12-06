import {
  composeRenderProps,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  type ListBoxItemProps as AriaListBoxItemProps,
  type ListBoxProps as AriaListBoxProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';

export function ListBox<T extends object>({
  className,
  ...props
}: AriaListBoxProps<T>) {
  return (
    <AriaListBox
      data-slot="listbox"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn('outline-none', cls)
      )}
    />
  );
}

export function ListBoxItem<T extends object>({
  className,
  ...props
}: AriaListBoxItemProps<T>) {
  return (
    <AriaListBoxItem
      data-slot="listbox-item"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'group relative select-none outline-none cursor-pointer transition-colors data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-accent-text data-[disabled]:pointer-events-none data-[disabled]:opacity-45',
          cls
        )
      )}
    />
  );
}

export type { AriaListBoxItemProps as ListBoxItemProps, AriaListBoxProps as ListBoxProps };
