import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useSuggestions } from '@/hooks/useSuggestions';
import { AutocompleteInput } from '@/components/AutocompleteInput';
import { DateTimeFields } from '@/components/DateTimeFields';
import { createAppointment } from '@/services/appointments';
import { addSuggestion } from '@/services/suggestions';
import { COLORS } from '@/constants';

/** Varsayılan başlangıç tarihi: bugün, sonraki tam saat */
function getDefaultDate(presetDateString?: string): Date {
  if (presetDateString) {
    const [y, m, d] = presetDateString.split('-').map(Number);
    return new Date(y, m - 1, d, 9, 0, 0, 0);
  }
  const d = new Date();
  d.setHours(d.getHours() + 1);
  d.setMinutes(0);
  d.setSeconds(0);
  d.setMilliseconds(0);
  return d;
}

export default function NewAppointmentScreen() {
  const { familyCode, user, userName } = useAuth();
  const suggestions = useSuggestions(familyCode);
  const router = useRouter();
  const { date: presetDate } = useLocalSearchParams<{ date?: string }>();

  const [memberName, setMemberName] = useState('');
  const [dateTime, setDateTime] = useState(() => getDefaultDate(presetDate));
  const [hospital, setHospital] = useState('');
  const [department, setDepartment] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!familyCode || !user || !userName) {
      Alert.alert('Hata', 'Oturum bilgisi eksik. Uygulamayı yeniden başlat.');
      return;
    }

    const _member = memberName.trim();
    const _hospital = hospital.trim();
    const _department = department.trim();
    const _doctor = doctorName.trim();

    if (!_member || !_hospital || !_department || !_doctor) {
      Alert.alert(
        'Eksik Bilgi',
        'Aile üyesi, hastane, bölüm ve doktor adı zorunludur.'
      );
      return;
    }

    if (dateTime <= new Date()) {
      const ok = await new Promise<boolean>((resolve) => {
        Alert.alert(
          'Geçmiş Tarih',
          'Seçilen tarih şu andan önce. Yine de kaydedilsin mi?',
          [
            { text: 'İptal', onPress: () => resolve(false), style: 'cancel' },
            { text: 'Kaydet', onPress: () => resolve(true) },
          ]
        );
      });
      if (!ok) return;
    }

    setSubmitting(true);
    try {
      await createAppointment(
        familyCode,
        {
          memberName: _member,
          dateTime,
          hospital: _hospital,
          department: _department,
          doctorName: _doctor,
          description: description.trim() || undefined,
        },
        user.uid,
        userName
      );

      // Öneriler yalnızca otomatik tamamlama içindir. Randevu kaydedildikten sonra burada
      // oluşan bir hata "Kaydedilemedi" uyarısı gösterip kullanıcıyı aynı randevuyu
      // tekrar kaydetmeye (mükerrer kayda) yöneltmemeli.
      await Promise.all([
        addSuggestion(familyCode, 'memberNames', _member),
        addSuggestion(familyCode, 'hospitals', _hospital),
        addSuggestion(familyCode, 'departments', _department),
        addSuggestion(familyCode, 'doctors', _doctor),
      ]).catch((err) => console.warn('Öneriler güncellenemedi:', err));

      router.back();
    } catch (e: any) {
      console.error(e);
      Alert.alert('Kaydedilemedi', e?.message || 'Bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      style={styles.flex}
      contentContainerStyle={styles.scroll}
      enableOnAndroid
      enableAutomaticScroll
      extraScrollHeight={20}
      keyboardShouldPersistTaps="handled"
      keyboardOpeningTime={0}
    >
      <View style={styles.card}>
        <AutocompleteInput
          label="Aile Üyesi"
          required
          value={memberName}
          onChangeText={setMemberName}
          suggestions={suggestions.memberNames}
          placeholder="örn. Anne"
        />

        <DateTimeFields value={dateTime} onChange={setDateTime} />

        <View style={{ height: 16 }} />

        <AutocompleteInput
          label="Hastane"
          required
          value={hospital}
          onChangeText={setHospital}
          suggestions={suggestions.hospitals}
          placeholder="örn. Acıbadem Bursa"
        />

        <AutocompleteInput
          label="Bölüm"
          required
          value={department}
          onChangeText={setDepartment}
          suggestions={suggestions.departments}
          placeholder="örn. Kardiyoloji"
        />

        <AutocompleteInput
          label="Doktor Adı"
          required
          value={doctorName}
          onChangeText={setDoctorName}
          suggestions={suggestions.doctors}
          placeholder="örn. Dr. Mehmet Yılmaz"
        />

        <Text style={styles.label}>Açıklama (opsiyonel)</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Notlar, özel durumlar..."
          placeholderTextColor="#aaa"
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity
          style={[styles.button, submitting && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Randevuyu Kaydet</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 80 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: '#fff',
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});