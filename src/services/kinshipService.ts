import { User, deleteUser, reauthenticateWithPopup } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isTransientFirestoreError,
} from '../firebase';
import {
  INVITE_CODE_PATTERN,
  SCHEMA_LIMITS,
  clampText,
  generateInviteCode,
  generateSafeId,
  sanitizeRelativeInput,
} from '../lib/validation';
import {
  ContactLogRecord,
  ContactType,
  FamilyGroupRecord,
  GroupMemberRecord,
  RelativeRecord,
  UserProfileRecord,
} from '../types';

const LOCAL_RELATIVES_KEY = 'silat_relatives_v1';
const LOCAL_LOGS_KEY = 'silat_logs_v1';
const LOCAL_INIT_KEY = 'silat_initialized_v1';

const STARTER_RELATIVES = (): RelativeRecord[] => {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    {
      id: 'rel_starter_mother',
      ownerId: 'local',
      groupId: '',
      name: 'الوالدة حفظها الله',
      relation: 'الأم',
      phone: '',
      frequencyDays: 1,
      notes: 'الاطمئنان اليومي والدعاء لها.',
      lastContactAt: now - 1 * day,
      lastContactType: 'call',
      lastContactBy: 'أنت',
    },
    {
      id: 'rel_starter_father',
      ownerId: 'local',
      groupId: '',
      name: 'الوالد حفظه الله',
      relation: 'الأب',
      phone: '',
      frequencyDays: 2,
      notes: 'مكالمة مسائية أو زيارة نهاية الأسبوع.',
      lastContactAt: now - 12 * 60 * 60 * 1000,
      lastContactType: 'visit',
      lastContactBy: 'أنت',
    },
    {
      id: 'rel_starter_uncle',
      ownerId: 'local',
      groupId: '',
      name: 'الخال عبد الرحمن',
      relation: 'الخال',
      phone: '',
      frequencyDays: 14,
      notes: 'السؤال عن صحته وأخبار العائلة.',
      lastContactAt: now - 16 * day,
      lastContactType: 'message',
      lastContactBy: 'أنت',
    },
  ];
};

export function loadLocalData(): { relatives: RelativeRecord[]; logs: ContactLogRecord[] } {
  try {
    const initialized = localStorage.getItem(LOCAL_INIT_KEY);
    if (!initialized) {
      const starters = STARTER_RELATIVES();
      localStorage.setItem(LOCAL_RELATIVES_KEY, JSON.stringify(starters));
      localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify([]));
      localStorage.setItem(LOCAL_INIT_KEY, '1');
      return { relatives: starters, logs: [] };
    }

    const rawRel = localStorage.getItem(LOCAL_RELATIVES_KEY);
    const rawLogs = localStorage.getItem(LOCAL_LOGS_KEY);
    const relatives = rawRel ? (JSON.parse(rawRel) as RelativeRecord[]) : [];
    const logs = rawLogs ? (JSON.parse(rawLogs) as ContactLogRecord[]) : [];
    return {
      relatives: Array.isArray(relatives) ? relatives : [],
      logs: Array.isArray(logs) ? logs : [],
    };
  } catch {
    return { relatives: [], logs: [] };
  }
}

export function saveLocalData(relatives: RelativeRecord[], logs: ContactLogRecord[]): void {
  try {
    localStorage.setItem(LOCAL_RELATIVES_KEY, JSON.stringify(relatives));
    localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(logs.slice(0, 100)));
  } catch {
    // ignore storage quota failure
  }
}

