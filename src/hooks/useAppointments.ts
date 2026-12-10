import { useEffect, useState } from 'react';
import { Appointment } from '@/types';
import { subscribeToAppointments } from '@/services/appointments';

/**
 * Aileye ait tüm randevuları real-time dinler.
 * Tarih sırasına göre artarak gelir (en yakın randevu önce).
 * Dinleme başarısız olursa `error` dolu gelir ve yükleniyor durumu kapanır.
 */
export function useAppointments(familyCode: string | null) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (!familyCode) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToAppointments(
      familyCode,
      (data) => {
        setAppointments(data);
        setLoading(false);
      },
      () => {
        setError(
          'Randevular yüklenemedi. İnternet bağlantınızı kontrol edip uygulamayı yeniden açın.'
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [familyCode]);

  return { appointments, loading, error };
}
