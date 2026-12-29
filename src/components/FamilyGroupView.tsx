import React, { useState } from 'react';
import {
  Check,
  Copy,
  LogIn,
  LogOut,
  MessageCircle,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { buildAppShareMessage } from '../lib/shareApp';
import {
  SCHEMA_LIMITS,
  formatRelativeTimeArabic,
  getContactTypeLabel,
} from '../lib/validation';
import {
  ContactLogRecord,
  FamilyGroupRecord,
  GroupMemberRecord,
  RelativeRecord,
  UserProfileRecord,
} from '../types';

interface FamilyGroupViewProps {
  isAuthenticated: boolean;
  authLoading: boolean;
  userProfile: UserProfileRecord | null;
  familyGroup: FamilyGroupRecord | null;
  members: GroupMemberRecord[];
  relatives: RelativeRecord[];
  logs: ContactLogRecord[];
  localRelativesCount: number;
  onSignIn: () => Promise<void>;
  onCreateGroup: (groupName: string) => Promise<void>;
  onJoinGroup: (inviteCode: string) => Promise<void>;
  onLeaveGroup: () => Promise<void>;
  onMigrateLocalToCurrentTarget: () => Promise<number>;
}

export const FamilyGroupView: React.FC<FamilyGroupViewProps> = ({
  isAuthenticated,
  authLoading,
  familyGroup,
  members,
  relatives,
  logs,
  localRelativesCount,
  onSignIn,
  onCreateGroup,
  onJoinGroup,
  onLeaveGroup,
  onMigrateLocalToCurrentTarget,
}) => {
  const [groupName, setGroupName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [leaveConfirm, setLeaveConfirm] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const handleSignInClick = async () => {
    setSigningIn(true);
    setFeedback(null);
    try {
      await onSignIn();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذّر تسجيل الدخول حالياً.',
      });
    } finally {
      setSigningIn(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await onCreateGroup(groupName.trim());
      setGroupName('');
      setFeedback({ type: 'success', text: 'تم إنشاء المجموعة العائلية بنجاح.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذّر إنشاء المجموعة.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await onJoinGroup(joinCode.trim());
      setJoinCode('');
      setFeedback({ type: 'success', text: 'تم الانضمام إلى المجموعة العائلية بنجاح.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذّر الانضمام إلى المجموعة.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!familyGroup?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(familyGroup.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleMigrate = async () => {
    setMigrating(true);
    setFeedback(null);
    try {
      const count = await onMigrateLocalToCurrentTarget();
      setFeedback({
        type: 'success',
        text: `تم نقل ${count} من الأقارب المحليين إلى السحابة بنجاح.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذّر نقل البيانات المحلية.',
      });
    } finally {
      setMigrating(false);
    }
  };

  const handleLeave = async () => {
    setSubmitting(true);
    setFeedback(null);
    try {
      await onLeaveGroup();
      setLeaveConfirm(false);
      setFeedback({ type: 'success', text: 'تمت مغادرة المجموعة العائلية.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذّر مغادرة المجموعة.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-8 text-center text-sm text-stone-500">
        جاري التحقق من حالة الحساب...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-8 space-y-6 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 flex items-center justify-center">
          <Users className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
            المجموعة العائلية والمزامنة
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-lg mx-auto">
            يعمل التطبيق حالياً دون حساب وتُحفظ بياناتك على جهازك فقط. عند تسجيل الدخول{' '}
            <strong className="text-emerald-800 dark:text-emerald-400">مجاناً بالكامل</strong>{' '}
            يمكنك إنشاء مجموعة عائلية مشتركة أو الانضمام إليها لتنسيق صلة الرحم مع إخوتك وأفراد أسرتك دون أي رسوم أو اشتراك.
          </p>
        </div>

        {feedback && (
          <div className="p-3.5 rounded-xl border bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs text-right">
            {feedback.text}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleSignInClick()}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>
              {signingIn ? 'جاري فتح تسجيل الدخول...' : 'تسجيل الدخول مجاناً بحساب Google'}
            </span>
          </button>

          <div className="text-xs text-stone-500 dark:text-stone-400 flex flex-wrap items-center justify-center gap-2">
            <span>مجاني 100%</span>
            <span aria-hidden="true">·</span>
            <span>بدون اشتراك أو بطاقة بنكية</span>
            <span aria-hidden="true">·</span>
            <span>مزامنة فورية</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
            {familyGroup ? familyGroup.name : 'المجموعة العائلية'}
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            {familyGroup
              ? 'قائمة الأقارب وسجل التواصل مشترك حصرياً بين أعضاء هذه المجموعة.'
              : 'أنشئ مجموعة عائلية جديدة أو انضم إلى مجموعة موجودة برمز الدعوة.'}
          </p>
        </div>

        {localRelativesCount > 0 && (
          <button
            type="button"
            disabled={migrating}
            onClick={() => void handleMigrate()}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>
              {migrating
                ? 'جاري النقل...'
                : `استيراد ${localRelativesCount} من الأقارب المحليين`}
            </span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!familyGroup ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreate}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-emerald-800 dark:text-emerald-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold">إنشاء مجموعة عائلية جديدة</h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                أنشئ مساحة عائلية مشتركة واحصل على رمز دعوة خاص لمشاركته مع والديك وإخوتك.
              </p>
              <div>
                <label htmlFor="new-group-name" className="block text-xs font-semibold mb-1.5">
                  اسم المجموعة العائلية
                </label>
                <input
                  id="new-group-name"
                  type="text"
                  required
                  minLength={SCHEMA_LIMITS.GROUP_NAME_MIN}
                  maxLength={SCHEMA_LIMITS.GROUP_NAME_MAX}
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="مثال: عائلة آل عبد الله"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {submitting ? 'جاري الإنشاء...' : 'إنشاء المجموعة'}
            </button>
          </form>

          <form
            onSubmit={handleJoin}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-emerald-800 dark:text-emerald-400 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold">الانضمام برمز الدعوة</h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                أدخل رمز الدعوة الذي وصلك من أحد أفراد عائلتك للوصول إلى القائمة المشتركة.
              </p>
              <div>
                <label htmlFor="join-group-code" className="block text-xs font-semibold mb-1.5">
                  رمز الدعوة
                </label>
                <input
                  id="join-group-code"
                  type="text"
                  dir="ltr"
                  required
                  maxLength={SCHEMA_LIMITS.INVITE_CODE_MAX}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="FAM-XXXXXX"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm font-mono text-left uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-60 text-sm font-semibold transition-colors"
            >
              {submitting ? 'جاري الانضمام...' : 'الانضمام للمجموعة'}
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Invite Code & Members */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  رمز دعوة العائلة
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  {members.length} {members.length === 1 ? 'عضو' : 'أعضاء'} · {relatives.length} أقارب
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                <span dir="ltr" className="font-mono text-lg font-bold tracking-wider tabular-nums">
                  {familyGroup.inviteCode}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'تم النسخ' : 'نسخ الرمز'}</span>
                </button>
              </div>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  buildAppShareMessage(familyGroup.inviteCode)
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/50 text-emerald-900 dark:text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>إرسال رابط التطبيق ورمز الدعوة عبر واتساب</span>
              </a>

              <div className="space-y-2 pt-2">
                <h3 className="text-sm font-bold">أعضاء المجموعة</h3>
                <div className="divide-y divide-stone-100 dark:divide-stone-800">
                  {members.map((member) => (
                    <div
                      key={member.uid}
                      className="py-2.5 flex items-center justify-between text-sm"
                    >
                      <span className="font-medium text-stone-900 dark:text-stone-100">
                        {member.displayName}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400">
                        {member.role === 'owner' ? 'منشئ المجموعة' : 'عضو'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200 dark:border-stone-800">
                {!leaveConfirm ? (
                  <button
                    type="button"
                    onClick={() => setLeaveConfirm(true)}
                    className="min-h-[44px] w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>مغادرة المجموعة العائلية</span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-stone-600 dark:text-stone-400">
                      {members.length === 1
                        ? 'أنت العضو الوحيد المتبقي؛ مغادرتك ستحذف المجموعة وقائمة الأقارب المشتركة.'
                        : 'ستبقى قائمة الأقارب المشتركة لباقي أعضاء العائلة.'}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleLeave()}
                        className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold transition-colors"
                      >
                        تأكيد المغادرة
                      </button>
                      <button
                        type="button"
                        onClick={() => setLeaveConfirm(false)}
                        className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-medium"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Shared Family Activity Feed */}
          <div className="lg:col-span-7 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">سجل صلة العائلة المشترك</h2>
              <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                {logs.length} سجل
              </span>
            </div>

            {logs.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-stone-400 py-8 text-center">
                لم يسجّل أعضاء المجموعة أي تواصل بعد. يمكنك تسجيل أول صلة من تبويب «الأقارب».
              </p>
            ) : (
              <div className="divide-y divide-stone-100 dark:divide-stone-800">
                {logs.slice(0, 15).map((log) => (
                  <div key={log.id} className="py-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        تواصل {log.performedByName} مع {log.relativeName}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400 shrink-0">
                        {formatRelativeTimeArabic(log.contactedAt)}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400">
                      {getContactTypeLabel(log.contactType)}
                      {log.note ? ` · ${log.note}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
