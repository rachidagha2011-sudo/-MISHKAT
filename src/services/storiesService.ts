import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { applyFullBioEnrichment } from '../data/storiesFullBios';
import { PROPHET_STORIES } from '../data/storiesProphetsData';
import { RIGHTEOUS_STORIES } from '../data/storiesRighteousData';
import {
  StoryProgressRecord,
  StoryRecord,
  StoryStatus,
} from '../data/storiesTypes';

const PROGRESS_STORAGE_KEY = 'silat_story_progress_v1';
const ADMIN_EMAILS = new Set(['rachidagha2011@gmail.com', 'elbritaj557@gmail.com']);

export const BUILT_IN_STORIES: StoryRecord[] = [...PROPHET_STORIES, ...RIGHTEOUS_STORIES]
  .map(applyFullBioEnrichment)
  .sort((a, b) => a.order - b.order);

export function isValidStoryId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

export async function isAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email && ADMIN_EMAILS.has(user.email.toLowerCase())) {
    return true;
  }
  try {
    const token = await user.getIdTokenResult();
    if (token.claims?.admin === true) return true;
  } catch {
    // ignore claim lookup error
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function isQuickAdminEmail(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return ADMIN_EMAILS.has(user.email.toLowerCase());
}

function normalizeRemoteStory(raw: Record<string, unknown>, fallbackId: string): StoryRecord | null {
  const id = typeof raw.id === 'string' && isValidStoryId(raw.id) ? raw.id : fallbackId;
  if (!isValidStoryId(id)) return null;
  if (!raw.title || typeof raw.title !== 'object') return null;
  return {
    ...(raw as unknown as StoryRecord),
    id,
  };
}

export async function loadStories(includeUnpublished: boolean): Promise<{
  stories: StoryRecord[];
  source: 'cloud' | 'local';
}> {
  const merged = new Map<string, StoryRecord>();
  for (const item of BUILT_IN_STORIES) {
    merged.set(item.id, item);
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      stories: Array.from(merged.values()).sort((a, b) => a.order - b.order),
      source: 'local',
    };
  }

  try {
    const ref = collection(db, 'stories');
    const q = includeUnpublished
      ? query(ref, limit(100))
      : query(ref, where('status', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const normalized = normalizeRemoteStory(d.data() as Record<string, unknown>, d.id);
      if (normalized) {
        merged.set(normalized.id, normalized);
      }
    });
    return {
      stories: Array.from(merged.values())
        .filter((s) => includeUnpublished || s.status === 'published')
        .sort((a, b) => a.order - b.order),
      source: 'cloud',
    };
  } catch {
    return {
      stories: Array.from(merged.values())
        .filter((s) => includeUnpublished || s.status === 'published')
        .sort((a, b) => a.order - b.order),
      source: 'local',
    };
  }
}

export async function saveStoryToCloud(
  story: StoryRecord,
  uid: string,
  nonDepictionConfirmed: boolean
): Promise<StoryRecord> {
  const safeId = story.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 128);
  if (!isValidStoryId(safeId)) {
    throw new Error('Invalid story ID');
  }
  const payload: StoryRecord & { nonDepictionConfirmed: boolean; updatedAt: number; createdBy: string } = {
    ...story,
    id: safeId,
    imageUrl: (story.imageUrl || '').trim(),
    audioUrl: (story.audioUrl || '').trim(),
    videoUrl: (story.videoUrl || '').trim(),
    nonDepictionConfirmed,
    updatedAt: Date.now(),
    createdBy: uid,
  };
  await setDoc(doc(db, 'stories', safeId), payload);
  return payload;
}

export async function updateStoryStatusInCloud(
  storyId: string,
  status: StoryStatus,
  existingStory?: StoryRecord,
  uid?: string
): Promise<void> {
  const ref = doc(db, 'stories', storyId);
  const snap = await getDoc(ref).catch(() => null);
  if (snap && snap.exists()) {
    await updateDoc(ref, {
      status,
      updatedAt: Date.now(),
      ...(status === 'published' ? { nonDepictionConfirmed: true } : {}),
    });
    return;
  }
  if (existingStory && uid) {
    await saveStoryToCloud(
      { ...existingStory, status },
      uid,
      true
    );
    return;
  }
  throw new Error('Story document not found in Firestore');
}

export async function deleteStoryFromCloud(storyId: string): Promise<void> {
  await deleteDoc(doc(db, 'stories', storyId));
}

function readLocalProgress(): Record<string, StoryProgressRecord> {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StoryProgressRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalProgress(map: Record<string, StoryProgressRecord>): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export async function loadStoryProgress(
  uid: string | null
): Promise<Record<string, StoryProgressRecord>> {
  const local = readLocalProgress();
  if (!uid || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return local;
  }
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'storyProgress'), limit(150)));
    const merged: Record<string, StoryProgressRecord> = { ...local };
    snap.forEach((d) => {
      const data = d.data() as Partial<StoryProgressRecord>;
      const storyId = typeof data.storyId === 'string' ? data.storyId : d.id;
      const remote: StoryProgressRecord = {
        storyId,
        favorite: Boolean(data.favorite),
        completed: Boolean(data.completed),
        quizScore: Number(data.quizScore || 0),
        quizTotal: Number(data.quizTotal || 0),
        updatedAt: Number(data.updatedAt || 0),
      };
      if (!merged[storyId] || remote.updatedAt >= merged[storyId].updatedAt) {
        merged[storyId] = remote;
      }
    });
    writeLocalProgress(merged);
    return merged;
  } catch {
    return local;
  }
}

export async function saveStoryProgress(
  uid: string | null,
  record: StoryProgressRecord,
  isVerified: boolean
): Promise<void> {
  const local = readLocalProgress();
  local[record.storyId] = record;
  writeLocalProgress(local);

  if (!uid || !isVerified || !isValidStoryId(record.storyId)) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  try {
    await setDoc(doc(db, 'users', uid, 'storyProgress', record.storyId), {
      storyId: record.storyId,
      favorite: Boolean(record.favorite),
      completed: Boolean(record.completed),
      quizScore: Math.max(0, Math.min(50, Math.round(record.quizScore))),
      quizTotal: Math.max(0, Math.min(50, Math.round(record.quizTotal))),
      updatedAt: Number(record.updatedAt || Date.now()),
    });
  } catch {
    // offline fallback already persisted locally
  }
}
