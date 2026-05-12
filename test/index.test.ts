import { describe, it, expect } from 'vitest';
import {
  createDateRange,
  createDateRangeSafe,
  fromDateRange,
  isEqual,
  isBefore,
  isAfter,
  overlaps,
  touches,
  overlapsOrTouches,
  isSubset,
  isSuperset,
  isStrictSubset,
  isStrictSuperset,
  compare,
  contains,
  containsExclusive,
  containsStart,
  containsEnd,
  containsRange,
  intersection,
  union,
  difference,
  symmetricDifference,
  durationMs,
  durationSeconds,
  durationMinutes,
  durationHours,
  durationDays,
  durationWeeks,
  durationMonths,
  humanizeDuration,
  iterateDays,
  toArrayDays,
  toArrayWeeks,
  toArrayMonths,
  splitAt,
  splitByDays,
  splitByMonths,
  splitInto,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  subtractDays,
  subtractMonths,
  expandToInclude,
  shrinkStart,
  shrinkEnd,
  countDays,
  countWeekdays,
  countWeekends,
  getStats,
  isValid,
  isEmpty,
  isValidDate,
  mergeRanges,
  intersectRanges,
  totalDurationMs,
  totalDurationDays,
  formatRange,
  toISOString,
  today,
  thisWeek,
  thisMonth,
  thisYear,
  lastNDays,
  nextNDays,
  type DateRange
} from '../src/index';

function d(s: string): Date {
  return new Date(s);
}

function r(start: string, end: string): DateRange {
  return createDateRange(start, end);
}

// ===== CREATE =====

describe('createDateRange', () => {
  it('creates a valid range', () => {
    const range = r('2024-01-01', '2024-01-31');
    expect(range.start).toEqual(d('2024-01-01'));
    expect(range.end).toEqual(d('2024-01-31'));
  });

  it('accepts Date objects', () => {
    const range = createDateRange(new Date('2024-01-01'), new Date('2024-01-10'));
    expect(isValid(range)).toBe(true);
  });

  it('throws if start > end', () => {
    expect(() => r('2024-12-01', '2024-01-01')).toThrow();
  });

  it('throws for invalid dates', () => {
    expect(() => createDateRange('invalid', '2024-01-01')).toThrow();
  });
});

describe('createDateRangeSafe', () => {
  it('returns null for invalid input', () => {
    expect(createDateRangeSafe('invalid', '2024-01-01')).toBeNull();
    expect(createDateRangeSafe('2024-12-01', '2024-01-01')).toBeNull();
  });

  it('returns range for valid input', () => {
    expect(createDateRangeSafe('2024-01-01', '2024-01-10')).not.toBeNull();
  });
});

describe('fromDateRange', () => {
  it('creates a copy', () => {
    const original = r('2024-01-01', '2024-01-10');
    const copy = fromDateRange(original);
    copy.start.setFullYear(2025);
    expect(original.start.getFullYear()).toBe(2024);
  });
});

// ===== COMPARE =====

describe('isEqual', () => {
  it('returns true for equal ranges', () => {
    expect(isEqual(r('2024-01-01', '2024-01-10'), r('2024-01-01', '2024-01-10'))).toBe(true);
  });

  it('returns false for different ranges', () => {
    expect(isEqual(r('2024-01-01', '2024-01-10'), r('2024-01-01', '2024-01-11'))).toBe(false);
  });
});

describe('isBefore', () => {
  it('returns true when a is entirely before b', () => {
    expect(isBefore(r('2024-01-01', '2024-01-05'), r('2024-01-10', '2024-01-15'))).toBe(true);
  });

  it('returns false when overlapping', () => {
    expect(isBefore(r('2024-01-01', '2024-01-10'), r('2024-01-05', '2024-01-15'))).toBe(false);
  });
});

describe('isAfter', () => {
  it('returns true when a is entirely after b', () => {
    expect(isAfter(r('2024-01-20', '2024-01-25'), r('2024-01-01', '2024-01-10'))).toBe(true);
  });
});

