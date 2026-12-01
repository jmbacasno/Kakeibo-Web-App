import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Calendar as AriaCalendar,
  CalendarCell as AriaCalendarCell,
  type CalendarCellProps as AriaCalendarCellProps,
  CalendarGrid as AriaCalendarGrid,
  CalendarGridBody as AriaCalendarGridBody,
  type CalendarGridBodyProps as AriaCalendarGridBodyProps,
  CalendarGridHeader as AriaCalendarGridHeader,
  type CalendarGridHeaderProps as AriaCalendarGridHeaderProps,
  type CalendarGridProps as AriaCalendarGridProps,
  CalendarHeaderCell as AriaCalendarHeaderCell,
  type CalendarHeaderCellProps as AriaCalendarHeaderCellProps,
  CalendarHeading as AriaCalendarHeading,
  type CalendarHeadingProps as AriaCalendarHeadingProps,
  type CalendarProps as AriaCalendarProps,
  composeRenderProps,
  type DateValue,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { Button } from './Button';

export interface CalendarProps<T extends DateValue> extends AriaCalendarProps<T> {
  weekdayStyle?: AriaCalendarGridProps['weekdayStyle'];
}

export function CalendarHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <header
      data-slot="calendar-header"
      {...props}
      className={cn('flex items-center justify-between gap-2 pb-3', className)}
    />
  );
}

export function CalendarHeading({ className, ...props }: AriaCalendarHeadingProps) {
  return (
    <AriaCalendarHeading
      data-slot="calendar-heading"
      {...props}
      className={cn('text-sm font-semibold text-ink tabular-nums', className)}
    />
  );
}

export function CalendarGrid({ className, ...props }: AriaCalendarGridProps) {
  return (
    <AriaCalendarGrid
      data-slot="calendar-grid"
      {...props}
      className={cn('w-full border-collapse select-none', className)}
    />
  );
}

export function CalendarGridHeader({
  className,
  ...props
}: AriaCalendarGridHeaderProps) {
  return (
    <AriaCalendarGridHeader
      data-slot="calendar-grid-header"
      {...props}
      className={cn('', className)}
    />
  );
}

export function CalendarHeaderCell({
  className,
  ...props
}: AriaCalendarHeaderCellProps) {
  return (
    <AriaCalendarHeaderCell
      data-slot="calendar-header-cell"
      {...props}
      className={cn(
        'w-8 pb-2 text-center text-[11px] font-medium text-ink-muted',
        className
      )}
    />
  );
}

export function CalendarGridBody({
  className,
  ...props
}: AriaCalendarGridBodyProps) {
  return (
    <AriaCalendarGridBody
      data-slot="calendar-grid-body"
      {...props}
      className={cn('', className)}
    />
  );
}

export function CalendarCell({ className, ...props }: AriaCalendarCellProps) {
  return (
    <AriaCalendarCell
      data-slot="calendar-cell"
      {...props}
      className={composeRenderProps(className, (cls) =>
        cn(
          'size-8 mx-auto flex items-center justify-center rounded-md text-xs font-normal text-ink tabular-nums outline-none transition-colors cursor-pointer',
          'data-[hovered]:bg-subtle data-[hovered]:text-ink',
          'data-[today]:bg-accent-soft data-[today]:text-accent-text data-[today]:font-semibold',
          'data-[selected]:bg-accent data-[selected]:text-white data-[selected]:font-semibold data-[selected]:data-[hovered]:bg-accent-hover',
          'data-[outside-month]:text-ink-muted/40',
          'data-[disabled]:text-ink-muted/35 data-[disabled]:pointer-events-none',
          'data-[unavailable]:line-through data-[unavailable]:opacity-40 data-[unavailable]:pointer-events-none',
          'data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-1 data-[focus-visible]:outline-accent-text',
          cls
        )
      )}
    />
  );
}

export function Calendar<T extends DateValue>({
  className,
  weekdayStyle = 'short',
  ...props
}: CalendarProps<T>) {
  return (
    <AriaCalendar
      data-slot="calendar"
      {...props}
      className={composeRenderProps(className, (cls) => cn('w-fit', cls))}
    >
      <CalendarHeader>
        <Button slot="previous" variant="ghost" size="iconSm">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <CalendarHeading />
        <Button slot="next" variant="ghost" size="iconSm">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </CalendarHeader>

      <CalendarGrid weekdayStyle={weekdayStyle}>
        <CalendarGridHeader>
          {(day) => <CalendarHeaderCell>{day}</CalendarHeaderCell>}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => <CalendarCell date={date} />}
        </CalendarGridBody>
      </CalendarGrid>
    </AriaCalendar>
  );
}
