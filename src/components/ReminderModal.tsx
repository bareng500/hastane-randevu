import { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { COLORS } from '@/constants';
import { ReminderOption, REMINDER_OPTIONS } from '@/types';

interface Props {
  visible: boolean;
  initialSelected: ReminderOption[];
  onClose: () => void;
  onSave: (selected: ReminderOption[]) => void;
}

export function ReminderModal({
  visible,
  initialSelected,
  onClose,
  onSave,
}: Props) {
  const [selected, setSelected] = useState<ReminderOption[]>(initialSelected);

  // Modal her açıldığında initial değerle senkronize et
  useEffect(() => {
    if (visible) setSelected(initialSelected);
  }, [visible, initialSelected]);

  const toggle = (value: ReminderOption) => {
    setSelected((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Hatırlatmalar</Text>
          <Text style={styles.subtitle}>
            Birden fazla seçebilirsin. Randevudan önce telefonuna bildirim gelecek.
          </Text>

          <ScrollView style={{ maxHeight: 400 }}>
            {REMINDER_OPTIONS.map((opt) => {
              const isSelected = selected.includes(opt.value);
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.row, isSelected && styles.rowSelected]}
                  onPress={() => toggle(opt.value)}
                  activeOpacity={0.6}
                >
                  <Text style={[styles.rowText, isSelected && styles.rowTextSelected]}>
                    {opt.label}
                  </Text>
                  <View style={[styles.checkbox, isSelected && styles.checkboxOn]}>
                    {isSelected && <Text style={styles.check}>✓</Text>}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Vazgeç</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={() => onSave(selected)}
            >
              <Text style={styles.saveText}>
                Kaydet {selected.length > 0 && `(${selected.length})`}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#ddd',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 16,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: '#f8f8f8',
  },
  rowSelected: { backgroundColor: COLORS.primaryLight },
  rowText: { fontSize: 16, color: COLORS.text },
  rowTextSelected: { color: COLORS.primary, fontWeight: '600' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxOn: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  check: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 12 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  cancelText: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});