describe('overlaps', () => {
  it('returns true for overlapping ranges', () => {
    expect(overlaps(r('2024-01-01', '2024-01-15'), r('2024-01-10', '2024-01-20'))).toBe(true);
  });

  it('returns true for contained range', () => {
    expect(overlaps(r('2024-01-01', '2024-01-20'), r('2024-01-05', '2024-01-10'))).toBe(true);
  });

  it('returns false for non-overlapping', () => {
    expect(overlaps(r('2024-01-01', '2024-01-05'), r('2024-01-10', '2024-01-15'))).toBe(false);
  });

  it('returns false for touching ranges', () => {
    expect(overlaps(r('2024-01-01', '2024-01-10'), r('2024-01-10', '2024-01-20'))).toBe(false);
  });
});

describe('touches', () => {
  it('returns true for adjacent ranges', () => {
    expect(touches(r('2024-01-01', '2024-01-10'), r('2024-01-10', '2024-01-20'))).toBe(true);
  });

  it('returns false for non-adjacent', () => {
    expect(touches(r('2024-01-01', '2024-01-05'), r('2024-01-10', '2024-01-15'))).toBe(false);
  });
});

describe('overlapsOrTouches', () => {
  it('returns true for overlapping', () => {
    expect(overlapsOrTouches(r('2024-01-01', '2024-01-15'), r('2024-01-10', '2024-01-20'))).toBe(true);
  });

  it('returns true for touching', () => {
    expect(overlapsOrTouches(r('2024-01-01', '2024-01-10'), r('2024-01-10', '2024-01-20'))).toBe(true);
  });

  it('returns false for separated', () => {
    expect(overlapsOrTouches(r('2024-01-01', '2024-01-05'), r('2024-01-10', '2024-01-15'))).toBe(false);
  });
});

describe('isSubset', () => {
  it('returns true when a is within b', () => {
    expect(isSubset(r('2024-01-05', '2024-01-08'), r('2024-01-01', '2024-01-10'))).toBe(true);
  });

  it('returns true when equal', () => {
    expect(isSubset(r('2024-01-01', '2024-01-10'), r('2024-01-01', '2024-01-10'))).toBe(true);
  });

  it('returns false when not contained', () => {
    expect(isSubset(r('2024-01-01', '2024-01-15'), r('2024-01-05', '2024-01-10'))).toBe(false);
  });
});

describe('isSuperset', () => {
  it('returns true when b is within a', () => {
    expect(isSuperset(r('2024-01-01', '2024-01-10'), r('2024-01-05', '2024-01-08'))).toBe(true);
  });
});

describe('isStrictSubset', () => {
  it('returns true for proper subset', () => {
    expect(isStrictSubset(r('2024-01-05', '2024-01-08'), r('2024-01-01', '2024-01-10'))).toBe(true);
  });

  it('returns false for equal ranges', () => {
    expect(isStrictSubset(r('2024-01-01', '2024-01-10'), r('2024-01-01', '2024-01-10'))).toBe(false);
  });
});

describe('compare', () => {
  it('returns -1 when a before b', () => {
    expect(compare(r('2024-01-01', '2024-01-05'), r('2024-01-10', '2024-01-15'))).toBe(-1);
  });

  it('returns 1 when a after b', () => {
    expect(compare(r('2024-01-20', '2024-01-25'), r('2024-01-01', '2024-01-10'))).toBe(1);
  });

  it('returns 0 when overlapping', () => {
    expect(compare(r('2024-01-01', '2024-01-15'), r('2024-01-10', '2024-01-20'))).toBe(0);
  });
});

// ===== CONTAINS =====

describe('contains', () => {
  const range = r('2024-01-01', '2024-01-31');

  it('returns true for date inside range', () => {
    expect(contains(range, '2024-01-15')).toBe(true);
  });

  it('returns true for start and end dates', () => {
    expect(contains(range, '2024-01-01')).toBe(true);
    expect(contains(range, '2024-01-31')).toBe(true);
  });

  it('returns false for date outside range', () => {
    expect(contains(range, '2024-02-01')).toBe(false);
  });
});

describe('containsExclusive', () => {
  const range = r('2024-01-01', '2024-01-31');

  it('returns false for start and end', () => {
    expect(containsExclusive(range, '2024-01-01')).toBe(false);
    expect(containsExclusive(range, '2024-01-31')).toBe(false);
  });

  it('returns true for date strictly inside', () => {
    expect(containsExclusive(range, '2024-01-15')).toBe(true);
  });
});

