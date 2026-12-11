import { format, isThisYear, isToday, isTomorrow, isYesterday } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Timestamp } from 'firebase/firestore';

/** Firestore Timestamp veya Date alır, Date döner */
export function toDate(value: Date | Timestamp): Date {
  if (value instanceof Date) return value;
  return value.toDate();
}

/** "5 Mayıs 2026 Salı, 14:30" gibi tam format */
export function formatFull(value: Date | Timestamp): string {
  const date = toDate(value);
  return format(date, 'd MMMM yyyy EEEE, HH:mm', { locale: tr });
}

/** "5 Mayıs, 14:30" - tam ay, Türkçe */
export function formatShort(value: Date | Timestamp): string {
  const date = toDate(value);
  return format(date, 'd MMMM, HH:mm', { locale: tr });
}

/**
 * "Bugün 14:30", "Yarın 09:00", "5 Mayıs Pazartesi, 14:30" gibi akıllı format.
 * Ay adı her zaman tam yazılır (Mayıs, Haziran...). Randevu içinde bulunulan yılda
 * değilse yıl da eklenir ("5 Mayıs 2025 Pazartesi, 14:30"), böylece yıllar karışmaz.
 */
export function formatSmart(value: Date | Timestamp): string {
  const date = toDate(value);
  const time = format(date, 'HH:mm');

  if (isToday(date)) return `Bugün ${time}`;
  if (isTomorrow(date)) return `Yarın ${time}`;
  if (isYesterday(date)) return `Dün ${time}`;

  const pattern = isThisYear(date) ? 'd MMMM EEEE, HH:mm' : 'd MMMM yyyy EEEE, HH:mm';
  return format(date, pattern, { locale: tr });
}

/** "YYYY-MM-DD" formatı (takvim için) */
export function formatYMD(value: Date | Timestamp): string {
  const date = toDate(value);
  return format(date, 'yyyy-MM-dd');
}