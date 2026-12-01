import { type ComponentPropsWithRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  composeRenderProps,
  FieldError as AriaFieldError,
  type FieldErrorProps as AriaFieldErrorProps,
  Label as AriaLabel,
  type LabelProps as AriaLabelProps,
  Separator as AriaSeparator,
  type SeparatorProps as AriaSeparatorProps,
  Text as AriaText,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
  type TextProps as AriaTextProps,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';

export function FieldSet({
  className,
  ...props
}: ComponentPropsWithRef<'fieldset'>) {
  return (
    <fieldset
      data-slot="field-set"
      {...props}
      className={cn(
        'flex flex-col gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
        className
      )}
    />
  );
}

export interface FieldLegendProps extends ComponentPropsWithRef<'legend'> {
  variant?: 'legend' | 'label';
}

export function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: FieldLegendProps) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      {...props}
      className={cn(
        'mb-3 font-medium text-ink data-[variant=label]:text-sm data-[variant=legend]:text-base',
        className
      )}
    />
  );
}

export function FieldGroup({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="field-group"
      {...props}
      className={cn(
        'group/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3',
        className
      )}
    />
  );
}

export const fieldVariants = cva(
  'group/field flex w-full gap-1.5 data-[invalid]:text-danger',
  {
    variants: {
      orientation: {
        vertical: 'flex-col [&>*]:w-full',
        horizontal:
          'flex-row items-center [&>[data-slot=field-label]]:flex-auto has-[>[data-slot=field-content]]:items-start',
        responsive:
          'flex-col [&>*]:w-full sm:flex-row sm:items-center sm:[&>*]:w-auto sm:[&>[data-slot=field-label]]:flex-auto',
      },
    },
    defaultVariants: {
      orientation: 'vertical',
    },
  }
);

export interface FieldProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof fieldVariants> {}

export function Field({
  className,
  orientation = 'vertical',
  ...props
}: FieldProps) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      {...props}
      className={cn(fieldVariants({ orientation }), className)}
    />
  );
}

export interface TextFieldProps
  extends AriaTextFieldProps,
    VariantProps<typeof fieldVariants> {}

export function TextField({
  className,
  orientation = 'vertical',
  ...props
}: TextFieldProps) {
  return (
    <AriaTextField
      data-slot="field"
      data-orientation={orientation}
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(fieldVariants({ orientation }), cls)
      )}
    />
  );
}

export function FieldContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="field-content"
      {...props}
      className={cn(
        'group/field-content flex flex-1 flex-col gap-1 leading-snug',
        className
      )}
    />
  );
}

export const fieldLabelVariants = cva(
  'block font-medium select-none group-data-[disabled]/field:opacity-50 group-data-[disabled]/field:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'text-xs text-ink-secondary',
        paper: 'text-[11px] uppercase tracking-wider text-ink-muted',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface FieldLabelProps
  extends AriaLabelProps,
    VariantProps<typeof fieldLabelVariants> {}

export function FieldLabel({
  className,
  variant,
  ...props
}: FieldLabelProps) {
  return (
    <AriaLabel
      data-slot="field-label"
      {...props}
      className={cn(fieldLabelVariants({ variant }), className)}
    />
  );
}

export function FieldTitle({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="field-title"
      {...props}
      className={cn(
        'flex w-fit items-center gap-2 text-xs leading-snug font-medium text-ink-secondary group-data-[disabled]/field:opacity-50',
        className
      )}
    />
  );
}

export function FieldDescription({ className, ...props }: AriaTextProps) {
  return (
    <AriaText
      slot="description"
      data-slot="field-description"
      {...props}
      className={cn(
        'text-xs leading-normal font-normal text-ink-muted',
        className
      )}
    />
  );
}

export function FieldSeparator({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & Pick<AriaSeparatorProps, 'orientation'>) {
  return (
    <div
      data-slot="field-separator"
      data-content={Boolean(children)}
      {...props}
      className={cn('relative -my-1 flex items-center text-xs', className)}
    >
      <AriaSeparator className="w-full border-t border-line" />
      {children && (
        <span
          data-slot="field-separator-content"
          className="bg-surface px-2 text-ink-muted shrink-0"
        >
          {children}
        </span>
      )}
    </div>
  );
}

export function FieldError({ className, ...props }: AriaFieldErrorProps) {
  return (
    <AriaFieldError
      data-slot="field-error"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn('text-xs font-normal text-danger', cls)
      )}
    />
  );
}
