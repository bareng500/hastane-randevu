import { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS } from '@/constants';
import { trLower } from '@/utils/text';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  suggestions: string[];
  placeholder?: string;
  required?: boolean;
}

export function AutocompleteInput({
  label,
  value,
  onChangeText,
  suggestions,
  placeholder,
  required,
}: Props) {
  const [focused, setFocused] = useState(false);

  const filtered = useMemo(() => {
    const trimmed = trLower(value.trim());
    if (!trimmed) {
      // Boşken tüm önerileri göster (en fazla 5)
      return suggestions.slice(0, 5);
    }
    // Yazılanı içerenleri filtrele, ama tam eşleşeni dışla
    return suggestions
      .filter((s) => {
        const lower = trLower(s);
        return lower.includes(trimmed) && lower !== trimmed;
      })
      .slice(0, 5);
  }, [value, suggestions]);

  const showList = focused && filtered.length > 0;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#aaa"
        onFocus={() => setFocused(true)}
        onBlur={() => {
          // Küçük bir gecikmeyle kapat ki alttan tıklama yakalanabilsin
          setTimeout(() => setFocused(false), 150);
        }}
        autoCapitalize="words"
        autoCorrect={false}
      />
      {showList && (
        <View style={styles.dropdown}>
          {filtered.map((item) => (
            <TouchableOpacity
              key={item}
              style={styles.dropdownItem}
              onPress={() => {
                onChangeText(item);
                setFocused(false);
              }}
            >
              <Text style={styles.dropdownText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  required: { color: COLORS.danger },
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
  dropdown: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    marginTop: -1,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dropdownText: { fontSize: 15, color: COLORS.text },
});