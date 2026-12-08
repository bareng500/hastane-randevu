import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../../firebase/config';
import { joinOrCreateFamily, updatePushToken } from '@/services/family';
import { registerForPushNotifications } from '@/services/notifications';
import { STORAGE_KEYS } from '@/constants';

interface AuthState {
  user: User | null;
  familyCode: string | null;
  userName: string | null;
  loading: boolean;
  joinFamily: (familyCode: string, userName: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [familyCode, setFamilyCode] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Login durumu varsa, push token al ve Firestore'a yaz
  useEffect(() => {
    if (!user || !familyCode) return;

    let cancelled = false;
    (async () => {
      try {
        const token = await registerForPushNotifications();
        if (cancelled || !token) return;
        await updatePushToken(familyCode, user.uid, token);
      } catch (e) {
        console.error('Push token registration error:', e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, familyCode]);

  useEffect(() => {
    const init = async () => {
      try {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
          if (currentUser) {
            setUser(currentUser);
          } else {
            const cred = await signInAnonymously(auth);
            setUser(cred.user);
          }
        });

        const [savedCode, savedName] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.FAMILY_CODE),
          AsyncStorage.getItem(STORAGE_KEYS.USER_NAME),
        ]);
        if (savedCode) setFamilyCode(savedCode);
        if (savedName) setUserName(savedName);

        setLoading(false);
        return unsubscribe;
      } catch (e) {
        console.error('Auth init error:', e);
        setLoading(false);
      }
    };

    init();
  }, []);

  const joinFamily = async (code: string, name: string) => {
    if (!user) throw new Error('Önce auth tamamlanmalı');
    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();

    await joinOrCreateFamily(trimmedCode, user.uid, trimmedName);

    await AsyncStorage.setItem(STORAGE_KEYS.FAMILY_CODE, trimmedCode);
    await AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, trimmedName);

    setFamilyCode(trimmedCode);
    setUserName(trimmedName);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.FAMILY_CODE,
      STORAGE_KEYS.USER_NAME,
    ]);
    setFamilyCode(null);
    setUserName(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, familyCode, userName, loading, joinFamily, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}