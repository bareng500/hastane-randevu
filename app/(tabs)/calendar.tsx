import { useMemo, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';
import { useAppointments } from '@/hooks/useAppointments';
import { Appointment } from '@/types';
import { COLORS } from '@/constants';
import { formatYMD, toDate } from '@/utils/date';
import { setupCalendarLocale } from '../../src/utils/calendarLocale';
setupCalendarLocale();

const DOUBLE_TAP_THRESHOLD = 350;
const MAX_NAMES_IN_CELL = 3; // Hücrede en fazla 3 isim göster, fazlası "+N"

export default function CalendarScreen() {
  const { familyCode } = useAuth();
  const { appointments, loading } = useAppointments(familyCode);
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState<string>(
    formatYMD(new Date())
  );

  const lastTapRef = useRef<{ date: string; time: number } | null>(null);

  /** Randevuları YYYY-MM-DD'ye göre grupla */
  const appointmentsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const apt of appointments) {
      const key = formatYMD(apt.dateTime);
      if (!map[key]) map[key] = [];
      map[key].push(apt);
    }
    Object.values(map).forEach((list) =>
      list.sort(
        (a, b) =>
          toDate(a.dateTime).getTime() - toDate(b.dateTime).getTime()
      )
    );
    return map;
  }, [appointments]);

  const handleDayPress = useCallback(
    (dateString: string) => {
      const now = Date.now();
      const last = lastTapRef.current;

      // Çift dokunma
      if (
        last &&
        last.date === dateString &&
        now - last.time < DOUBLE_TAP_THRESHOLD
      ) {
        lastTapRef.current = null;
        router.push({
          pathname: '/appointment/new',
          params: { date: dateString },
        });
        return;
      }

      // Tek dokunma
      lastTapRef.current = { date: dateString, time: now };
      setSelectedDate(dateString);
    },
    [router]
  );

  const dayAppointments = appointmentsByDate[selectedDate] || [];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        firstDay={1}
        onDayPress={(day: DateData) => handleDayPress(day.dateString)}
        theme={{
          backgroundColor: COLORS.surface,
          calendarBackground: COLORS.surface,
          textSectionTitleColor: COLORS.textSecondary,
          arrowColor: COLORS.primary,
          monthTextColor: COLORS.text,
          textMonthFontWeight: 'bold',
          textMonthFontSize: 16,
          textDayHeaderFontSize: 12,
        }}
        dayComponent={({ date, state }) => {
          if (!date) return <View style={styles.dayCell} />;
          const dateString = date.dateString;
          const isSelected = dateString === selectedDate;
          const isToday = dateString === formatYMD(new Date());
          const isDisabled = state === 'disabled'; // ay dışı günler
          const dayAppts = appointmentsByDate[dateString] || [];

          return (
            <TouchableOpacity
              style={[
                styles.dayCell,
                isSelected && styles.dayCellSelected,
              ]}
              onPress={() => handleDayPress(dateString)}
              activeOpacity={0.6}
            >
              <Text
                style={[
                  styles.dayNumber,
                  isDisabled && styles.dayDisabled,
                  isToday && !isSelected && styles.dayToday,
                  isSelected && styles.daySelectedText,
                ]}
              >
                {date.day}
              </Text>

              <View style={styles.namesWrapper}>
                {dayAppts.slice(0, MAX_NAMES_IN_CELL).map((apt) => (
                  <View
                    key={apt.id}
                    style={[
                      styles.nameBadge,
                      isSelected && styles.nameBadgeSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.nameText,
                        isSelected && styles.nameTextSelected,
                      ]}
                      numberOfLines={1}
                    >
                      {apt.memberName}
                    </Text>
                  </View>
                ))}
                {dayAppts.length > MAX_NAMES_IN_CELL && (
                  <Text
                    style={[
                      styles.moreText,
                      isSelected && styles.moreTextSelected,
                    ]}
                  >
                    +{dayAppts.length - MAX_NAMES_IN_CELL}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.divider} />

      <ScrollView
        style={styles.bottomPanel}
        contentContainerStyle={styles.bottomPanelContent}
      >
        <Text style={styles.dayHeader}>
          {format(new Date(selectedDate), 'd MMMM yyyy EEEE', { locale: tr })}
        </Text>

        {dayAppointments.length === 0 ? (
          <View style={styles.emptyDay}>
            <Text style={styles.emptyText}>Bu gün için randevu yok</Text>
            <Text style={styles.hintText}>
              💡 Boş bir güne çift dokunarak hızlıca yeni randevu ekleyebilirsin
            </Text>
          </View>
        ) : (
          dayAppointments.map((apt) => (
            <TouchableOpacity
              key={apt.id}
              style={styles.aptItem}
              onPress={() => router.push(`/appointment/${apt.id}`)}
              activeOpacity={0.7}
            >
              <View style={styles.aptTimeBox}>
                <Text style={styles.aptTime}>
                  {format(toDate(apt.dateTime), 'HH:mm')}
                </Text>
              </View>
              <View style={styles.aptInfo}>
                <Text style={styles.aptMember}>{apt.memberName}</Text>
                <Text style={styles.aptDetails} numberOfLines={1}>
                  {apt.hospital} · {apt.doctorName}
                </Text>
              </View>
              <Text style={styles.aptArrow}>›</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Gün hücresi
  dayCell: {
    width: 44,
    minHeight: 64,
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
    borderRadius: 8,
  },
  dayCellSelected: { backgroundColor: COLORS.primary },
  dayNumber: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  dayDisabled: { color: '#ccc' },
  dayToday: { color: COLORS.primary, fontWeight: '700' },
  daySelectedText: { color: '#fff', fontWeight: '700' },

  namesWrapper: {
    width: '100%',
    alignItems: 'stretch',
    marginTop: 2,
    gap: 1,
  },
  nameBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 2,
    paddingVertical: 1,
    borderRadius: 3,
  },
  nameBadgeSelected: { backgroundColor: 'rgba(255,255,255,0.25)' },
  nameText: {
    fontSize: 9,
    color: COLORS.primary,
    textAlign: 'center',
    fontWeight: '600',
  },
  nameTextSelected: { color: '#fff' },
  moreText: {
    fontSize: 9,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  moreTextSelected: { color: '#fff' },

  divider: { height: 1, backgroundColor: COLORS.border },
  bottomPanel: { flex: 1 },
  bottomPanelContent: { padding: 16, paddingBottom: 40 },
  dayHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  emptyDay: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { fontSize: 15, color: COLORS.textSecondary },
  hintText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  aptItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 1,
  },
  aptTimeBox: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 12,
  },
  aptTime: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  aptInfo: { flex: 1 },
  aptMember: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  aptDetails: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  aptArrow: { fontSize: 24, color: COLORS.textSecondary, paddingHorizontal: 4 },
});