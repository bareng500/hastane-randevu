import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { COLORS } from '@/constants';

interface Props {
  value: Date;
  onChange: (date: Date) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export function DateTimeFields({ value, onChange }: Props) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showHourModal, setShowHourModal] = useState(false);
  const [showMinuteModal, setShowMinuteModal] = useState(false);

  const currentHour = value.getHours();
  // En yakın 5'in katına yuvarla
  const currentMinute = Math.round(value.getMinutes() / 5) * 5;

  const updateDate = (newDate: Date) => {
    // Saat ve dakikayı koru
    newDate.setHours(currentHour);
    newDate.setMinutes(currentMinute);
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);
    onChange(newDate);
  };

  const updateHour = (hour: number) => {
    const next = new Date(value);
    next.setHours(hour);
    next.setSeconds(0);
    next.setMilliseconds(0);
    onChange(next);
  };

  const updateMinute = (minute: number) => {
    const next = new Date(value);
    next.setMinutes(minute);
    next.setSeconds(0);
    next.setMilliseconds(0);
    onChange(next);
  };

  return (
    <View>
      {/* TARİH */}
      <Text style={styles.label}>
        Tarih <Text style={styles.required}>*</Text>
      </Text>
      <TouchableOpacity
        style={styles.field}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={styles.fieldText}>
          {format(value, 'd MMMM yyyy EEEE', { locale: tr })}
        </Text>
        <Text style={styles.fieldIcon}>📅</Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={value}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={new Date(2020, 0, 1)}
          onChange={(event, selected) => {
            // Android'de seçim sonrası kendiliğinden kapanır, iOS'ta inline kalır
            if (Platform.OS === 'android') {
              setShowDatePicker(false);
            }
            if (event.type === 'set' && selected) {
              updateDate(selected);
            } else if (event.type === 'dismissed') {
              setShowDatePicker(false);
            }
          }}
        />
      )}

      {Platform.OS === 'ios' && showDatePicker && (
        <TouchableOpacity
          style={styles.iosCloseBtn}
          onPress={() => setShowDatePicker(false)}
        >
          <Text style={styles.iosCloseBtnText}>Tamam</Text>
        </TouchableOpacity>
      )}

      {/* SAAT VE DAKİKA */}
      <Text style={[styles.label, { marginTop: 16 }]}>
        Saat <Text style={styles.required}>*</Text>
      </Text>
      <View style={styles.timeRow}>
        <TouchableOpacity
          style={[styles.field, styles.timeField]}
          onPress={() => setShowHourModal(true)}
        >
          <Text style={styles.timeText}>
            {String(currentHour).padStart(2, '0')}
          </Text>
          <Text style={styles.timeLabel}>saat</Text>
        </TouchableOpacity>

        <Text style={styles.colon}>:</Text>

        <TouchableOpacity
          style={[styles.field, styles.timeField]}
          onPress={() => setShowMinuteModal(true)}
        >
          <Text style={styles.timeText}>
            {String(currentMinute).padStart(2, '0')}
          </Text>
          <Text style={styles.timeLabel}>dakika</Text>
        </TouchableOpacity>
      </View>

      {/* SAAT MODAL */}
      <PickerModal
        visible={showHourModal}
        title="Saat"
        items={HOURS.map((h) => ({
          value: h,
          label: String(h).padStart(2, '0'),
        }))}
        selectedValue={currentHour}
        onSelect={(v) => {
          updateHour(v);
          setShowHourModal(false);
        }}
        onClose={() => setShowHourModal(false)}
      />

      {/* DAKİKA MODAL */}
      <PickerModal
        visible={showMinuteModal}
        title="Dakika"
        items={MINUTES.map((m) => ({
          value: m,
          label: String(m).padStart(2, '0'),
        }))}
        selectedValue={currentMinute}
        onSelect={(v) => {
          updateMinute(v);
          setShowMinuteModal(false);
        }}
        onClose={() => setShowMinuteModal(false)}
      />
    </View>
  );
}

interface PickerModalProps {
  visible: boolean;
  title: string;
  items: { value: number; label: string }[];
  selectedValue: number;
  onSelect: (value: number) => void;
  onClose: () => void;
}

function PickerModal({
  visible,
  title,
  items,
  selectedValue,
  onSelect,
  onClose,
}: PickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{title}</Text>
          <ScrollView style={styles.modalScroll}>
            {items.map((item) => (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.modalItem,
                  selectedValue === item.value && styles.modalItemSelected,
                ]}
                onPress={() => onSelect(item.value)}
              >
                <Text
                  style={[
                    styles.modalItemText,
                    selectedValue === item.value &&
                      styles.modalItemTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  required: { color: COLORS.danger },
  field: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldText: { fontSize: 16, color: COLORS.text },
  fieldIcon: { fontSize: 18 },
  timeRow: { flexDirection: 'row', alignItems: 'center' },
  timeField: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 12,
  },
  timeText: { fontSize: 24, fontWeight: '600', color: COLORS.text },
  timeLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  colon: { fontSize: 24, fontWeight: '600', marginHorizontal: 12 },
  iosCloseBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 4,
  },
  iosCloseBtnText: { color: COLORS.primary, fontSize: 16, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '100%',
    maxWidth: 280,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalScroll: { padding: 8 },
  modalItem: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 6 },
  modalItemSelected: { backgroundColor: COLORS.primaryLight },
  modalItemText: { fontSize: 16, textAlign: 'center', color: COLORS.text },
  modalItemTextSelected: { color: COLORS.primary, fontWeight: '600' },
});