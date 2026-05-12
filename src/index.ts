// ===== TYPES =====

export interface DateRange {
  start: Date;
  end: Date;
}

export type DateInput = Date | string | number;

export interface DateRangeStats {
  totalDays: number;
  weekdays: number;
  weekends: number;
  weeks: number;
  months: number;
  years: number;
}

// ===== CREATE =====

export function createDateRange(start: DateInput, end: DateInput): DateRange {
  const s = toDate(start);
  const e = toDate(end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) {
    throw new Error('Invalid date');
  }
  if (s > e) {
    throw new Error('Start date must be before or equal to end date');
  }
  return { start: s, end: e };
}

export function createDateRangeSafe(start: DateInput, end: DateInput): DateRange | null {
  try {
    return createDateRange(start, end);
  } catch {
    return null;
  }
}

export function fromDateRange(range: DateRange): DateRange {
  return { start: new Date(range.start), end: new Date(range.end) };
}

// ===== HELPERS =====

function toDate(input: DateInput): Date {
  if (input instanceof Date) return new Date(input.getTime());
  return new Date(input);
}

function clampDate(date: Date, min: Date, max: Date): Date {
  if (date < min) return new Date(min);
  if (date > max) return new Date(max);
  return new Date(date);
}

// ===== COMPARE =====

export function isEqual(a: DateRange, b: DateRange): boolean {
  return a.start.getTime() === b.start.getTime() && a.end.getTime() === b.end.getTime();
}

export function isBefore(a: DateRange, b: DateRange): boolean {
  return a.end < b.start;
}

export function isAfter(a: DateRange, b: DateRange): boolean {
  return a.start > b.end;
}

export function overlaps(a: DateRange, b: DateRange): boolean {
  return a.start < b.end && a.end > b.start;
}

export function touches(a: DateRange, b: DateRange): boolean {
  return a.end.getTime() === b.start.getTime() || b.end.getTime() === a.start.getTime();
}

export function overlapsOrTouches(a: DateRange, b: DateRange): boolean {
  return overlaps(a, b) || touches(a, b);
}

export function isSubset(a: DateRange, b: DateRange): boolean {
  return a.start >= b.start && a.end <= b.end;
}

export function isSuperset(a: DateRange, b: DateRange): boolean {
  return isSubset(b, a);
}

export function isStrictSubset(a: DateRange, b: DateRange): boolean {
  return (a.start > b.start && a.end <= b.end) || (a.start >= b.start && a.end < b.end);
}

export function isStrictSuperset(a: DateRange, b: DateRange): boolean {
  return isStrictSubset(b, a);
}

export function compare(a: DateRange, b: DateRange): number {
  if (isBefore(a, b)) return -1;
  if (isAfter(a, b)) return 1;
  return 0;
}

// ===== CONTAINS =====

export function contains(range: DateRange, date: DateInput): boolean {
  const d = toDate(date);
  return d >= range.start && d <= range.end;
}

export function containsExclusive(range: DateRange, date: DateInput): boolean {
  const d = toDate(date);
  return d > range.start && d < range.end;
}

export function containsStart(range: DateRange, date: DateInput): boolean {
  return toDate(date).getTime() === range.start.getTime();
}

export function containsEnd(range: DateRange, date: DateInput): boolean {
  return toDate(date).getTime() === range.end.getTime();
}

export function containsRange(outer: DateRange, inner: DateRange): boolean {
  return isSubset(inner, outer);
}

// ===== INTERSECTION & UNION =====

export function intersection(a: DateRange, b: DateRange): DateRange | null {
  if (!overlaps(a, b)) return null;
  return {
    start: new Date(Math.max(a.start.getTime(), b.start.getTime())),
    end: new Date(Math.min(a.end.getTime(), b.end.getTime()))
  };
}

export function union(a: DateRange, b: DateRange): DateRange | null {
  if (!overlapsOrTouches(a, b)) return null;
  return {
    start: new Date(Math.min(a.start.getTime(), b.start.getTime())),
    end: new Date(Math.max(a.end.getTime(), b.end.getTime()))
  };
}

