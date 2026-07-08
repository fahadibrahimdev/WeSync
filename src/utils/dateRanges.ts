export type TimeView = 'day' | 'week' | 'month' | 'all';

export function getDateRange(
  timeView: Exclude<TimeView, 'all'>,
  referenceDate: Date = new Date(),
): { start: Date; end: Date } {
  const ref = new Date(referenceDate);
  ref.setHours(0, 0, 0, 0);

  if (timeView === 'day') {
    const start = new Date(ref);
    const end = new Date(ref);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (timeView === 'week') {
    const start = new Date(ref);
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diff);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  const start = new Date(ref.getFullYear(), ref.getMonth(), 1);
  const end = new Date(ref.getFullYear(), ref.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

export function formatTimeViewLabel(
  timeView: TimeView,
  referenceDate: Date = new Date(),
): string {
  if (timeView === 'all') return 'All time';

  if (timeView === 'day') {
    return referenceDate.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  const { start, end } = getDateRange(timeView, referenceDate);

  if (timeView === 'week') {
    return `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  }

  return referenceDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function shiftReferenceDate(
  timeView: Exclude<TimeView, 'all'>,
  referenceDate: Date,
  direction: -1 | 1,
): Date {
  const next = new Date(referenceDate);
  if (timeView === 'day') {
    next.setDate(next.getDate() + direction);
  } else if (timeView === 'week') {
    next.setDate(next.getDate() + direction * 7);
  } else {
    next.setMonth(next.getMonth() + direction);
  }
  return next;
}

export function toISODate(date: Date): string {
  return date.toISOString().split('T')[0];
}
