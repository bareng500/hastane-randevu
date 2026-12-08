import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import { logger } from 'firebase-functions/v2';

initializeApp();

const expo = new Expo();

const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];
const DAYS = [
  'Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi',
];

/**
 * Tarihi Türkiye saatine (Europe/Istanbul) göre formatlar.
 * Cloud Function UTC saatinde çalıştığı için manuel çeviri yapıyoruz.
 */
function formatTr(date: Date): string {
  // Intl.DateTimeFormat ile timezone-aware parts al
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = formatter.formatToParts(date);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const day = parseInt(get('day'), 10);
  const month = parseInt(get('month'), 10) - 1;
  const hour = get('hour');
  const minute = get('minute');

  // Gün adını manuel hesapla (en-US 'short' verir, tr istiyoruz)
  // Date object'inden timezone-shifted date elde edip gün indeksini al
  const istDate = new Date(date.toLocaleString('en-US', { timeZone: 'Europe/Istanbul' }));
  const dayIndex = istDate.getDay();

  return `${day} ${MONTHS[month]} ${DAYS[dayIndex]}, ${hour}:${minute}`;
}

export const onNewAppointment = onDocumentCreated(
  {
    document: 'families/{familyCode}/appointments/{appointmentId}',
    region: 'europe-west1',
  },
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
      logger.warn('No data in event');
      return;
    }

    const apt = snapshot.data();
    const familyCode = event.params.familyCode;

    if (!apt) {
      logger.warn('Empty appointment data');
      return;
    }

    const createdBy: string | undefined = apt.createdBy;
    const createdByName: string = apt.createdByName || 'Bir aile üyesi';
    const memberName: string = apt.memberName || '';
    const hospital: string = apt.hospital || '';
    const doctorName: string = apt.doctorName || '';
    const dateTimeRaw = apt.dateTime;

    let dateText = '';
    if (dateTimeRaw && typeof dateTimeRaw.toDate === 'function') {
      dateText = formatTr(dateTimeRaw.toDate());
    }

    const db = getFirestore();
    const membersSnap = await db
      .collection('families')
      .doc(familyCode)
      .collection('members')
      .get();

    const messages: ExpoPushMessage[] = [];

    membersSnap.forEach((memberDoc) => {
      const member = memberDoc.data();
      const token = member.pushToken;

      if (memberDoc.id === createdBy) return;
      if (!token || !Expo.isExpoPushToken(token)) return;

      messages.push({
        to: token,
        sound: 'default',
        title: `📅 Yeni Randevu: ${memberName}`,
        body: `${createdByName} ekledi · ${dateText}\n${hospital} · ${doctorName}`,
        data: {
          type: 'new_appointment',
          familyCode,
          appointmentId: event.params.appointmentId,
        },
      });
    });

    if (messages.length === 0) {
      logger.info('No recipients to notify');
      return;
    }

    const chunks = expo.chunkPushNotifications(messages);

    for (const chunk of chunks) {
      try {
        const tickets = await expo.sendPushNotificationsAsync(chunk);
        logger.info('Push tickets:', tickets);
      } catch (error) {
        logger.error('Error sending push:', error);
      }
    }

    logger.info(`Sent ${messages.length} notifications for new appointment`);
  }
);