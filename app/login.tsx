import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { COLORS } from '@/constants';

export default function LoginScreen() {
  const { joinFamily } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();

    if (!trimmedName) {
      Alert.alert('Eksik Bilgi', 'Lütfen adınızı girin.');
      return;
    }
    if (trimmedCode.length < 4) {
      Alert.alert(
        'Geçersiz Aile Kodu',
        'Aile kodu en az 4 karakter olmalı (örn. AILE2026).'
      );
      return;
    }

    setSubmitting(true);
    try {
      await joinFamily(trimmedCode, trimmedName);
      router.replace('/(tabs)/list');
    } catch (err: any) {
      console.error(err);
      Alert.alert(
        'Bağlantı Hatası',
        err?.message || 'Bir şeyler ters gitti. İnternetinizi kontrol edin.'
      );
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
      <View style={styles.header}>
        <Text style={styles.title}>Hastane Randevu</Text>
        <Text style={styles.subtitle}>Aile içi randevu takibi</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Adınız</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="örn. Ahmet"
          placeholderTextColor="#aaa"
          autoCapitalize="words"
          returnKeyType="next"
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Aile Kodu</Text>
        <TextInput
          style={styles.input}
          value={code}
          onChangeText={setCode}
          placeholder="örn. AILE2026"
          placeholderTextColor="#aaa"
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />

        <Text style={styles.hint}>
          Aile içinde herkes aynı kodu kullanmalı. Kod yoksa otomatik oluşturulur.
          Aileye yeni katılan biri varsa, mevcut kodu girmesi yeterli.
        </Text>

        <TouchableOpacity
          style={[styles.button, submitting && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Devam Et</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.primary },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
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
  hint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 12,
    lineHeight: 18,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});