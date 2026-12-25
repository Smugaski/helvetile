import { useSyncExternalStore } from 'react';

/** A part of a date that has its own picker column. */
export type DatePart = 'day' | 'month' | 'year';

const subscribe = () => () => {};

/**
 * The locale to format with. The server and the first render use `en-US`, so markup matches.
 *
 * @param locale - Locale from the caller, used as it is.
 * @returns A BCP 47 locale.
 */
export function useLocale(locale?: string): string {
    const device = useSyncExternalStore(
        subscribe,
        () => navigator.language || 'en-US',
        () => 'en-US',
    );
    return locale ?? device;
}

/**
 * Drops the time from a date.
 *
 * @param date - Any date.
 * @returns Local midnight on the same day.
 */
export const startOfDay = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

/**
 * Moves a date by whole days. Safe across daylight saving changes.
 *
 * @param date - Date to start from.
 * @param days - Days to add.
 * @returns The new date.
 */
export const addDays = (date: Date, days: number): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/**
 * Counts the days in a month.
 *
 * @param year - Full year.
 * @param month - Month from 0 to 11.
 * @returns 28 to 31.
 */
export const daysInMonth = (year: number, month: number): number =>
    new Date(year, month + 1, 0).getDate();

/**
 * Builds a date, moving the day back when the month is too short for it.
 *
 * @param year - Full year.
 * @param month - Month, which may be outside 0 to 11.
 * @param day - Day of the month.
 * @returns A valid date in that month.
 */
export function clampedDate(year: number, month: number, day: number): Date {
    const first = new Date(year, month, 1);
    const last = daysInMonth(first.getFullYear(), first.getMonth());
    return new Date(first.getFullYear(), first.getMonth(), Math.min(day, last));
}

/**
 * Whether two values are the same calendar day.
 *
 * @param a - First date.
 * @param b - Second date.
 * @returns False when either one is missing.
 */
export const sameDay = (a?: Date | null, b?: Date | null): boolean =>
    !!a && !!b && startOfDay(a).getTime() === startOfDay(b).getTime();

/**
 * Keeps a date between two others, comparing days only.
 *
 * @param date - Date to limit.
 * @param min - Earliest date.
 * @param max - Latest date.
 * @returns The date, or the nearer limit.
 */
export function clampDate(date: Date, min?: Date, max?: Date): Date {
    if (min && date < startOfDay(min)) return startOfDay(min);
    if (max && date > startOfDay(max)) return startOfDay(max);
    return date;
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

/**
 * Formats a date for form submission.
 *
 * @param date - Local date.
 * @returns `YYYY-MM-DD`.
 */
export const isoDate = (date: Date): string =>
    `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * Formats a time.
 *
 * @param hours - Hours from 0 to 23.
 * @param minutes - Minutes from 0 to 59.
 * @returns `HH:mm`.
 */
export const isoTime = (hours: number, minutes: number): string => `${pad(hours)}:${pad(minutes)}`;

/**
 * Reads the order of day, month and year in a locale.
 *
 * @param locale - BCP 47 locale.
 * @returns The three parts, first to last.
 */
export function datePartOrder(locale: string): DatePart[] {
    const parts = new Intl.DateTimeFormat(locale, { calendar: 'gregory' }).formatToParts(
        new Date(),
    );
    return parts
        .map((part) => part.type)
        .filter((type): type is DatePart => /^(day|month|year)$/.test(type));
}

/**
 * Lists the names of the months.
 *
 * @param locale - BCP 47 locale.
 * @returns Twelve full names.
 */
export function monthNames(locale: string): string[] {
    const format = new Intl.DateTimeFormat(locale, { month: 'long', calendar: 'gregory' });
    return Array.from({ length: 12 }, (_, month) => format.format(new Date(2024, month, 1)));
}

/**
 * Finds the first day of the week in a locale.
 *
 * @param locale - BCP 47 locale.
 * @returns 0 for Sunday to 6 for Saturday.
 */
export function firstWeekday(locale: string): number {
    type WeekLocale = Intl.Locale & {
        getWeekInfo?: () => { firstDay: number };
        weekInfo?: { firstDay: number };
    };
    const info = new Intl.Locale(locale) as WeekLocale;
    const day = info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay;
    if (day !== undefined) return day % 7;
    // Firefox has no week data yet. These regions start on Sunday; most others on Monday.
    return /-(US|CA|MX|BR|JP|KR|IL|IN|ZA|TW|HK)\b/.test(info.maximize().toString()) ? 0 : 1;
}
