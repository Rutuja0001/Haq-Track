import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { HaqCase, LanguageCode } from '../types';
import { sanitizeStringField } from '../utils/redact';
import { db, handleFirestoreError, OperationType } from './client';

const ALLOWED_SERVICES = new Set(['income_certificate', 'caste_certificate', 'domicile_certificate']);
const ALLOWED_KINDS = new Set(['application', 'certificate']);
const ALLOWED_STATUSES = new Set(['active', 'issued', 'rejected', 'appealed']);

function sanitizeDocId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `case-${Date.now()}`;
}

function normalizeIsoDate(raw: string | null | undefined, fallback: string): string {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return raw.trim();
  }
  return fallback;
}

function sanitizeApplicationNumber(raw: string): string {
  const redacted = sanitizeStringField(raw, 80);
  const cleaned = redacted.replace(/[^a-zA-Z0-9\-\/\s_]/g, '-').trim();
  return cleaned || `APP-${Date.now()}`;
}

export function prepareFirestoreCasePayload(
  input: Omit<HaqCase, 'id' | 'userId'>,
  uid: string
) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const serviceId = ALLOWED_SERVICES.has(input.serviceId) ? input.serviceId : 'income_certificate';
  const caseKind = ALLOWED_KINDS.has(input.caseKind) ? input.caseKind : 'application';
  const status = ALLOWED_STATUSES.has(input.status) ? input.status : 'active';

  return {
    userId: uid,
    serviceId,
    applicationNumber: sanitizeApplicationNumber(input.applicationNumber),
    applicantName: sanitizeStringField(input.applicantName, 120) || 'Citizen',
    officeName: sanitizeStringField(input.officeName, 160) || 'Tehsil Office',
    applicationDate: normalizeIsoDate(input.applicationDate, todayIso),
    caseKind,
    status,
    certificateIssueDate:
      input.certificateIssueDate && /^\d{4}-\d{2}-\d{2}$/.test(input.certificateIssueDate)
        ? input.certificateIssueDate
        : '',
    certificateExpiryDate:
      input.certificateExpiryDate && /^\d{4}-\d{2}-\d{2}$/.test(input.certificateExpiryDate)
        ? input.certificateExpiryDate
        : '',
    notes: sanitizeStringField(input.notes || '', 500),
  };
}

export async function ensureUserProfile(uid: string, preferredLang: LanguageCode): Promise<void> {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        preferredLang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        preferredLang,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }
}

export function subscribeUserCases(
  uid: string,
  onCases: (cases: HaqCase[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `users/${uid}/cases`;
  const casesRef = collection(db, 'users', uid, 'cases');
  const q = query(casesRef, where('userId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: HaqCase[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          userId: String(data.userId || uid),
          serviceId: String(data.serviceId || 'income_certificate'),
          applicationNumber: String(data.applicationNumber || ''),
          applicantName: String(data.applicantName || ''),
          officeName: String(data.officeName || ''),
          applicationDate: String(data.applicationDate || ''),
          caseKind: data.caseKind === 'certificate' ? 'certificate' : 'application',
          status:
            data.status === 'issued' || data.status === 'rejected' || data.status === 'appealed'
              ? data.status
              : 'active',
          certificateIssueDate: data.certificateIssueDate || '',
          certificateExpiryDate: data.certificateExpiryDate || '',
          notes: data.notes || '',
          isDemo: false,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      });
      items.sort((a, b) => (a.applicationDate < b.applicationDate ? 1 : -1));
      onCases(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createFirestoreCase(
  uid: string,
  preferredLang: LanguageCode,
  input: Omit<HaqCase, 'id' | 'userId'>,
  explicitId?: string
): Promise<string> {
  await ensureUserProfile(uid, preferredLang);
  const caseId = sanitizeDocId(explicitId || `case_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `users/${uid}/cases/${caseId}`;
  const payload = prepareFirestoreCasePayload(input, uid);

  try {
    await setDoc(doc(db, 'users', uid, 'cases', caseId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return caseId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateFirestoreCaseStatusIssued(
  uid: string,
  caseId: string,
  issueDateIso: string,
  expiryDateIso: string
): Promise<void> {
  const safeId = sanitizeDocId(caseId);
  const path = `users/${uid}/cases/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'cases', safeId), {
      status: 'issued',
      caseKind: 'certificate',
      certificateIssueDate: normalizeIsoDate(issueDateIso, new Date().toISOString().slice(0, 10)),
      certificateExpiryDate: expiryDateIso && /^\d{4}-\d{2}-\d{2}$/.test(expiryDateIso) ? expiryDateIso : '',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreCase(uid: string, caseId: string): Promise<void> {
  const safeId = sanitizeDocId(caseId);
  const path = `users/${uid}/cases/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cases', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncLocalCasesToFirestore(
  uid: string,
  preferredLang: LanguageCode,
  localCases: HaqCase[]
): Promise<void> {
  if (localCases.length === 0) return;
  await ensureUserProfile(uid, preferredLang);
  const batch = writeBatch(db);
  for (const item of localCases) {
    const safeId = sanitizeDocId(item.id);
    const ref = doc(db, 'users', uid, 'cases', safeId);
    const payload = prepareFirestoreCasePayload(item, uid);
    batch.set(ref, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/cases`);
  }
}
