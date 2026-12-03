/**
 * Phase 0 Adversarial Security Rule Verification Spec for Haq Track.
 * Lists the 12 adversarial payloads expected to receive PERMISSION_DENIED under firestore.rules.
 */
export interface AdversarialPayloadCase {
  name: string;
  authUid: string | null;
  emailVerified: boolean;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialPayloadCase[] = [
  {
    name: '1. Unauthenticated read',
    authUid: null,
    emailVerified: false,
    path: '/users/user1/cases/case1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified email create',
    authUid: 'user1',
    emailVerified: false,
    path: '/users/user1/cases/case1',
    operation: 'create',
    payload: { userId: 'user1', serviceId: 'income_certificate' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Cross-user list attempt',
    authUid: 'user2',
    emailVerified: true,
    path: '/users/user1/cases',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Identity spoofing in body',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'create',
    payload: { userId: 'user2', serviceId: 'income_certificate' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Shadow field injection (isAdmin)',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'create',
    payload: { userId: 'user1', serviceId: 'income_certificate', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Invalid serviceId enum',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'create',
    payload: { userId: 'user1', serviceId: 'unknown_service' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Oversized notes string (>500 chars)',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'create',
    payload: { userId: 'user1', notes: 'a'.repeat(501) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Malicious caseId path variable',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/bad$id',
    operation: 'create',
    payload: { userId: 'user1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Client-spoofed createdAt timestamp',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'create',
    payload: { userId: 'user1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Tampering immutable userId on update',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'update',
    payload: { userId: 'user2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Adding shadow image field on update',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'update',
    payload: { imageBase64: 'data:image/png;base64,abc' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Invalid applicationDate format',
    authUid: 'user1',
    emailVerified: true,
    path: '/users/user1/cases/case1',
    operation: 'create',
    payload: { userId: 'user1', applicationDate: '18 Nov 2026' },
    expected: 'PERMISSION_DENIED',
  },
];
