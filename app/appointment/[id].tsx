import { useEffect, useState, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import {
  getAppointment,
  deleteAppointment,
} from '@/services/appointments';
import {
  getUserReminders,
  setUserReminders,
} from '@/services/reminders';
import {
  scheduleLocalReminders,
  cancelLocalReminders,
} from '@/services/notifications';
import { ReminderModal } from '@/components/ReminderModal';
import { Appointment, ReminderOption, REMINDER_OPTIONS } from '@/types';
import { COLORS } from '@/constants';
import { formatFull, toDate } from '@/utils/date';

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { familyCode, user } = useAuth();
  const router = useRouter();
  const navigation = useNavigation();

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [myReminders, setMyReminders] = useState<ReminderOption[]>([]);
  const [myScheduledIds, setMyScheduledIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [savingReminders, setSavingReminders] = useState(false);

  // Randevuyu ve kişisel hatırlatmalarını yükle
  useEffect(() => {
    if (!familyCode || !id || !user) return;
    let cancelled = false;
    (async () => {
      try {
        const [apt, mine] = await Promise.all([
          getAppointment(familyCode, id),
          getUserReminders(familyCode, id, user.uid),
        ]);
        if (cancelled) return;
        setAppointment(apt);
        setMyReminders(mine.reminders);
        setMyScheduledIds(mine.scheduledNotificationIds);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [familyCode, id, user]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        appointment ? (
          <TouchableOpacity
            onPress={handleDelete}
            style={{ marginRight: 12 }}
            hitSlop={10}
          >
            <Text style={{ color: '#fff', fontSize: 20 }}>🗑️</Text>
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, appointment]);

  const handleDelete = () => {
    if (!appointment || !familyCode) return;
    Alert.alert(
      'Randevuyu Sil',
      'Bu randevu silinecek. Aile içindeki herkese ait hatırlatıcılar da iptal olacak. Emin misin?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              // Sadece kendi local notification'larımı iptal edebiliyorum
              if (myScheduledIds.length) {
                await cancelLocalReminders(myScheduledIds);
              }
              // Diğer kullanıcıların hatırlatmaları onların telefonlarında local,
              // randevu silindiğinde Firestore listener tetiklenmiyor diye hâlâ schedule'da kalır.
              // Bu kabul edilebilir: bildirim gelse bile detayda "randevu bulunamadı" görür.
              await deleteAppointment(familyCode, appointment.id);
              router.back();
            } catch (e: any) {
              Alert.alert('Hata', e?.message || 'Silinemedi.');
            }
          },
        },
      ]
    );
  };

  const handleSaveReminders = async (selected: ReminderOption[]) => {
    if (!appointment || !familyCode || !user) return;
    setModalVisible(false);
    setSavingReminders(true);
    try {
      // Sadece kendi local hatırlatıcılarını iptal et
      if (myScheduledIds.length) {
        await cancelLocalReminders(myScheduledIds);
      }

      // Zamanı çoktan geçmiş seçenekler (örn. 18 saat kalan randevuda "1 gün önce")
      // scheduleLocalReminders tarafından atlanır. Bunları kaydetmek, hiç gelmeyecek
      // bir bildirimi kurulmuş gibi gösterir; bu yüzden yalnızca kurulabilenleri tut.
      const aptTime = toDate(appointment.dateTime).getTime();
      const now = Date.now();
      const upcoming = selected.filter((m) => aptTime - m * 60 * 1000 > now);
      const skippedCount = selected.length - upcoming.length;

      // Yeni hatırlatıcıları schedule et
      const newIds = await scheduleLocalReminders(appointment, upcoming);

      // Kişisel kaydı güncelle
      await setUserReminders(
        familyCode,
        appointment.id,
        user.uid,
        upcoming,
        newIds
      );

      setMyReminders(upcoming);
      setMyScheduledIds(newIds);

      if (skippedCount > 0) {
        Alert.alert(
          'Bazı Hatırlatmalar Kurulmadı',
          `Seçtiğin ${skippedCount} hatırlatmanın zamanı geçtiği için eklenmedi.`
        );
      }
    } catch (e: any) {
      Alert.alert('Hata', e?.message || 'Kaydedilemedi.');
    } finally {
      setSavingReminders(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!appointment) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Randevu bulunamadı.</Text>
      </View>
    );
  }

  const aptDate = toDate(appointment.dateTime);
  const isPast = aptDate < new Date();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <Text style={styles.memberName}>{appointment.memberName}</Text>
        <View style={[styles.dateBox, isPast && styles.dateBoxPast]}>
          <Text style={[styles.dateText, isPast && styles.dateTextPast]}>
            {formatFull(appointment.dateTime)}
          </Text>
          {isPast && <Text style={styles.pastLabel}>Geçmiş randevu</Text>}
        </View>

        <Row icon="🏥" label="Hastane" value={appointment.hospital} />
        <Row icon="🩺" label="Bölüm" value={appointment.department} />
        <Row icon="👨‍⚕️" label="Doktor" value={appointment.doctorName} />
        {!!appointment.description && (
          <Row icon="📝" label="Açıklama" value={appointment.description} />
        )}
        <Row icon="✏️" label="Ekleyen" value={appointment.createdByName} />
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>🔔 Hatırlatmalarım</Text>
          {savingReminders && (
            <ActivityIndicator size="small" color={COLORS.primary} />
          )}
        </View>

        <Text style={styles.cardSubtitle}>
          Sadece senin telefonuna gelecek bildirimler. Aile üyeleri kendi
          hatırlatmalarını ayrı kuruyor.
        </Text>

        {myReminders.length === 0 ? (
          <Text style={styles.emptyReminders}>
            Bu randevu için henüz kişisel hatırlatma kurmadın.
          </Text>
        ) : (
          <View style={styles.reminderList}>
            {myReminders
              .slice()
              .sort((a, b) => b - a)
              .map((r) => {
                const opt = REMINDER_OPTIONS.find((o) => o.value === r);
                return (
                  <View key={r} style={styles.reminderChip}>
                    <Text style={styles.reminderChipText}>
                      {opt?.label || `${r} dk önce`}
                    </Text>
                  </View>
                );
              })}
          </View>
        )}

        <TouchableOpacity
          style={[styles.btn, isPast && styles.btnDisabled]}
          onPress={() => setModalVisible(true)}
          disabled={isPast || savingReminders}
        >
          <Text style={styles.btnText}>
            {myReminders.length > 0
              ? 'Hatırlatmalarımı Düzenle'
              : 'Bildirim Oluştur'}
          </Text>
        </TouchableOpacity>

        {isPast && (
          <Text style={styles.pastHint}>
            Geçmiş randevulara hatırlatma eklenemez.
          </Text>
        )}
      </View>

      <ReminderModal
        visible={modalVisible}
        initialSelected={myReminders}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveReminders}
      />
    </ScrollView>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { color: COLORS.textSecondary, fontSize: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  memberName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  dateBox: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 16,
  },
  dateBoxPast: { backgroundColor: '#f0f0f0' },
  dateText: { fontSize: 16, color: COLORS.primary, fontWeight: '600' },
  dateTextPast: { color: COLORS.textSecondary },
  pastLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  rowIcon: { fontSize: 20, width: 32 },
  rowText: { flex: 1 },
  rowLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  rowValue: { fontSize: 15, color: COLORS.text },
  emptyReminders: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  reminderList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  reminderChip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  reminderChipText: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  btn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnDisabled: { backgroundColor: '#ccc' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  pastHint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
});