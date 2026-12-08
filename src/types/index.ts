import { Timestamp } from 'firebase/firestore';

// Aile üyesi (uygulamayı kullanan kişi)
export interface FamilyMember {
  id: string;              // Firebase Auth UID
  name: string;            // "Ahmet", "Ayşe" vb.
  pushToken: string | null; // Expo push notification token
  createdAt: Timestamp;
}

// Randevu - reminders alanı kaldırıldı
export interface Appointment {
  id: string;
  memberName: string;
  dateTime: Timestamp;
  hospital: string;
  department: string;
  doctorName: string;
  description?: string;
  createdBy: string;
  createdByName: string;
  createdAt: Timestamp;
  // reminders ve scheduledNotificationIds artık burada YOK
}

// Yeni: Kullanıcının bir randevu için kişisel hatırlatmaları
export interface UserReminders {
  reminders: ReminderOption[];
  scheduledNotificationIds: string[];
}

// Randevu oluştururken kullanılan form veri tipi (Timestamp henüz yok)
export interface AppointmentInput {
  memberName: string;
  dateTime: Date;
  hospital: string;
  department: string;
  doctorName: string;
  description?: string;
}

// Hatırlatma seçenekleri (dakika cinsinden randevu öncesi süre)

export type ReminderOption = 10 | 60 | 120 | 180 | 720 | 1440 | 2880 | 4320;

export const REMINDER_OPTIONS: { value: ReminderOption; label: string }[] = [
  { value: 10, label: '10 dakika önce' },
  { value: 60, label: '1 saat önce' },
  { value: 120, label: '2 saat önce' },
  { value: 180, label: '3 saat önce' },
  { value: 720, label: '12 saat önce' },
  { value: 1440, label: '1 gün önce' },
  { value: 2880, label: '2 gün önce' },
  { value: 4320, label: '3 gün önce' },
];

// Autocomplete önerileri (alan bazlı)
export type SuggestionField = 'memberNames' | 'hospitals' | 'departments' | 'doctors';

export interface Suggestions {
  memberNames: string[];
  hospitals: string[];
  departments: string[];
  doctors: string[];
}