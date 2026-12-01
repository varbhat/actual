import { format, isValid, parse } from 'date-fns';

/**
 * Parses what the user typed into a date field, using the budget's date
 * format (date-fns tokens, e.g. `MM/dd/yyyy`). Also accepts ISO dates, and the
 * format without its year (current year assumed), like desktop's DateSelect.
 * Returns `yyyy-MM-dd`, or null while the text isn't a full date yet.
 */
export function parseDateInput(
  text: string,
  dateFormat: string,
  today: Date = new Date(),
): string | null {
  const value = text.trim();
  if (!value) return null;
  // `MM/dd/yyyy` → `MM/dd`, `yyyy-MM-dd` → `MM-dd`.
  const withoutYear = dateFormat.replace(/[^a-zA-Z]?y+[^a-zA-Z]?/, '');
  const attempts: [string, boolean][] = [
    [dateFormat, true],
    ['yyyy-MM-dd', true],
    [withoutYear, false],
  ];
  for (const [fmt, hasYear] of attempts) {
    const date = parse(value, fmt, today);
    if (!isValid(date)) continue;
    // `1/2/2` parses as year 2 mid-typing; wait for a 4-digit year.
    if (hasYear && date.getFullYear() < 1000) continue;
    return format(date, 'yyyy-MM-dd');
  }
  return null;
}
