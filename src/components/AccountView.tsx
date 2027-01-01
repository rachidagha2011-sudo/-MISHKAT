import React, { useEffect, useState } from 'react';
import {
  Bell,
  Download,
  Globe,
  LogIn,
  LogOut,
  Moon,
  Share2,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';
import { SCHEMA_LIMITS } from '../lib/validation';
import { ContactLogRecord, FamilyGroupRecord, RelativeRecord, UserProfileRecord } from '../types';
import { LanguageSelector } from './LanguageSelector';
import { PWAInstallButton } from './PWAInstallButton';

interface AccountViewProps {
  isAuthenticated: boolean;
  userProfile: UserProfileRecord | null;
  familyGroup?: FamilyGroupRecord | null;
  relatives?: RelativeRecord[];
  logs?: ContactLogRecord[];
  darkMode: boolean;
  notificationsEnabled: boolean;
  onToggleDarkMode: () => void;
  onEnableNotifications: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdateDisplayName: (newName: string) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onOpenPrivacyPolicy: () => void;
  onShareApp: () => void;
  onOpenReminders?: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  isAuthenticated,
  userProfile,
  relatives = [],
  logs = [],
  darkMode,
  notificationsEnabled,
  onToggleDarkMode,
  onEnableNotifications,
  onSignIn,
  onSignOut,
  onUpdateDisplayName,
  onDeleteAccount,
  onOpenPrivacyPolicy,
  onShareApp,
  onOpenReminders,
}) => {
  const { t, lang } = useLanguage();
  const { isInstallable, isInstalled, isIOS } = usePWAInstall();
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [signingIn, setSigningIn] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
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
        text: err instanceof Error ? err.message : t.account.signInError,
      });
    } finally {
      setSigningIn(false);
    }
  };

  useEffect(() => {
    setDisplayName(userProfile?.displayName || '');
  }, [userProfile?.displayName]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSavingName(true);
    setFeedback(null);
    try {
      await onUpdateDisplayName(displayName.trim());
      setFeedback({ type: 'success', text: t.account.nameUpdated });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : t.account.nameError,
      });
    } finally {
      setSavingName(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setFeedback(null);
    try {
      await onDeleteAccount();
      setShowDeleteConfirm(false);
      setFeedback({ type: 'success', text: t.account.deleteSuccess });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : t.account.deleteError,
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: t.brand.name,
      language: lang,
      relatives,
      contactLogs: logs,
      localData: Object.fromEntries(
        Object.keys(localStorage)
          .filter((k) => k.startsWith('silat_') || k.startsWith('mishkat_'))
          .map((k) => [k, localStorage.getItem(k)])
      ),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mishkat-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
          {t.account.pageTitle}
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
          {t.account.pageSubtitle}
        </p>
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

      {/* Account Card */}
      <section className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-stone-100 dark:bg-stone-800 text-emerald-800 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold">
              {isAuthenticated ? userProfile?.displayName || t.account.defaultUser : t.account.localMode}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {isAuthenticated ? userProfile?.email : t.account.localModeDesc}
            </p>
          </div>
        </div>

        {!isAuthenticated ? (
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleSignInClick()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{signingIn ? t.account.signingInBtn : t.account.signInBtn}</span>
            </button>
            <div className="text-xs text-stone-500 dark:text-stone-400">
              {t.account.freeNotice}
            </div>
          </div>
        ) : (
          <div className="space-y-5 pt-2 border-t border-stone-100 dark:border-stone-800">
            <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label htmlFor="account-display-name" className="block text-xs font-semibold mb-1.5">
                  {t.account.displayNameLabel}
                </label>
                <input
                  id="account-display-name"
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
              <div className="sm:self-end">
                <button
                  type="submit"
                  disabled={savingName}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {savingName ? t.account.savingName : t.account.saveName}
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.account.signOut}</span>
              </button>

              {!showDeleteConfirm && (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t.account.deleteAccount}</span>
                </button>
              )}
            </div>

            {showDeleteConfirm && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 space-y-3">
                <p className="text-xs text-red-800 dark:text-red-200 leading-relaxed">
                  {t.account.deleteConfirmText}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDeleteAccount()}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold"
                  >
                    {deleting ? t.account.deletingBtn : t.account.deleteConfirmBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-medium"
                  >
                    {t.common.cancel}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Preferences & Data */}
      <section className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl divide-y divide-stone-100 dark:divide-stone-800">
        {/* Language Preference */}
        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-emerald-800 dark:text-emerald-400 shrink-0" />
            <div>
              <div className="text-sm font-bold">{t.account.languageTitle}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t.account.languageDesc}
              </div>
            </div>
          </div>
          <LanguageSelector variant="card" />
        </div>

        {/* Theme */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <Moon className="w-5 h-5 text-stone-400 shrink-0" />
            ) : (
              <Sun className="w-5 h-5 text-amber-600 shrink-0" />
            )}
            <div>
              <div className="text-sm font-bold">{t.account.themeTitle}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {darkMode ? t.account.themeDark : t.account.themeLight}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {darkMode ? t.account.switchToLight : t.account.switchToDark}
          </button>
        </div>

        {/* Notifications */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-emerald-800 dark:text-emerald-400 shrink-0" />
            <div>
              <div className="text-sm font-bold">{t.account.notificationsTitle}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {notificationsEnabled ? t.account.notificationsOn : t.account.notificationsOff}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenReminders && (
              <button
                type="button"
                onClick={onOpenReminders}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {lang === 'ar' ? 'إدارة التنبيهات' : lang === 'fr' ? 'Configurer' : 'Manage'}
              </button>
            )}
            {!notificationsEnabled && (
              <button
                type="button"
                onClick={onEnableNotifications}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {t.account.enableBtn}
              </button>
            )}
          </div>
        </div>

        {/* Data Backup */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Download className="w-5 h-5 text-stone-600 dark:text-stone-300 shrink-0" />
            <div>
              <div className="text-sm font-bold">{t.account.backupTitle}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t.account.backupDesc}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {t.account.exportBtn}
          </button>
        </div>

        {!isInstalled && (isInstallable || isIOS) && (
          <div className="p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-emerald-800 dark:text-emerald-400 shrink-0" />
              <div>
                <div className="text-sm font-bold">{t.account.installTitle}</div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {t.account.installDesc}
                </div>
              </div>
            </div>
            <PWAInstallButton variant="card" />
          </div>
        )}

        {/* Share */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Share2 className="w-5 h-5 text-emerald-800 dark:text-emerald-400 shrink-0" />
            <div>
              <div className="text-sm font-bold">{t.account.shareTitle}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t.account.shareDesc}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onShareApp}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {t.account.shareBtn}
          </button>
        </div>

        {/* Privacy */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-800 dark:text-emerald-400 shrink-0" />
            <div>
              <div className="text-sm font-bold">{t.account.privacyTitle}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t.account.privacyDesc}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPrivacyPolicy}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {t.account.readPolicyBtn}
          </button>
        </div>
      </section>
    </div>
  );
};
