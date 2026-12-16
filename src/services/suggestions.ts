import {
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Suggestions, SuggestionField } from '@/types';
import { trLower } from '@/utils/text';

const EMPTY: Suggestions = {
  memberNames: [],
  hospitals: [],
  departments: [],
  doctors: [],
};

/**
 * Bir alana yeni öneri ekler (eğer daha önce yoksa).
 * Boşlukları temizler, case-insensitive kontrol yapar.
 */
export async function addSuggestion(
  familyCode: string,
  field: SuggestionField,
  value: string
): Promise<void> {
  const trimmed = value.trim();
  if (!trimmed) return;

  const ref = doc(db, 'families', familyCode, 'suggestions', 'all');
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    // İlk kez ekleniyor, dökümanı oluştur
    await updateDoc(ref, { [field]: [trimmed] }).catch(async () => {
      const { setDoc } = await import('firebase/firestore');
      await setDoc(ref, { ...EMPTY, [field]: [trimmed] });
    });
    return;
  }

  const data = snap.data() as Suggestions;
  const existing = data[field] || [];

  // Büyük/küçük harf duyarsız (Türkçe kurallarıyla) duplicate kontrol
  const normalized = trLower(trimmed);
  const alreadyExists = existing.some((item) => trLower(item) === normalized);
  if (alreadyExists) return;

  await updateDoc(ref, {
    [field]: arrayUnion(trimmed),
  });
}

/**
 * Suggestions'ı real-time dinler.
 */
export function subscribeToSuggestions(
  familyCode: string,
  callback: (suggestions: Suggestions) => void
): () => void {
  const ref = doc(db, 'families', familyCode, 'suggestions', 'all');
  const unsubscribe = onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      callback(snap.data() as Suggestions);
    } else {
      callback(EMPTY);
    }
  });
  return unsubscribe;
}