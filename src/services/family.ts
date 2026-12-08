import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  collection,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { FamilyMember } from '@/types';

/**
 * Aile var mı kontrol eder. Yoksa oluşturur.
 * Sonra kullanıcıyı o aileye üye olarak ekler.
 */
export async function joinOrCreateFamily(
  familyCode: string,
  userId: string,
  userName: string
): Promise<void> {
  const code = familyCode.trim().toUpperCase();
  const familyRef = doc(db, 'families', code);

  // Aile var mı?
  const familySnap = await getDoc(familyRef);
  if (!familySnap.exists()) {
    // Yoksa oluştur
    await setDoc(familyRef, {
      code,
      createdAt: serverTimestamp(),
    });

    // Boş suggestions dökümanı oluştur
    const suggestionsRef = doc(db, 'families', code, 'suggestions', 'all');
    await setDoc(suggestionsRef, {
      memberNames: [],
      hospitals: [],
      departments: [],
      doctors: [],
    });
  }

  // Kullanıcıyı üye olarak ekle (varsa overwrite)
  const memberRef = doc(db, 'families', code, 'members', userId);
  await setDoc(memberRef, {
    id: userId,
    name: userName.trim(),
    pushToken: null,
    createdAt: serverTimestamp(),
  });
}

/**
 * Aile üyesinin push token'ını günceller.
 */
export async function updatePushToken(
  familyCode: string,
  userId: string,
  pushToken: string
): Promise<void> {
  const memberRef = doc(db, 'families', familyCode, 'members', userId);
  await setDoc(memberRef, { pushToken }, { merge: true });
}