describe('containsStart / containsEnd', () => {
  const range = r('2024-01-01', '2024-01-31');

  it('containsStart checks start boundary', () => {
    expect(containsStart(range, '2024-01-01')).toBe(true);
    expect(containsStart(range, '2024-01-02')).toBe(false);
  });

  it('containsEnd checks end boundary', () => {
    expect(containsEnd(range, '2024-01-31')).toBe(true);
    expect(containsEnd(range, '2024-01-30')).toBe(false);
  });
});

describe('containsRange', () => {
  it('checks if outer contains inner', () => {
    expect(containsRange(r('2024-01-01', '2024-01-31'), r('2024-01-10', '2024-01-20'))).toBe(true);
    expect(containsRange(r('2024-01-10', '2024-01-20'), r('2024-01-01', '2024-01-31'))).toBe(false);
  });
});

// ===== INTERSECTION & UNION =====

describe('intersection', () => {
  it('returns overlap', () => {
    const result = intersection(r('2024-01-01', '2024-01-15'), r('2024-01-10', '2024-01-20'));
    expect(result).not.toBeNull();
    expect(result!.start).toEqual(d('2024-01-10'));
    expect(result!.end).toEqual(d('2024-01-15'));
  });

  it('returns null for non-overlapping', () => {
    expect(intersection(r('2024-01-01', '2024-01-05'), r('2024-01-10', '2024-01-15'))).toBeNull();
  });
});

describe('union', () => {
  it('merges overlapping ranges', () => {
    const result = union(r('2024-01-01', '2024-01-15'), r('2024-01-10', '2024-01-20'));
    expect(result).not.toBeNull();
    expect(result!.start).toEqual(d('2024-01-01'));
    expect(result!.end).toEqual(d('2024-01-20'));
  });

  it('merges touching ranges', () => {
    const result = union(r('2024-01-01', '2024-01-10'), r('2024-01-10', '2024-01-20'));
    expect(result).not.toBeNull();
    expect(result!.start).toEqual(d('2024-01-01'));
    expect(result!.end).toEqual(d('2024-01-20'));
  });

  it('returns null for non-overlapping', () => {
    expect(union(r('2024-01-01', '2024-01-05'), r('2024-01-10', '2024-01-15'))).toBeNull();
  });
});

describe('difference', () => {
  it('returns left portion when b starts inside a', () => {
    const result = difference(r('2024-01-01', '2024-01-20'), r('2024-01-10', '2024-01-30'));
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(createDateRange('2024-01-01', '2024-01-10'));
  });

  it('returns both portions when b is inside a', () => {
    const result = difference(r('2024-01-01', '2024-01-30'), r('2024-01-10', '2024-01-20'));
    expect(result).toHaveLength(2);
    expect(result[0].start).toEqual(d('2024-01-01'));
    expect(result[0].end).toEqual(d('2024-01-10'));
    expect(result[1].start).toEqual(d('2024-01-20'));
    expect(result[1].end).toEqual(d('2024-01-30'));
  });

  it('returns full range when no overlap', () => {
    const result = difference(r('2024-01-01', '2024-01-10'), r('2024-01-20', '2024-01-30'));
    expect(result).toHaveLength(1);
    expect(result[0].start).toEqual(d('2024-01-01'));
  });
});

describe('symmetricDifference', () => {
  it('returns non-overlapping parts', () => {
    const result = symmetricDifference(r('2024-01-01', '2024-01-15'), r('2024-01-10', '2024-01-20'));
    expect(result).toHaveLength(2);
  });
});

// ===== DURATION =====

describe('durations', () => {
  const range = r('2024-01-01T00:00:00Z', '2024-01-11T00:00:00Z');

  it('durationMs returns milliseconds', () => {
    expect(durationMs(range)).toBe(10 * 24 * 60 * 60 * 1000);
  });

  it('durationSeconds returns seconds', () => {
    expect(durationSeconds(range)).toBe(10 * 24 * 60 * 60);
  });

  it('durationMinutes returns minutes', () => {
    expect(durationMinutes(range)).toBe(10 * 24 * 60);
  });

  it('durationHours returns hours', () => {
    expect(durationHours(range)).toBe(10 * 24);
  });

  it('durationDays returns days', () => {
    expect(durationDays(range)).toBe(10);
  });

  it('durationWeeks returns weeks', () => {
    expect(durationWeeks(range)).toBeCloseTo(10 / 7, 5);
  });
});