export async function ensureUserProfile(user: User): Promise<UserProfileRecord> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid || user.uid),
        displayName: String(data.displayName || user.displayName || 'مستخدم'),
        email: String(data.email || user.email || ''),
        groupId: String(data.groupId || ''),
      };
    }

    const displayName = clampText(
      user.displayName || user.email?.split('@')[0] || 'مستخدم',
      SCHEMA_LIMITS.DISPLAY_NAME_MAX
    );
    const email = clampText(user.email || 'user@example.com', 160);

    await setDoc(ref, {
      uid: user.uid,
      displayName,
      email,
      groupId: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: user.uid,
      displayName,
      email,
      groupId: '',
    };
  } catch (error) {
    if (isTransientFirestoreError(error)) {
      return {
        uid: user.uid,
        displayName: clampText(
          user.displayName || user.email?.split('@')[0] || 'مستخدم',
          SCHEMA_LIMITS.DISPLAY_NAME_MAX
        ),
        email: clampText(user.email || '', 160),
        groupId: '',
      };
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserDisplayName(
  uid: string,
  displayName: string,
  groupId: string
): Promise<string> {
  const cleanName = clampText(displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
  if (!cleanName) {
    throw new Error('الاسم لا يمكن أن يكون فارغاً.');
  }

  const userPath = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      displayName: cleanName,
      updatedAt: serverTimestamp(),
    });
    if (groupId) {
      batch.update(doc(db, 'familyGroups', groupId, 'members', uid), {
        displayName: cleanName,
      });
    }
    await batch.commit();
    return cleanName;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function saveCloudRelative(
  uid: string,
  groupId: string,
  input: {
    id?: string;
    name: string;
    relation: string;
    phone: string;
    frequencyDays: number;
    notes: string;
  },
  existingRelative?: RelativeRecord
): Promise<void> {
  const clean = sanitizeRelativeInput(input);
  if (!clean.name || !clean.relation) {
    throw new Error('يرجى إدخال الاسم وصلة القرابة.');
  }

  const relativeId = existingRelative?.id || input.id || generateSafeId('rel');
  const baseCollection = groupId
    ? `familyGroups/${groupId}/relatives`
    : `users/${uid}/relatives`;
  const docPath = `${baseCollection}/${relativeId}`;
  const docRef = groupId
    ? doc(db, 'familyGroups', groupId, 'relatives', relativeId)
    : doc(db, 'users', uid, 'relatives', relativeId);

  try {
    if (existingRelative) {
      await updateDoc(docRef, {
        name: clean.name,
        relation: clean.relation,
        phone: clean.phone,
        frequencyDays: clean.frequencyDays,
        notes: clean.notes,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        id: relativeId,
        ownerId: uid,
        groupId: groupId || '',
        name: clean.name,
        relation: clean.relation,
        phone: clean.phone,
        frequencyDays: clean.frequencyDays,
        notes: clean.notes,
        lastContactAt: 0,
        lastContactType: 'none',
        lastContactBy: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingRelative ? OperationType.UPDATE : OperationType.CREATE, docPath);
  }
}

export async function deleteCloudRelative(
  uid: string,
  groupId: string,
  relativeId: string
): Promise<void> {
  const docPath = groupId
    ? `familyGroups/${groupId}/relatives/${relativeId}`
    : `users/${uid}/relatives/${relativeId}`;
  const docRef = groupId
    ? doc(db, 'familyGroups', groupId, 'relatives', relativeId)
    : doc(db, 'users', uid, 'relatives', relativeId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function logCloudContact(
  uid: string,
  groupId: string,
  performedByName: string,
  relative: RelativeRecord,
  contactType: ContactType,
  note: string
): Promise<void> {
  const cleanPerformer = clampText(performedByName || 'أنت', SCHEMA_LIMITS.DISPLAY_NAME_MAX);
  const cleanNote = clampText(note, SCHEMA_LIMITS.LOG_NOTE_MAX);
  const logId = generateSafeId('log');
  const now = Date.now();

  const relRef = groupId
    ? doc(db, 'familyGroups', groupId, 'relatives', relative.id)
    : doc(db, 'users', uid, 'relatives', relative.id);
  const logRef = groupId
    ? doc(db, 'familyGroups', groupId, 'contactLogs', logId)
    : doc(db, 'users', uid, 'contactLogs', logId);

  const path = groupId
    ? `familyGroups/${groupId}/contactLogs/${logId}`
    : `users/${uid}/contactLogs/${logId}`;

  try {
    const batch = writeBatch(db);
    batch.update(relRef, {
      lastContactAt: now,
      lastContactType: contactType,
      lastContactBy: cleanPerformer,
      updatedAt: serverTimestamp(),
    });
    batch.set(logRef, {
      id: logId,
      relativeId: relative.id,
      relativeName: clampText(relative.name, SCHEMA_LIMITS.RELATIVE_NAME_MAX),
      ownerId: uid,
      groupId: groupId || '',
      performedByName: cleanPerformer,
      contactType,
      note: cleanNote,
      contactedAt: now,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createFamilyGroup(
  uid: string,
  displayName: string,
  groupName: string
): Promise<FamilyGroupRecord> {
  const cleanGroupName = clampText(groupName, SCHEMA_LIMITS.GROUP_NAME_MAX);
  const cleanDisplayName = clampText(displayName || 'مستخدم', SCHEMA_LIMITS.DISPLAY_NAME_MAX);

  if (cleanGroupName.length < SCHEMA_LIMITS.GROUP_NAME_MIN) {
    throw new Error('يرجى إدخال اسم مجموعة لا يقل عن حرفين.');
  }

  const groupId = generateSafeId('grp');
  const inviteCode = generateInviteCode();

  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'familyGroups', groupId), {
      groupId,
      name: cleanGroupName,
      ownerId: uid,
      inviteCode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'familyGroups', groupId, 'members', uid), {
      uid,
      groupId,
      displayName: cleanDisplayName,
      role: 'owner',
      joinedWithCode: inviteCode,
      joinedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'inviteCodes', inviteCode), {
      code: inviteCode,
      groupId,
      groupName: cleanGroupName,
      ownerId: uid,
      createdAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      groupId,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      groupId,
      name: cleanGroupName,
      ownerId: uid,
      inviteCode,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `familyGroups/${groupId}`);
  }
}

export async function joinFamilyGroupByCode(
  uid: string,
  displayName: string,
  rawCode: string
): Promise<{ groupId: string; groupName: string }> {
  const code = rawCode.trim().toUpperCase();
  if (
    code.length < SCHEMA_LIMITS.INVITE_CODE_MIN ||
    code.length > SCHEMA_LIMITS.INVITE_CODE_MAX ||
    !INVITE_CODE_PATTERN.test(code)
  ) {
    throw new Error('رمز الدعوة غير صالح. تأكد من كتابته بالأحرف والأرقام الإنجليزية.');
  }

  const invitePath = `inviteCodes/${code}`;
  let inviteSnap;
  try {
    inviteSnap = await getDoc(doc(db, 'inviteCodes', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, invitePath);
  }

  if (!inviteSnap.exists()) {
    throw new Error('لم يتم العثور على مجموعة بهذا الرمز. تحقق من الرمز وحاول مجدداً.');
  }

  const inviteData = inviteSnap.data();
  const groupId = String(inviteData.groupId);
  const groupName = String(inviteData.groupName || 'مجموعة العائلة');
  const cleanDisplayName = clampText(displayName || 'عضو', SCHEMA_LIMITS.DISPLAY_NAME_MAX);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'familyGroups', groupId, 'members', uid), {
      uid,
      groupId,
      displayName: cleanDisplayName,
      role: 'member',
      joinedWithCode: code,
      joinedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid), {
      groupId,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { groupId, groupName };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `familyGroups/${groupId}/members/${uid}`);
  }
}

export async function leaveOrDissolveFamilyGroup(
  uid: string,
  group: FamilyGroupRecord,
  members: GroupMemberRecord[]
): Promise<void> {
  const otherMembers = members.filter((m) => m.uid !== uid);
  const isOwner = group.ownerId === uid;

  try {
    if (otherMembers.length > 0) {
      const batch = writeBatch(db);
      if (isOwner) {
        const nextOwner = otherMembers[0];
        batch.update(doc(db, 'familyGroups', group.groupId), {
          ownerId: nextOwner.uid,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'familyGroups', group.groupId, 'members', nextOwner.uid), {
          role: 'owner',
        });
      }
      batch.delete(doc(db, 'familyGroups', group.groupId, 'members', uid));
      batch.update(doc(db, 'users', uid), {
        groupId: '',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } else {
      // Last member leaving: delete all shared relatives, logs, member doc, invite code, and group
      const relSnap = await getDocs(
        query(
          collection(db, 'familyGroups', group.groupId, 'relatives'),
          where('groupId', '==', group.groupId),
          limit(100)
        )
      );
      const logSnap = await getDocs(
        query(
          collection(db, 'familyGroups', group.groupId, 'contactLogs'),
          where('groupId', '==', group.groupId),
          limit(100)
        )
      );

      const batch = writeBatch(db);
      relSnap.docs.forEach((d) => batch.delete(d.ref));
      logSnap.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(doc(db, 'familyGroups', group.groupId, 'members', uid));
      if (group.inviteCode) {
        batch.delete(doc(db, 'inviteCodes', group.inviteCode));
      }
      batch.delete(doc(db, 'familyGroups', group.groupId));
      batch.update(doc(db, 'users', uid), {
        groupId: '',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `familyGroups/${group.groupId}`);
  }
}

export async function migrateRelativesToTarget(
  uid: string,
  targetGroupId: string,
  relativesToCopy: RelativeRecord[]
): Promise<number> {
  if (relativesToCopy.length === 0) return 0;

  const limited = relativesToCopy.slice(0, 40);
  const path = targetGroupId
    ? `familyGroups/${targetGroupId}/relatives`
    : `users/${uid}/relatives`;

  try {
    const batch = writeBatch(db);
    limited.forEach((rel) => {
      const clean = sanitizeRelativeInput(rel);
      if (!clean.name || !clean.relation) return;
      const newId = generateSafeId('rel');
      const ref = targetGroupId
        ? doc(db, 'familyGroups', targetGroupId, 'relatives', newId)
        : doc(db, 'users', uid, 'relatives', newId);
      batch.set(ref, {
        id: newId,
        ownerId: uid,
        groupId: targetGroupId || '',
        name: clean.name,
        relation: clean.relation,
        phone: clean.phone,
        frequencyDays: clean.frequencyDays,
        notes: clean.notes,
        lastContactAt: rel.lastContactAt || 0,
        lastContactType: rel.lastContactType || 'none',
        lastContactBy: clampText(rel.lastContactBy || '', SCHEMA_LIMITS.DISPLAY_NAME_MAX),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return limited.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAccountAndAllUserData(
  user: User,
  group: FamilyGroupRecord | null,
  members: GroupMemberRecord[]
): Promise<void> {
  const uid = user.uid;

  // Step 1: Leave or dissolve family group (keeps shared relatives if other members remain)
  if (group) {
    await leaveOrDissolveFamilyGroup(uid, group, members);
  }

  // Step 2: Delete personal relatives and logs
  try {
    const personalRelSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'relatives'),
        where('ownerId', '==', uid),
        limit(100)
      )
    );
    const personalLogSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'contactLogs'),
        where('ownerId', '==', uid),
        limit(100)
      )
    );

    const batch = writeBatch(db);
    personalRelSnap.docs.forEach((d) => batch.delete(d.ref));
    personalLogSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }

  // Step 3: Delete Firebase Auth user (re-authenticate if required)
  try {
    await deleteUser(user);
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === 'auth/requires-recent-login' && auth.currentUser) {
      await reauthenticateWithPopup(auth.currentUser, googleProvider);
      await deleteUser(auth.currentUser);
    } else {
      throw error;
    }
  }
}
