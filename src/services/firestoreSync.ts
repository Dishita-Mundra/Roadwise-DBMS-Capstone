import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { User } from '../types';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function toSafeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned && SAFE_ID_REGEX.test(cleaned) ? cleaned : `id_${Date.now()}`;
}

export async function syncFirebaseUserProfile(user: User): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return;

  const userId = toSafeId(fbUser.uid);
  const path = `users/${userId}`;

  try {
    const ref = doc(db, 'users', userId);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      await setDoc(ref, {
        id: userId,
        email: (user.email || fbUser.email || '').slice(0, 150),
        name: (user.name || fbUser.displayName || 'Authorized User').slice(0, 100),
        role: user.role === 'admin' && fbUser.email === 'komaljamui26@gmail.com'
          ? 'admin'
          : user.role === 'officer' && fbUser.email === 'komaljamui26@gmail.com'
          ? 'officer'
          : 'owner',
        ...(user.phone ? { phone: user.phone.slice(0, 20) } : {}),
        ...(user.assignedZone ? { assignedZone: user.assignedZone.slice(0, 100) } : {}),
        createdAt: (user.createdAt || new Date().toISOString()).slice(0, 50),
      });
    } else {
      const existing = snap.data();
      await setDoc(
        ref,
        {
          id: existing.id || userId,
          email: existing.email || (user.email || '').slice(0, 150),
          name: (user.name || existing.name || 'Authorized User').slice(0, 100),
          role: existing.role || 'owner',
          ...(user.phone ? { phone: user.phone.slice(0, 20) } : existing.phone ? { phone: existing.phone } : {}),
          ...(user.assignedZone
            ? { assignedZone: user.assignedZone.slice(0, 100) }
            : existing.assignedZone
            ? { assignedZone: existing.assignedZone }
            : {}),
          ...(existing.badgeNumber ? { badgeNumber: existing.badgeNumber } : {}),
          ...(existing.createdAt ? { createdAt: existing.createdAt } : {}),
        },
        { merge: true }
      );
    }
  } catch (error) {
    // Surface structured Firestore permission diagnostics without crashing backend auth flow
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (structuredErr) {
      console.warn('Firestore profile sync skipped or denied:', structuredErr);
    }
  }
}
