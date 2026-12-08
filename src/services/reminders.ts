import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { ReminderOption, UserReminders } from '@/types';

/**
 * Kullanıcının bir randevu için kayıtlı hatırlatmalarını getirir.
 * Yoksa boş döner.
 */
export async function getUserReminders(
  familyCode: string,
  appointmentId: string,
  userId: string
): Promise<UserReminders> {
  const ref = doc(
    db,
    'families', familyCode,
    'appointments', appointmentId,
    'reminders', userId
  );
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    return { reminders: [], scheduledNotificationIds: [] };
  }
  const data = snap.data();
  return {
    reminders: data.reminders || [],
    scheduledNotificationIds: data.scheduledNotificationIds || [],
  };
}

/**
 * Kullanıcının bu randevu için hatırlatmalarını kaydeder/günceller.
 */
export async function setUserReminders(
  familyCode: string,
  appointmentId: string,
  userId: string,
  reminders: ReminderOption[],
  scheduledNotificationIds: string[]
): Promise<void> {
  const ref = doc(
    db,
    'families', familyCode,
    'appointments', appointmentId,
    'reminders', userId
  );

  if (reminders.length === 0) {
    // Boşsa dökümanı tamamen sil
    await deleteDoc(ref).catch(() => {});
    return;
  }

  await setDoc(ref, {
    reminders,
    scheduledNotificationIds,
    updatedAt: new Date(),
  });
}