describe('humanizeDuration', () => {
  it('returns seconds for sub-minute', () => {
    expect(humanizeDuration(createDateRange('2024-01-01T00:00:00Z', '2024-01-01T00:00:30Z'))).toBe('30 seconds');
  });

  it('returns minutes for sub-hour', () => {
    expect(humanizeDuration(createDateRange('2024-01-01T00:00:00Z', '2024-01-01T00:45:00Z'))).toBe('45 minutes');
  });

  it('returns hours for sub-day', () => {
    expect(humanizeDuration(createDateRange('2024-01-01T00:00:00Z', '2024-01-01T05:00:00Z'))).toBe('5 hours');
  });

  it('returns days', () => {
    expect(humanizeDuration(r('2024-01-01', '2024-01-04'))).toBe('3 days');
  });

  it('returns weeks', () => {
    expect(humanizeDuration(r('2024-01-01', '2024-01-22'))).toBe('3 weeks');
  });

  it('returns months', () => {
    expect(humanizeDuration(r('2024-01-01', '2024-04-01'))).toBe('3 months');
  });

  it('returns years', () => {
    expect(humanizeDuration(r('2024-01-01', '2026-01-01'))).toBe('2 years');
  });
});

// ===== ITERATE =====

describe('iterateDays / toArrayDays', () => {
  it('yields each day', () => {
    const days = toArrayDays(r('2024-01-01', '2024-01-03'));
    expect(days).toHaveLength(3);
    expect(days[0]).toEqual(d('2024-01-01'));
    expect(days[2]).toEqual(d('2024-01-03'));
  });
});

describe('toArrayWeeks', () => {
  it('splits into weekly ranges', () => {
    const weeks = toArrayWeeks(r('2024-01-01', '2024-01-21'));
    expect(weeks.length).toBe(3);
  });
});

describe('toArrayMonths', () => {
  it('splits into monthly ranges', () => {
    const months = toArrayMonths(r('2024-01-01', '2024-03-31'));
    expect(months.length).toBe(3);
  });
});

// ===== SPLIT =====

describe('splitAt', () => {
  it('splits range at date', () => {
    const [left, right] = splitAt(r('2024-01-01', '2024-01-31'), '2024-01-15');
    expect(left.end).toEqual(d('2024-01-15'));
    expect(right.start).toEqual(d('2024-01-15'));
  });
});

describe('splitByDays', () => {
  it('splits into chunks of N days', () => {
    const chunks = splitByDays(r('2024-01-01', '2024-01-10'), 3);
    expect(chunks).toHaveLength(3);
    expect(chunks[0].start).toEqual(d('2024-01-01'));
  });
});

describe('splitByMonths', () => {
  it('splits into monthly chunks', () => {
    const chunks = splitByMonths(r('2024-01-01', '2024-06-30'), 2);
    expect(chunks.length).toBe(3);
  });
});

describe('splitInto', () => {
  it('splits into N equal parts', () => {
    const parts = splitInto(r('2024-01-01', '2024-01-11'), 2);
    expect(parts).toHaveLength(2);
    expect(parts[0].start).toEqual(d('2024-01-01'));
    expect(parts[1].end).toEqual(d('2024-01-11'));
  });

  it('returns single range for n=1', () => {
    expect(splitInto(r('2024-01-01', '2024-01-10'), 1)).toHaveLength(1);
  });

  it('returns empty for n=0', () => {
    expect(splitInto(r('2024-01-01', '2024-01-10'), 0)).toEqual([]);
  });
});

// ===== SHIFT =====

describe('addDays', () => {
  it('shifts range forward', () => {
    const range = addDays(r('2024-01-01', '2024-01-10'), 5);
    expect(range.start).toEqual(d('2024-01-06'));
    expect(range.end).toEqual(d('2024-01-15'));
  });
});