export function difference(a: DateRange, b: DateRange): DateRange[] {
  if (!overlaps(a, b)) return [fromDateRange(a)];

  const results: DateRange[] = [];

  if (a.start < b.start) {
    results.push({ start: new Date(a.start), end: new Date(b.start) });
  }
  if (a.end > b.end) {
    results.push({ start: new Date(b.end), end: new Date(a.end) });
  }

  return results;
}

export function symmetricDifference(a: DateRange, b: DateRange): DateRange[] {
  const left = difference(a, b);
  const right = difference(b, a);
  return [...left, ...right];
}

// ===== DURATION =====

export function durationMs(range: DateRange): number {
  return range.end.getTime() - range.start.getTime();
}

export function durationSeconds(range: DateRange): number {
  return durationMs(range) / 1000;
}

export function durationMinutes(range: DateRange): number {
  return durationMs(range) / (1000 * 60);
}

export function durationHours(range: DateRange): number {
  return durationMs(range) / (1000 * 60 * 60);
}

export function durationDays(range: DateRange): number {
  return durationMs(range) / (1000 * 60 * 60 * 24);
}

export function durationWeeks(range: DateRange): number {
  return durationDays(range) / 7;
}

export function durationMonths(range: DateRange): number {
  return (range.end.getFullYear() - range.start.getFullYear()) * 12 +
    (range.end.getMonth() - range.start.getMonth()) +
    (range.end.getDate() - range.start.getDate()) / 30;
}

export function durationYears(range: DateRange): number {
  return durationMonths(range) / 12;
}

export function humanizeDuration(range: DateRange): string {
  const days = Math.floor(durationDays(range));
  if (days === 0) {
    const hours = Math.floor(durationHours(range));
    if (hours === 0) {
      const minutes = Math.floor(durationMinutes(range));
      if (minutes === 0) return `${Math.floor(durationSeconds(range))} seconds`;
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  }
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''}`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks !== 1 ? 's' : ''}`;
  }
  if (days < 365) {
    const months = Math.floor(days / 30);
    return `${months} month${months !== 1 ? 's' : ''}`;
  }
  const years = Math.floor(days / 365);
  return `${years} year${years !== 1 ? 's' : ''}`;
}

// ===== ITERATE =====

export function* iterateDays(range: DateRange): Generator<Date> {
  const current = new Date(range.start);
  current.setUTCHours(0, 0, 0, 0);
  const end = new Date(range.end);
  end.setUTCHours(23, 59, 59, 999);

  while (current <= end) {
    yield new Date(current);
    current.setUTCDate(current.getUTCDate() + 1);
  }
}

export function* iterateWeeks(range: DateRange): Generator<DateRange> {
  let current = new Date(range.start);
  current.setUTCHours(0, 0, 0, 0);

  while (current < range.end) {
    const weekEnd = new Date(current);
    weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);
    yield {
      start: new Date(current),
      end: weekEnd <= range.end ? weekEnd : new Date(range.end)
    };
    current = weekEnd;
  }
}

export function* iterateMonths(range: DateRange): Generator<DateRange> {
  let current = new Date(range.start);
  current.setUTCHours(0, 0, 0, 0);

  while (current < range.end) {
    const monthEnd = new Date(current);
    monthEnd.setUTCMonth(monthEnd.getUTCMonth() + 1);
    yield {
      start: new Date(current),
      end: monthEnd <= range.end ? monthEnd : new Date(range.end)
    };
    current = monthEnd;
  }
}

export function toArrayDays(range: DateRange): Date[] {
  return Array.from(iterateDays(range));
}

export function toArrayWeeks(range: DateRange): DateRange[] {
  return Array.from(iterateWeeks(range));
}

export function toArrayMonths(range: DateRange): DateRange[] {
  return Array.from(iterateMonths(range));
}

// ===== SPLIT =====

export function splitAt(range: DateRange, date: DateInput): [DateRange, DateRange] {
  const d = clampDate(toDate(date), range.start, range.end);
  return [
    { start: new Date(range.start), end: d },
    { start: new Date(d), end: new Date(range.end) }
  ];
}

