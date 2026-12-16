import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Appointment } from '@/types';
import { COLORS } from '@/constants';
import { formatSmart } from '@/utils/date';
import { trUpper } from '@/utils/text';

interface Props {
  appointment: Appointment;
  onPress: () => void;
}

export function AppointmentCard({ appointment, onPress }: Props) {

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        <View style={styles.memberBadge}>
          <Text style={styles.memberBadgeText}>
            {trUpper(appointment.memberName.charAt(0))}
          </Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.memberName}>{appointment.memberName}</Text>
          <Text style={styles.dateTime}>{formatSmart(appointment.dateTime)}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <Text style={styles.label}>🏥</Text>
        <Text style={styles.value}>
          {appointment.hospital}
          {appointment.department ? ` · ${appointment.department}` : ''}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>👨‍⚕️</Text>
        <Text style={styles.value}>{appointment.doctorName}</Text>
      </View>

      {!!appointment.description && (
        <View style={styles.infoRow}>
          <Text style={styles.label}>📝</Text>
          <Text style={[styles.value, styles.description]}>
            {appointment.description}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  memberBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  memberBadgeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  dateTime: {
    fontSize: 13,
    color: COLORS.primary,
    marginTop: 2,
    fontWeight: '500',
  },
  bellBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bellText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 2,
  },
  label: { width: 24, fontSize: 14 },
  value: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  description: {
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
});