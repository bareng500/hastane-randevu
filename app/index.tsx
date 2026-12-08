import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { COLORS } from '@/constants';

export default function Index() {
  const { user, familyCode, userName, loading } = useAuth();

  // İlk anonymous auth + AsyncStorage okuması bitene kadar bekle
  if (loading || !user) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // Aile kodu ve isim varsa → ana ekrana
  if (familyCode && userName) {
    return <Redirect href="/(tabs)/list" />;
  }

  // Yoksa → login ekranına
  return <Redirect href="/login" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});