// Security Test Specification Runner for MISHKAT (مِشْكَاة) Firestore Rules
// Validates the Dirty Dozen adversarial payloads against firestore.rules using @firebase/rules-unit-testing when run in emulator environment.

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Profile',
    collectionPath: '/users/userB',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'userB', displayName: 'Spoof', email: 'spoof@example.com', groupId: '' },
  },
  {
    id: 2,
    name: 'Shadow Update Ghost Field',
    collectionPath: '/users/userA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { displayName: 'Legit', isAdmin: true },
  },
  {
    id: 3,
    name: 'Unverified Email FamilyGroup Create',
    collectionPath: '/familyGroups/grp1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { groupId: 'grp1', name: 'عائلة', ownerId: 'unverifiedUser', inviteCode: 'FAM-1234' },
  },
  {
    id: 4,
    name: 'Member Role Escalation to Owner',
    collectionPath: '/familyGroups/grp1/members/userB',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { role: 'owner' },
  },
  {
    id: 5,
    name: 'Group Intrusion Without Valid Invite Code',
    collectionPath: '/familyGroups/grp1/members/userC',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'userC', groupId: 'grp1', displayName: 'Intruder', role: 'member', joinedWithCode: 'FAKE-999' },
  },
  {
    id: 6,
    name: 'Unauthorized InviteCode Enumeration',
    collectionPath: '/inviteCodes',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Relative Creation by Non-Member',
    collectionPath: '/familyGroups/grp1/relatives/rel1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'rel1', ownerId: 'userC', groupId: 'grp1', name: 'Uncle' },
  },
  {
    id: 8,
    name: 'Cross-Group Relative Injection',
    collectionPath: '/familyGroups/grp1/relatives/rel1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'rel1', ownerId: 'userA', groupId: 'grp2', name: 'Uncle' },
  },
  {
    id: 9,
    name: 'Oversized String Resource Poisoning',
    collectionPath: '/users/userA/relatives/rel1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'rel1', ownerId: 'userA', groupId: '', name: 'A'.repeat(1500) },
  },
  {
    id: 10,
    name: 'Client Timestamp Spoofing',
    collectionPath: '/users/userA/relatives/rel1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'rel1', ownerId: 'userA', groupId: '', name: 'Father', createdAt: new Date(2020, 1, 1) },
  },
  {
    id: 11,
    name: 'Immutable OwnerId Mutation',
    collectionPath: '/users/userA/relatives/rel1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'userB' },
  },
  {
    id: 12,
    name: 'Cross-User ContactLog Read',
    collectionPath: '/users/userA/contactLogs',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
];