export function splitByDays(range: DateRange, days: number): DateRange[] {
  const result: DateRange[] = [];
  let current = new Date(range.start);

  while (current < range.end) {
    const chunkEnd = new Date(current);
    chunkEnd.setUTCDate(chunkEnd.getUTCDate() + days);
    result.push({
      start: new Date(current),
      end: chunkEnd <= range.end ? chunkEnd : new Date(range.end)
    });
    current = chunkEnd;
  }

  return result;
}

export function splitByMonths(range: DateRange, months: number): DateRange[] {
  const result: DateRange[] = [];
  let current = new Date(range.start);

  while (current < range.end) {
    const chunkEnd = new Date(current);
    chunkEnd.setUTCMonth(chunkEnd.getUTCMonth() + months);
    result.push({
      start: new Date(current),
      end: chunkEnd <= range.end ? chunkEnd : new Date(range.end)
    });
    current = chunkEnd;
  }

  return result;
}

export function splitInto(range: DateRange, n: number): DateRange[] {
  if (n <= 0) return [];
  if (n === 1) return [fromDateRange(range)];

  const totalMs = durationMs(range);
  const chunkMs = totalMs / n;
  const result: DateRange[] = [];

  for (let i = 0; i < n; i++) {
    const start = new Date(range.start.getTime() + chunkMs * i);
    const end = i === n - 1 ? new Date(range.end) : new Date(range.start.getTime() + chunkMs * (i + 1));
    result.push({ start, end });
  }

  return result;
}

// ===== SHIFT =====

export function addMs(range: DateRange, ms: number): DateRange {
  return {
    start: new Date(range.start.getTime() + ms),
    end: new Date(range.end.getTime() + ms)
  };
}

export function addDays(range: DateRange, days: number): DateRange {
  return addMs(range, days * 24 * 60 * 60 * 1000);
}

export function addWeeks(range: DateRange, weeks: number): DateRange {
  return addDays(range, weeks * 7);
}

export function addMonths(range: DateRange, months: number): DateRange {
  const start = new Date(range.start);
  start.setUTCMonth(start.getUTCMonth() + months);
  const end = new Date(range.end);
  end.setUTCMonth(end.getUTCMonth() + months);
  return { start, end };
}

export function addYears(range: DateRange, years: number): DateRange {
  return addMonths(range, years * 12);
}

export function subtractDays(range: DateRange, days: number): DateRange {
  return addDays(range, -days);
}

export function subtractWeeks(range: DateRange, weeks: number): DateRange {
  return addWeeks(range, -weeks);
}

export function subtractMonths(range: DateRange, months: number): DateRange {
  return addMonths(range, -months);
}

export function subtractYears(range: DateRange, years: number): DateRange {
  return addYears(range, -years);
}

// ===== EXPAND / SHRINK =====

export function expandStart(range: DateRange, date: DateInput): DateRange {
  const d = toDate(date);
  return {
    start: d < range.start ? d : new Date(range.start),
    end: new Date(range.end)
  };
}

export function expandEnd(range: DateRange, date: DateInput): DateRange {
  const d = toDate(date);
  return {
    start: new Date(range.start),
    end: d > range.end ? d : new Date(range.end)
  };
}

export function expandToInclude(range: DateRange, date: DateInput): DateRange {
  const d = toDate(date);
  return {
    start: new Date(Math.min(range.start.getTime(), d.getTime())),
    end: new Date(Math.max(range.end.getTime(), d.getTime()))
  };
}

export function shrinkStart(range: DateRange, date: DateInput): DateRange {
  const d = toDate(date);
  if (d >= range.end) throw new Error('New start must be before end');
  return {
    start: d > range.start ? d : new Date(range.start),
    end: new Date(range.end)
  };
}

export function shrinkEnd(range: DateRange, date: DateInput): DateRange {
  const d = toDate(date);
  if (d <= range.start) throw new Error('New end must be after start');
  return {
    start: new Date(range.start),
    end: d < range.end ? d : new Date(range.end)
  };
}

// ===== STATS =====