describe('subtractDays', () => {
  it('shifts range backward', () => {
    const range = subtractDays(r('2024-01-10', '2024-01-20'), 5);
    expect(range.start).toEqual(d('2024-01-05'));
  });
});

describe('addMonths', () => {
  it('shifts by months', () => {
    const range = addMonths(r('2024-01-01', '2024-03-01'), 2);
    expect(range.start).toEqual(d('2024-03-01'));
    expect(range.end).toEqual(d('2024-05-01'));
  });
});

describe('subtractMonths', () => {
  it('shifts backward by months', () => {
    const range = subtractMonths(r('2024-03-01', '2024-05-01'), 2);
    expect(range.start).toEqual(d('2024-01-01'));
  });
});

describe('addWeeks', () => {
  it('shifts by weeks', () => {
    const range = addWeeks(r('2024-01-01', '2024-01-07'), 1);
    expect(range.start).toEqual(d('2024-01-08'));
  });
});

describe('addYears', () => {
  it('shifts by years', () => {
    const range = addYears(r('2024-01-01', '2024-06-01'), 1);
    expect(range.start.getFullYear()).toBe(2025);
  });
});

// ===== EXPAND / SHRINK =====

describe('expandToInclude', () => {
  it('expands start', () => {
    const range = expandToInclude(r('2024-01-10', '2024-01-20'), '2024-01-05');
    expect(range.start).toEqual(d('2024-01-05'));
  });

  it('expands end', () => {
    const range = expandToInclude(r('2024-01-10', '2024-01-20'), '2024-01-25');
    expect(range.end).toEqual(d('2024-01-25'));
  });

  it('does not shrink', () => {
    const range = expandToInclude(r('2024-01-10', '2024-01-20'), '2024-01-15');
    expect(range.start).toEqual(d('2024-01-10'));
    expect(range.end).toEqual(d('2024-01-20'));
  });
});

describe('shrinkStart', () => {
  it('shrinks start', () => {
    const range = shrinkStart(r('2024-01-01', '2024-01-20'), '2024-01-05');
    expect(range.start).toEqual(d('2024-01-05'));
  });

  it('throws if new start >= end', () => {
    expect(() => shrinkStart(r('2024-01-01', '2024-01-10'), '2024-01-10')).toThrow();
  });
});

describe('shrinkEnd', () => {
  it('shrinks end', () => {
    const range = shrinkEnd(r('2024-01-01', '2024-01-20'), '2024-01-15');
    expect(range.end).toEqual(d('2024-01-15'));
  });

  it('throws if new end <= start', () => {
    expect(() => shrinkEnd(r('2024-01-10', '2024-01-20'), '2024-01-10')).toThrow();
  });
});

// ===== STATS =====

describe('countDays', () => {
  it('counts days in range', () => {
    expect(countDays(r('2024-01-01', '2024-01-10'))).toBe(10);
  });
});

describe('countWeekdays', () => {
  it('counts weekdays', () => {
    // 2024-01-01 (Mon) to 2024-01-07 (Sun) = 5 weekdays
    expect(countWeekdays(r('2024-01-01', '2024-01-07'))).toBe(5);
  });
});

describe('countWeekends', () => {
  it('counts weekend days', () => {
    // 2024-01-01 (Mon) to 2024-01-07 (Sun) = 2 weekend days
    expect(countWeekends(r('2024-01-01', '2024-01-07'))).toBe(2);
  });
});

describe('getStats', () => {
  it('returns stats', () => {
    const stats = getStats(r('2024-01-01', '2024-01-31'));
    expect(stats.totalDays).toBe(31);
    expect(stats.weekdays).toBeGreaterThan(0);
    expect(stats.weekends).toBeGreaterThan(0);
    expect(stats.weekdays + stats.weekends).toBe(stats.totalDays);
  });
});

// ===== VALIDATE =====

describe('isValid', () => {
  it('returns true for valid range', () => {
    expect(isValid(r('2024-01-01', '2024-01-10'))).toBe(true);
  });
});

describe('isEmpty', () => {
  it('returns true for zero-duration range', () => {
    expect(isEmpty(r('2024-01-01', '2024-01-01'))).toBe(true);
  });

  it('returns false for non-zero range', () => {
    expect(isEmpty(r('2024-01-01', '2024-01-02'))).toBe(false);
  });
});

