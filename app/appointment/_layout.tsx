import { Stack } from 'expo-router';
import { COLORS } from '@/constants';

export default function AppointmentLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="new" options={{ title: 'Yeni Randevu' }} />
      <Stack.Screen name="[id]" options={{ title: 'Randevu Detayı' }} />
    </Stack>
  );
}