import { isLeapJalaaliYear, isValidJalaaliDate, jalaaliMonthLength, toGregorian, toJalaali } from 'jalaali-js';

export const KURDISH_YEAR_OFFSET = 1321;

export interface KurdishDateParts { year: number; month: number; day: number }

export function getKurdishDate(date: Date): KurdishDateParts {
  const jalaali = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return { year: jalaali.jy + KURDISH_YEAR_OFFSET, month: jalaali.jm, day: jalaali.jd };
}

export function getKurdishMonthLength(year: number, month: number) {
  return jalaaliMonthLength(year - KURDISH_YEAR_OFFSET, month);
}

export function isKurdishLeapYear(year: number) {
  return isLeapJalaaliYear(year - KURDISH_YEAR_OFFSET);
}

export function isValidKurdishDate({ year, month, day }: KurdishDateParts) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12) return false;
  return isValidJalaaliDate(year - KURDISH_YEAR_OFFSET, month, day);
}

export function toGregorianIso({ year, month, day }: KurdishDateParts) {
  if (!isValidKurdishDate({ year, month, day })) return null;
  const gregorian = toGregorian(year - KURDISH_YEAR_OFFSET, month, day);
  return `${gregorian.gy}-${String(gregorian.gm).padStart(2, '0')}-${String(gregorian.gd).padStart(2, '0')}`;
}

export function fromGregorianIso(value: string): KurdishDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const gy = Number(year); const gm = Number(month); const gd = Number(day);
  const check = new Date(Date.UTC(gy, gm - 1, gd));
  if (check.getUTCFullYear() !== gy || check.getUTCMonth() + 1 !== gm || check.getUTCDate() !== gd) return null;
  const jalaali = toJalaali(gy, gm, gd);
  return { year: jalaali.jy + KURDISH_YEAR_OFFSET, month: jalaali.jm, day: jalaali.jd };
}
