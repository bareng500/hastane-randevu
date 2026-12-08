import { useEffect, useState } from 'react';
import { Appointment } from '@/types';
import { subscribeToAppointments } from '@/services/appointments';

/**
 * Aileye ait tüm randevuları real-time dinler.
 * Tarih sırasına göre artarak gelir (en yakın randevu önce).
 */
export function useAppointments(familyCode: string | null) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!familyCode) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToAppointments(familyCode, (data) => {
      setAppointments(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [familyCode]);

  return { appointments, loading };
}