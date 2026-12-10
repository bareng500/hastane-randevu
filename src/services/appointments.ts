import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Appointment, AppointmentInput } from '@/types';

export async function createAppointment(
  familyCode: string,
  input: AppointmentInput,
  createdBy: string,
  createdByName: string
): Promise<string> {
  const appointmentsRef = collection(
    db,
    'families',
    familyCode,
    'appointments'
  );

  const docRef = await addDoc(appointmentsRef, {
    memberName: input.memberName.trim(),
    dateTime: Timestamp.fromDate(input.dateTime),
    hospital: input.hospital.trim(),
    department: input.department.trim(),
    doctorName: input.doctorName.trim(),
    description: input.description?.trim() || '',
    createdBy,
    createdByName,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function deleteAppointment(
  familyCode: string,
  appointmentId: string
): Promise<void> {
  const docRef = doc(db, 'families', familyCode, 'appointments', appointmentId);
  await deleteDoc(docRef);
}

export async function getAppointment(
  familyCode: string,
  appointmentId: string
): Promise<Appointment | null> {
  const docRef = doc(db, 'families', familyCode, 'appointments', appointmentId);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Appointment;
}

export function subscribeToAppointments(
  familyCode: string,
  callback: (appointments: Appointment[]) => void,
  onError?: (error: Error) => void
): () => void {
  const appointmentsRef = collection(
    db,
    'families',
    familyCode,
    'appointments'
  );
  const q = query(appointmentsRef, orderBy('dateTime', 'asc'));

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const appointments: Appointment[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Appointment[];
      callback(appointments);
    },
    (error) => {
      // İzin veya ağ hatasında Firestore dinleyiciyi kapatır; çağırana haber ver
      console.warn('Randevular dinlenemedi:', error);
      onError?.(error);
    }
  );

  return unsubscribe;
}