export function countDays(range: DateRange): number {
  return Math.floor(durationDays(range)) + 1;
}

export function countWeekdays(range: DateRange): number {
  let count = 0;
  for (const day of iterateDays(range)) {
    const dow = day.getDay();
    if (dow !== 0 && dow !== 6) count++;
  }
  return count;
}

export function countWeekends(range: DateRange): number {
  return countDays(range) - countWeekdays(range);
}

export function countSundays(range: DateRange): number {
  let count = 0;
  for (const day of iterateDays(range)) {
    if (day.getDay() === 0) count++;
  }
  return count;
}

export function countSaturdays(range: DateRange): number {
  let count = 0;
  for (const day of iterateDays(range)) {
    if (day.getDay() === 6) count++;
  }
  return count;
}

export function getStats(range: DateRange): DateRangeStats {
  const days = countDays(range);
  return {
    totalDays: days,
    weekdays: countWeekdays(range),
    weekends: countWeekends(range),
    weeks: Math.ceil(days / 7),
    months: Math.ceil(durationMonths(range)),
    years: Math.ceil(durationYears(range))
  };
}

// ===== VALIDATE =====

export function isValid(range: DateRange): boolean {
  return range.start <= range.end;
}

export function isEmpty(range: DateRange): boolean {
  return range.start.getTime() === range.end.getTime();
}

export function isValidDate(date: DateInput): boolean {
  const d = toDate(date);
  return !isNaN(d.getTime());
}

// ===== MULTI-RANGE =====

export function mergeRanges(ranges: DateRange[]): DateRange[] {
  if (ranges.length === 0) return [];

  const sorted = [...ranges].sort((a, b) => a.start.getTime() - b.start.getTime());
  const merged: DateRange[] = [{ start: new Date(sorted[0].start), end: new Date(sorted[0].end) }];

  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    const current = sorted[i];

    if (current.start <= last.end) {
      if (current.end > last.end) {
        last.end = new Date(current.end);
      }
    } else {
      merged.push({ start: new Date(current.start), end: new Date(current.end) });
    }
  }

  return merged;
}

export function intersectRanges(ranges: DateRange[]): DateRange | null {
  if (ranges.length === 0) return null;

  let result: DateRange | null = { start: new Date(ranges[0].start), end: new Date(ranges[0].end) };

  for (let i = 1; i < ranges.length; i++) {
    result = intersection(result, ranges[i]);
    if (!result) return null;
  }

  return result;
}

export function unionRanges(ranges: DateRange[]): DateRange[] {
  return mergeRanges(ranges);
}

export function totalDurationMs(ranges: DateRange[]): number {
  return mergeRanges(ranges).reduce((sum, r) => sum + durationMs(r), 0);
}

export function totalDurationDays(ranges: DateRange[]): number {
  return mergeRanges(ranges).reduce((sum, r) => sum + durationDays(r), 0);
}

// ===== FORMAT =====

export function formatRange(range: DateRange, separator: string = ' - '): string {
  const opts: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  return `${range.start.toLocaleDateString(undefined, opts)}${separator}${range.end.toLocaleDateString(undefined, opts)}`;
}

export function toISOString(range: DateRange): { start: string; end: string } {
  return {
    start: range.start.toISOString(),
    end: range.end.toISOString()
  };
}

export function toString(range: DateRange): string {
  return formatRange(range);
}

// ===== FACTORY HELPERS =====

export function today(): DateRange {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function yesterday(): DateRange {
  return addDays(today(), -1);
}

export function tomorrow(): DateRange {
  return addDays(today(), 1);
}

export function thisWeek(): DateRange {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function thisMonth(): DateRange {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(1);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

export function thisYear(): DateRange {
  const start = new Date(new Date().getFullYear(), 0, 1);
  const end = new Date(new Date().getFullYear(), 11, 31, 23, 59, 59, 999);
  return { start, end };
}

export function lastNDays(n: number): DateRange {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - n + 1);
  return { start, end };
}

export function nextNDays(n: number): DateRange {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  end.setDate(end.getDate() + n - 1);
  return { start, end };
}