describe('isValidDate', () => {
  it('returns true for valid date string', () => {
    expect(isValidDate('2024-01-01')).toBe(true);
  });

  it('returns false for invalid date string', () => {
    expect(isValidDate('invalid')).toBe(false);
  });
});

// ===== MULTI-RANGE =====

describe('mergeRanges', () => {
  it('merges overlapping ranges', () => {
    const merged = mergeRanges([
      r('2024-01-01', '2024-01-10'),
      r('2024-01-05', '2024-01-15'),
      r('2024-01-20', '2024-01-30')
    ]);
    expect(merged).toHaveLength(2);
    expect(merged[0].start).toEqual(d('2024-01-01'));
    expect(merged[0].end).toEqual(d('2024-01-15'));
    expect(merged[1].start).toEqual(d('2024-01-20'));
  });

  it('returns empty for empty input', () => {
    expect(mergeRanges([])).toEqual([]);
  });

  it('handles single range', () => {
    expect(mergeRanges([r('2024-01-01', '2024-01-10')])).toHaveLength(1);
  });
});

describe('intersectRanges', () => {
  it('returns common intersection', () => {
    const result = intersectRanges([
      r('2024-01-01', '2024-01-20'),
      r('2024-01-10', '2024-01-30')
    ]);
    expect(result).not.toBeNull();
    expect(result!.start).toEqual(d('2024-01-10'));
    expect(result!.end).toEqual(d('2024-01-20'));
  });

  it('returns null when no common overlap', () => {
    const result = intersectRanges([
      r('2024-01-01', '2024-01-10'),
      r('2024-01-20', '2024-01-30')
    ]);
    expect(result).toBeNull();
  });
});

describe('totalDurationMs / totalDurationDays', () => {
  it('sums duration after merging', () => {
    const ms = totalDurationMs([
      r('2024-01-01', '2024-01-10'),
      r('2024-01-05', '2024-01-15')
    ]);
    expect(ms).toBe(14 * 24 * 60 * 60 * 1000);
  });

  it('sums days for non-overlapping ranges', () => {
    const days = totalDurationDays([
      r('2024-01-01', '2024-01-10'),
      r('2024-01-20', '2024-01-25')
    ]);
    expect(days).toBe(14);
  });
});

// ===== FORMAT =====

describe('formatRange', () => {
  it('formats as string', () => {
    const str = formatRange(r('2024-01-01', '2024-01-31'));
    expect(str).toContain('2024');
    expect(str).toContain(' - ');
  });
});

describe('toISOString', () => {
  it('returns ISO strings', () => {
    const result = toISOString(r('2024-01-01T00:00:00Z', '2024-01-10T00:00:00Z'));
    expect(result.start).toBe('2024-01-01T00:00:00.000Z');
    expect(result.end).toBe('2024-01-10T00:00:00.000Z');
  });
});

// ===== FACTORY HELPERS =====

describe('today', () => {
  it('returns range spanning today', () => {
    const range = today();
    expect(range.start.getHours()).toBe(0);
    expect(range.end.getHours()).toBe(23);
  });
});

describe('thisWeek', () => {
  it('returns 7-day range', () => {
    const range = thisWeek();
    expect(countDays(range)).toBe(7);
  });
});

describe('thisMonth', () => {
  it('returns current month', () => {
    const range = thisMonth();
    expect(range.start.getDate()).toBe(1);
    expect(range.start.getMonth()).toBe(new Date().getMonth());
  });
});

describe('thisYear', () => {
  it('returns current year', () => {
    const range = thisYear();
    expect(range.start.getMonth()).toBe(0);
    expect(range.start.getDate()).toBe(1);
    expect(range.end.getMonth()).toBe(11);
    expect(range.end.getDate()).toBe(31);
  });
});

describe('lastNDays / nextNDays', () => {
  it('lastNDays spans N days including today', () => {
    const range = lastNDays(7);
    expect(countDays(range)).toBe(7);
  });

  it('nextNDays spans N days including today', () => {
    const range = nextNDays(7);
    expect(countDays(range)).toBe(7);
  });
});
