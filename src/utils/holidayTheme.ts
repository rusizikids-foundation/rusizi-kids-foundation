export type HolidayThemeMode = 'auto' | 'force_on' | 'force_off';

/**
 * Automatically returns true every year from December 10 through January 5 (inclusive),
 * regardless of the year, based on the current system calendar date.
 */
export function isHolidayWindowActive(date: Date = new Date()): boolean {
  const month = date.getMonth() + 1; // 1 = Jan ... 12 = Dec
  const day = date.getDate();
  return (month === 12 && day >= 10) || (month === 1 && day <= 5);
}

/**
 * Dynamically returns the upcoming New Year:
 * - During December (e.g., Dec 2026) -> 2027
 * - During January (e.g., Jan 2027) -> 2027
 */
export function getHolidayUpcomingNewYear(date: Date = new Date()): number {
  return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
}

/**
 * Determines whether the festive holiday theme is active, honoring optional Admin CMS override.
 */
export function isHolidayThemeActive(
  mode: HolidayThemeMode | undefined = 'auto',
  date: Date = new Date()
): boolean {
  if (mode === 'force_on') return true;
  if (mode === 'force_off') return false;
  return isHolidayWindowActive(date);
}

export function getHolidayGreeting(date: Date = new Date()): string {
  const newYear = getHolidayUpcomingNewYear(date);
  return `🎄 Merry Christmas & Happy New Year ${newYear} from Rusizi Kids Foundation! Wishing our children, families, and global supporters joy and blessings.`;
}
