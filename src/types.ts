export type ContactType = 'call' | 'visit' | 'message' | 'gift';
export type LastContactType = ContactType | 'none';

export type NavigationTab = 'prayers' | 'adhan' | 'calendar' | 'radio' | 'tarteel' | 'stories' | 'videos' | 'quran' | 'hub' | 'time' | 'account';

export type RelativeFilter = 'all' | 'due' | 'upcoming' | 'connected';

export type ReminderStatus = 'overdue' | 'due_today' | 'upcoming' | 'connected';

export interface RelativeRecord {
  id: string;
  ownerId: string;
  groupId: string;
  name: string;
  relation: string;
  phone: string;
  frequencyDays: number;
  notes: string;
  lastContactAt: number;
  lastContactType: LastContactType;
  lastContactBy: string;
}

export interface ContactLogRecord {
  id: string;
  relativeId: string;
  relativeName: string;
  ownerId: string;
  groupId: string;
  performedByName: string;
  contactType: ContactType;
  note: string;
  contactedAt: number;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  groupId: string;
}

export interface FamilyGroupRecord {
  groupId: string;
  name: string;
  ownerId: string;
  inviteCode: string;
}

export interface GroupMemberRecord {
  uid: string;
  groupId: string;
  displayName: string;
  role: 'owner' | 'member';
  joinedWithCode: string;
}

export interface RelativeStatusInfo {
  status: ReminderStatus;
  label: string;
  daysSinceLast: number;
  daysUntilDue: number;
  nextDueAt: number;
}
