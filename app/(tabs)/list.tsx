import { useMemo, useLayoutEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useAppointments } from '@/hooks/useAppointments';
import { AppointmentCard } from '@/components/AppointmentCard';
import { Appointment } from '@/types';
import { COLORS } from '@/constants';

type Section =
  | { type: 'header'; key: string; title: string }
  | { type: 'item'; key: string; appointment: Appointment };

export default function ListScreen() {
  const { familyCode } = useAuth();
  const { appointments, loading, error } = useAppointments(familyCode);
  const router = useRouter();
  const navigation = useNavigation();

  // Sağ üste "+" butonu
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => router.push('/appointment/new')}
          style={styles.headerBtn}
          hitSlop={10}
        >
          <Text style={styles.headerBtnText}>+ Yeni</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, router]);

  // Geçmiş/gelecek/bugün gruplaması
  const sections: Section[] = useMemo(() => {
    if (!appointments.length) return [];

    const now = new Date();
    const upcoming: Appointment[] = [];
    const past: Appointment[] = [];

    for (const apt of appointments) {
      const date = apt.dateTime.toDate();
      if (date >= now) upcoming.push(apt);
      else past.push(apt);
    }

    // Geçmişler ters sırada (en yenisi önce)
    past.reverse();

    const result: Section[] = [];
    if (upcoming.length > 0) {
      result.push({ type: 'header', key: 'h-up', title: 'Yaklaşan Randevular' });
      upcoming.forEach((a) =>
        result.push({ type: 'item', key: `u-${a.id}`, appointment: a })
      );
    }
    if (past.length > 0) {
      result.push({ type: 'header', key: 'h-past', title: 'Geçmiş Randevular' });
      past.forEach((a) =>
        result.push({ type: 'item', key: `p-${a.id}`, appointment: a })
      );
    }
    return result;
  }, [appointments]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error && !appointments.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>⚠️</Text>
        <Text style={styles.emptyTitle}>Bağlantı sorunu</Text>
        <Text style={styles.emptyText}>{error}</Text>
      </View>
    );
  }

  if (!appointments.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>📅</Text>
        <Text style={styles.emptyTitle}>Henüz randevu yok</Text>
        <Text style={styles.emptyText}>
          Sağ üstteki "+ Yeni" butonuna basarak ilk randevunu ekleyebilirsin.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={sections}
      keyExtractor={(item) => item.key}
      contentContainerStyle={{ paddingVertical: 8 }}
      renderItem={({ item }) => {
        if (item.type === 'header') {
          return <Text style={styles.sectionHeader}>{item.title}</Text>;
        }
        return (
          <AppointmentCard
            appointment={item.appointment}
            onPress={() =>
              router.push(`/appointment/${item.appointment.id}`)
            }
          />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  headerBtn: { marginRight: 14 },
  headerBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});