import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { Appointment, ReminderOption } from '@/types';
import { toDate } from '@/utils/date';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

// Uygulama açıkken bildirim gelirse: yine göster
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Bildirim izni iste ve Expo push token döndür.
 * Token alınamazsa null döner (kullanıcı reddettiyse, simulatorde ise vs.)
 */
export async function registerForPushNotifications(): Promise<string | null> {
  // Android için kanal oluştur (zorunlu)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Genel Bildirimler',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0066cc',
      sound: 'default',
    });
  }

  // Gerçek cihaz mı kontrol et (simulator'de push çalışmaz)
  if (!Device.isDevice) {
    console.warn('Push notifications need a physical device');
    return null;
  }

  // Mevcut izin durumu
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // İzin yoksa iste
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Notification permission denied');
    return null;
  }

  // Expo Project ID
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    console.warn('No EAS project ID found');
    return null;
  }

  try {
    const token = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data;
    return token;
  } catch (e) {
    console.error('Error getting push token:', e);
    return null;
  }
}

/**
 * Bir randevu için seçilen hatırlatıcıları local olarak schedule et.
 * Returns: Schedule edilen notification ID'leri (sonradan iptal için)
 */
export async function scheduleLocalReminders(
  appointment: Appointment,
  reminderMinutes: ReminderOption[]
): Promise<string[]> {
  const ids: string[] = [];
  const aptDate = toDate(appointment.dateTime);
  const now = new Date();

  for (const minutes of reminderMinutes) {
    const triggerTime = new Date(aptDate.getTime() - minutes * 60 * 1000);

    // Geçmiş bir hatırlatma zamansa skipla
    if (triggerTime <= now) continue;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `🏥 ${appointment.memberName} - ${formatReminderTitle(minutes)}`,
        body: `${format(aptDate, 'd MMMM EEEE, HH:mm', { locale: tr })} · ${appointment.hospital} · ${appointment.doctorName}`,
        data: { appointmentId: appointment.id },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerTime,
      },
    });
    ids.push(id);
  }

  return ids;
}

/** Local notification'ları iptal et */
export async function cancelLocalReminders(ids: string[]): Promise<void> {
  await Promise.all(
    ids.map((id) =>
      Notifications.cancelScheduledNotificationAsync(id).catch(() => {})
    )
  );
}

/** "10 dakika önce" → "10 dk önce hatırlatma" gibi başlık */
function formatReminderTitle(minutes: number): string {
  if (minutes < 60) return `${minutes} dk önce`;
  if (minutes < 1440) {
    const hours = minutes / 60;
    return `${hours} saat önce`;
  }
  const days = minutes / 1440;
  return `${days} gün önce`;
}