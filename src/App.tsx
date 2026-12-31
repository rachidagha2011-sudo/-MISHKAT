/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { Bell, BellRing, BookMarked, BookOpen, CalendarClock, Clock, Compass, Headphones, Library, Radio, Share2, Sparkles, Square, User as UserIcon, Volume2, X } from 'lucide-react';
import { AccountView } from './components/AccountView';
import { AdhanView } from './components/AdhanView';
import { FivePrayersGuideView } from './components/FivePrayersGuideView';
import { HadithVideosView } from './components/HadithVideosView';
import { IslamicTimeQiblaView } from './components/IslamicTimeQiblaView';
import { MishkatHubView } from './components/MishkatHubView';
import { MishkatSplashScreen } from './components/MishkatSplashScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LanguageSelector } from './components/LanguageSelector';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { QuranSection } from './components/QuranSection';
import { QuranTarteelView } from './components/QuranTarteelView';
import { RadioView } from './components/RadioView';
import { RemindersModal } from './components/RemindersModal';
import { ShareAppModal } from './components/ShareAppModal';
import { StoriesSection } from './components/StoriesSection';
import { TimeJourneyView } from './components/TimeJourneyView';
import {
  getAdhanById,
  playAdhanById,
  stopAdhanAudio,
  subscribeAdhanState,
} from './data/adhanLibrary';
import {
  getStationById,
  RadioPlaybackState,
  stopRadioStream,
  subscribeRadioState,
} from './data/radioStations';
import {
  ActiveReminderAlert,
  checkDueReminder,
  loadRemindersPrefs,
  playGentleChime,
  RemindersPrefs,
  saveRemindersPrefs,
  sendBrowserNotification,
} from './lib/mishkatReminders';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isTransientFirestoreError,
} from './firebase';
import { useLanguage } from './i18n/LanguageContext';
import {
  deleteAccountAndAllUserData,
  ensureUserProfile,
  updateUserDisplayName,
} from './services/kinshipService';
import { NavigationTab, UserProfileRecord } from './types';

const THEME_STORAGE_KEY = 'silat_theme_v1';

export default function App() {
  const { t, lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<NavigationTab>('prayers');

  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Notifications state
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    () => typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);

  // Modals & Reminders
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [remindersPrefs, setRemindersPrefs] = useState<RemindersPrefs>(loadRemindersPrefs);
  const [activeAlert, setActiveAlert] = useState<ActiveReminderAlert | null>(null);
  const [playingAdhanId, setPlayingAdhanId] = useState<string | null>(null);
  const [radioState, setRadioState] = useState<RadioPlaybackState | null>(null);

  useEffect(
    () =>
      subscribeAdhanState((s) => {
        setPlayingAdhanId(s.playingTrackId);
      }),
    []
  );

  useEffect(() => subscribeRadioState(setRadioState), []);

  useEffect(() => {
    saveRemindersPrefs(remindersPrefs);
  }, [remindersPrefs]);

  // Lightweight background scheduler checking prayer, adhkar, Friday, White Days, and occasions
  useEffect(() => {
    if (!remindersPrefs.enabled) return;
    const runCheck = () => {
      const due = checkDueReminder(remindersPrefs, lang);
      if (due) {
        setActiveAlert(due);
        if (due.category === 'prayer') {
          if (remindersPrefs.prayerSoundMode === 'adhan') {
            stopRadioStream();
            const trackId =
              due.prayerKey === 'fajr'
                ? remindersPrefs.fajrAdhanVoiceId
                : remindersPrefs.adhanVoiceId;
            void playAdhanById(trackId).then((started) => {
              if (!started && remindersPrefs.soundChime) playGentleChime();
            });
          } else if (remindersPrefs.prayerSoundMode === 'chime' && remindersPrefs.soundChime) {
            playGentleChime();
          }
        } else if (remindersPrefs.soundChime) {
          playGentleChime();
        }
        sendBrowserNotification(due.title, due.body);
      }
    };
    const initial = window.setTimeout(runCheck, 2500);
    const interval = window.setInterval(runCheck, 20000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [remindersPrefs, lang]);

  // Auto-dismiss live reminder toast after 12 seconds
  useEffect(() => {
    if (!activeAlert) return;
    const timer = window.setTimeout(() => setActiveAlert(null), 12000);
    return () => window.clearTimeout(timer);
  }, [activeAlert]);

  const handleTestReminderAlert = () => {
    const title =
      lang === 'ar'
        ? 'تجربة تنبيه مِشْكَاة'
        : lang === 'fr'
        ? 'Test de rappel MISHKAT'
        : 'MISHKAT Alert Preview';
    const body =
      lang === 'ar'
        ? 'ألا بذكر الله تطمئن القلوب — نظام التنبيهات يعمل بنجاح.'
        : lang === 'fr'
        ? 'Vos rappels de prière et d’adhkar fonctionnent parfaitement.'
        : 'Your prayer and daily adhkar reminders are working properly.';
    setActiveAlert({ id: `test-${Date.now()}`, category: 'test', title, body, createdAt: Date.now() });
    if (remindersPrefs.prayerSoundMode === 'adhan') {
      stopRadioStream();
      void playAdhanById(remindersPrefs.adhanVoiceId).then((started) => {
        if (!started && remindersPrefs.soundChime) playGentleChime();
      });
    } else if (remindersPrefs.prayerSoundMode === 'chime' && remindersPrefs.soundChime) {
      playGentleChime();
    }
    sendBrowserNotification(title, body);
  };

  // Auth subscription
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setUserProfile(null);
      }
    });
    return unsubscribe;
  }, []);

  // Ensure and subscribe to user profile when signed in
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !user) return;
    let active = true;

    void ensureUserProfile(user)
      .then((profile) => {
        if (active) setUserProfile(profile);
      })
      .catch((error) => {
        if (isTransientFirestoreError(error)) {
          if (active) {
            setUserProfile((prev) =>
              prev || {
                uid: user.uid,
                displayName: user.displayName || user.email?.split('@')[0] || t.account.defaultUser,
                email: user.email || '',
                groupId: '',
              }
            );
          }
          return;
        }
        console.error(error);
      });

    const userPath = `users/${uid}`;
    const unsubscribe = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setUserProfile({
          uid: String(data.uid || uid),
          displayName: String(data.displayName || user.displayName || t.account.defaultUser),
          email: String(data.email || user.email || ''),
          groupId: String(data.groupId || ''),
        });
      },
      (error) => {
        if (isTransientFirestoreError(error)) return;
        handleFirestoreError(error, OperationType.GET, userPath);
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [authReady, uid, user, t.account.defaultUser]);

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const perm = await Notification.requestPermission();
      setNotificationsEnabled(perm === 'granted');
    } catch {
      // ignore
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        throw new Error(t.account.popupBlockedError);
      }
      if (code === 'auth/unauthorized-domain') {
        throw new Error(t.account.unauthorizedDomainError);
      }
      throw new Error(t.account.signInError);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleUpdateDisplayName = async (newName: string) => {
    if (!user) return;
    await updateUserDisplayName(user.uid, newName, userProfile?.groupId || '');
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    await deleteAccountAndAllUserData(user, null, []);
  };

  const navItems: { id: NavigationTab; label: string; mobileLabel: string; icon: React.ReactNode }[] = [
    {
      id: 'prayers',
      label: t.nav.prayers,
      mobileLabel: t.nav.prayersMobile,
      icon: <Compass className="w-5 h-5" />,
    },
    {
      id: 'tarteel',
      label: t.nav.tarteel,
      mobileLabel: t.nav.tarteelMobile,
      icon: <Headphones className="w-5 h-5" />,
    },
    {
      id: 'stories',
      label: t.nav.stories,
      mobileLabel: t.nav.storiesMobile,
      icon: <BookMarked className="w-5 h-5" />,
    },
    {
      id: 'videos',
      label: t.nav.videos,
      mobileLabel: t.nav.videosMobile,
      icon: <Library className="w-5 h-5" />,
    },
    {
      id: 'quran',
      label: t.nav.quran,
      mobileLabel: t.nav.quranMobile,
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      id: 'account',
      label: t.nav.account,
      mobileLabel: t.nav.accountMobile,
      icon: <UserIcon className="w-5 h-5" />,
    },
  ];

  const desktopNavItems: { id: NavigationTab; label: string; mobileLabel: string; icon: React.ReactNode }[] = [
    navItems[0],
    {
      id: 'adhan',
      label: t.nav.adhan,
      mobileLabel: t.nav.adhanMobile,
      icon: <Volume2 className="w-5 h-5" />,
    },
    {
      id: 'calendar',
      label: t.nav.calendar,
      mobileLabel: t.nav.calendarMobile,
      icon: <CalendarClock className="w-5 h-5" />,
    },
    {
      id: 'radio',
      label: t.nav.radio,
      mobileLabel: t.nav.radioMobile,
      icon: <Radio className="w-5 h-5" />,
    },
    {
      id: 'hub',
      label: t.nav.hub,
      mobileLabel: t.nav.hubMobile,
      icon: <Sparkles className="w-5 h-5" />,
    },
    {
      id: 'time',
      label: t.nav.time,
      mobileLabel: t.nav.timeMobile,
      icon: <Clock className="w-5 h-5" />,
    },
    ...navItems.slice(1),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] dark:bg-[#0B1210] text-stone-900 dark:text-stone-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#F8F7F4]/95 dark:bg-[#071A13]/95 backdrop-blur-md border-b border-[#C9A227]/35 dark:border-[#C9A227]/30">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Zone 1: Brand Logo & Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('prayers')}
            aria-label={t.brand.name}
            className="inline-flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-[#046A50] dark:text-[#C9A227] whitespace-nowrap shrink-0"
          >
            <img
              src="/mishkat-logo.png"
              alt={t.brand.logoAlt}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover shadow-xs ring-1 ring-[#C9A227]/55 shrink-0"
            />
            <span className="hidden min-[480px]:inline">{t.brand.name}</span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label={t.nav.ariaMain}
            className="hidden lg:flex items-center gap-2.5 xl:gap-4 text-xs xl:text-sm font-medium"
          >
            {desktopNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === item.id
                    ? 'text-[#046A50] dark:text-[#C9A227] border-[#C9A227] font-semibold'
                    : 'text-stone-600 dark:text-stone-400 border-transparent hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Mobile Shortcuts + Language Selector + Primary Share Action */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('time')}
              title={t.nav.time}
              aria-label={t.nav.time}
              className={`lg:hidden min-h-[34px] min-w-[34px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border inline-flex items-center justify-center transition-colors shrink-0 ${
                activeTab === 'time'
                  ? 'bg-[#046A50] text-white border-[#C9A227]'
                  : 'bg-white/80 dark:bg-stone-900/70 text-[#046A50] dark:text-[#C9A227] border-[#C9A227]/35 hover:bg-[#046A50]/10'
              }`}
            >
              <Clock className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('hub')}
              title={t.nav.hub}
              aria-label={t.nav.hub}
              className={`lg:hidden min-h-[34px] min-w-[34px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border inline-flex items-center justify-center transition-colors shrink-0 ${
                activeTab === 'hub'
                  ? 'bg-[#046A50] text-white border-[#C9A227]'
                  : 'bg-white/80 dark:bg-stone-900/70 text-[#046A50] dark:text-[#C9A227] border-[#C9A227]/35 hover:bg-[#046A50]/10'
              }`}
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('adhan')}
              title={t.nav.adhan}
              aria-label={t.nav.adhan}
              className={`relative lg:hidden min-h-[34px] min-w-[34px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border inline-flex items-center justify-center transition-colors shrink-0 ${
                activeTab === 'adhan'
                  ? 'bg-[#046A50] text-white border-[#C9A227]'
                  : 'bg-white/80 dark:bg-stone-900/70 text-[#046A50] dark:text-[#C9A227] border-[#C9A227]/35 hover:bg-[#046A50]/10'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              {playingAdhanId && (
                <span
                  className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse ring-2 ring-[#F8F7F4] dark:ring-[#071A13]"
                  aria-hidden="true"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('radio')}
              title={t.nav.radio}
              aria-label={t.nav.radio}
              className={`relative lg:hidden min-h-[34px] min-w-[34px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border inline-flex items-center justify-center transition-colors shrink-0 ${
                activeTab === 'radio'
                  ? 'bg-[#046A50] text-white border-[#C9A227]'
                  : 'bg-white/80 dark:bg-stone-900/70 text-[#046A50] dark:text-[#C9A227] border-[#C9A227]/35 hover:bg-[#046A50]/10'
              }`}
            >
              <Radio className="w-4 h-4" />
              {radioState?.isPlaying && (
                <span
                  className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse ring-2 ring-[#F8F7F4] dark:ring-[#071A13]"
                  aria-hidden="true"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              title={t.nav.calendar}
              aria-label={t.nav.calendar}
              className={`lg:hidden min-h-[34px] min-w-[34px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border inline-flex items-center justify-center transition-colors shrink-0 ${
                activeTab === 'calendar'
                  ? 'bg-[#046A50] text-white border-[#C9A227]'
                  : 'bg-white/80 dark:bg-stone-900/70 text-[#046A50] dark:text-[#C9A227] border-[#C9A227]/35 hover:bg-[#046A50]/10'
              }`}
            >
              <CalendarClock className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setRemindersOpen(true)}
              title={lang === 'ar' ? 'التنبيهات والتذكيرات' : lang === 'fr' ? 'Rappels' : 'Reminders'}
              aria-label={lang === 'ar' ? 'التنبيهات والتذكيرات' : lang === 'fr' ? 'Rappels' : 'Reminders'}
              className="relative min-h-[34px] min-w-[34px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border bg-white/80 dark:bg-stone-900/70 text-[#046A50] dark:text-[#C9A227] border-[#C9A227]/35 hover:bg-[#046A50]/10 inline-flex items-center justify-center transition-colors shrink-0"
            >
              <Bell className="w-4 h-4" />
              {remindersPrefs.enabled && (
                <span
                  className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-[#C9A227] ring-2 ring-[#F8F7F4] dark:ring-[#071A13]"
                  aria-hidden="true"
                />
              )}
            </button>
            <LanguageSelector variant="header" />
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              aria-label={t.nav.shareApp}
              className="min-h-[34px] min-w-[34px] sm:min-h-[40px] px-2 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white border border-[#C9A227]/35 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.nav.shareApp}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 pb-24 lg:pb-12">
        {activeTab === 'prayers' && (
          <FivePrayersGuideView
            onOpenQuran={() => setActiveTab('quran')}
            onShareApp={() => setShareModalOpen(true)}
          />
        )}

        {activeTab === 'adhan' && (
          <AdhanView
            remindersPrefs={remindersPrefs}
            onChangeRemindersPrefs={setRemindersPrefs}
            onOpenRemindersModal={() => setRemindersOpen(true)}
            onOpenCalendar={() => setActiveTab('calendar')}
          />
        )}

        {activeTab === 'calendar' && (
          <IslamicTimeQiblaView
            selectedAdhanId={remindersPrefs.adhanVoiceId}
            selectedFajrAdhanId={remindersPrefs.fajrAdhanVoiceId}
            onSelectDefaultAdhan={(adhanVoiceId) =>
              setRemindersPrefs((prev) => ({ ...prev, adhanVoiceId, prayerSoundMode: 'adhan' }))
            }
            onSelectFajrAdhan={(fajrAdhanVoiceId) =>
              setRemindersPrefs((prev) => ({ ...prev, fajrAdhanVoiceId, prayerSoundMode: 'adhan' }))
            }
          />
        )}

        {activeTab === 'radio' && <RadioView />}

        {activeTab === 'tarteel' && <QuranTarteelView />}

        {activeTab === 'stories' && (
          <StoriesSection
            user={user}
            authReady={authReady}
            onSignIn={handleSignIn}
          />
        )}

        {activeTab === 'videos' && (
          <HadithVideosView onApplyHadith={() => setActiveTab('prayers')} />
        )}

        {activeTab === 'quran' && <QuranSection />}

        {activeTab === 'hub' && (
          <MishkatHubView onNavigateTab={(tab) => setActiveTab(tab)} />
        )}

        {activeTab === 'time' && <TimeJourneyView />}

        {activeTab === 'account' && (
          <AccountView
            isAuthenticated={Boolean(user)}
            userProfile={userProfile}
            darkMode={darkMode}
            notificationsEnabled={notificationsEnabled}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onEnableNotifications={() => void handleEnableNotifications()}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUpdateDisplayName={handleUpdateDisplayName}
            onDeleteAccount={handleDeleteAccount}
            onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
            onShareApp={() => setShareModalOpen(true)}
            onOpenReminders={() => setRemindersOpen(true)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-stone-200 dark:border-stone-800 py-5 lg:py-6 pb-20 lg:pb-6 text-xs text-stone-500 dark:text-stone-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-4 text-center lg:text-start">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
            <img
              src="/mishkat-logo.png"
              alt={t.brand.logoAlt}
              className="w-6 h-6 rounded-md object-cover ring-1 ring-[#C9A227]/50 shrink-0"
            />
            <span>{t.brand.footerDesc}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#046A50] dark:text-[#E7CA67]">
              {lang === 'ar'
                ? '© 2026 جميع الحقوق محفوظة لـ EL BALGHITI EPS'
                : lang === 'fr'
                  ? '© 2026 Tous droits réservés — EL BALGHITI EPS'
                  : '© 2026 All rights reserved — EL BALGHITI EPS'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="hover:text-stone-900 dark:hover:text-stone-100 underline-offset-4 hover:underline whitespace-nowrap"
            >
              {t.nav.shareApp}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-stone-900 dark:hover:text-stone-100 underline-offset-4 hover:underline whitespace-nowrap"
            >
              {t.account.privacyTitle}
            </button>
            <span aria-hidden="true">·</span>
            <span className="font-mono">elbritaj557@gmail.com</span>
          </div>
        </div>
      </footer>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label={t.nav.ariaMobile}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 grid grid-cols-6 items-center"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 px-0.5 transition-colors ${
                active
                  ? 'text-[#046A50] dark:text-[#C9A227] font-bold'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {item.icon}
              <span className="text-[10px] leading-none truncate max-w-full">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <PrivacyPolicyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />

      <ShareAppModal
        isOpen={shareModalOpen}
        familyGroup={null}
        onClose={() => setShareModalOpen(false)}
      />

      <RemindersModal
        isOpen={remindersOpen}
        onClose={() => setRemindersOpen(false)}
        prefs={remindersPrefs}
        onChangePrefs={setRemindersPrefs}
        notificationsEnabled={notificationsEnabled}
        onEnableNotifications={() => void handleEnableNotifications()}
        onTestAlert={handleTestReminderAlert}
      />

      {/* Calm In-App Reminder Toast */}
      {activeAlert && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 start-4 end-4 sm:start-auto sm:end-6 sm:w-96 z-50 rounded-2xl bg-[#043628] text-white border border-[#C9A227] shadow-2xl p-4 flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-[#C9A227]/20 border border-[#C9A227]/50 flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4 text-[#F3D77A]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-extrabold text-[#F3D77A] leading-snug">
              {activeAlert.title}
            </div>
            <p className="text-xs text-emerald-50/90 mt-1 leading-relaxed">{activeAlert.body}</p>
            {(activeAlert.category === 'prayer' || activeAlert.category === 'test') && (
              <button
                type="button"
                onClick={() => {
                  if (playingAdhanId) {
                    stopAdhanAudio();
                  } else {
                    stopRadioStream();
                    const trackId =
                      activeAlert.prayerKey === 'fajr'
                        ? remindersPrefs.fajrAdhanVoiceId
                        : remindersPrefs.adhanVoiceId;
                    void playAdhanById(trackId);
                  }
                }}
                className="mt-2.5 min-h-[30px] px-3 py-1 rounded-lg bg-[#C9A227] hover:bg-[#d8b138] text-[#052319] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                {playingAdhanId ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>{lang === 'ar' ? 'إيقاف الأذان' : lang === 'fr' ? 'Arrêter l’Adhan' : 'Stop Adhan'}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'تشغيل الأذان' : lang === 'fr' ? 'Écouter l’Adhan' : 'Play Adhan'}</span>
                  </>
                )}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setActiveAlert(null)}
            aria-label="Dismiss"
            className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Persistent Floating Mini-Player when Adhan plays on another tab */}
      {playingAdhanId && activeTab !== 'adhan' && !activeAlert && (() => {
        const track = getAdhanById(playingAdhanId);
        return (
          <div className="fixed bottom-20 lg:bottom-6 start-4 end-4 sm:start-auto sm:end-6 sm:w-80 z-40 rounded-2xl bg-[#043628] text-white border border-[#C9A227]/60 shadow-xl px-3.5 py-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('adhan')}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-start"
            >
              <span className="w-9 h-9 rounded-xl bg-[#C9A227]/20 border border-[#C9A227]/50 flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4 text-[#F3D77A] animate-pulse" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-[#F3D77A]">
                  {lang === 'ar' ? 'الأذان قيد التشغيل' : lang === 'fr' ? 'Adhan en cours' : 'Adhan Playing'}
                </div>
                <div className="text-xs font-bold truncate">{track.name[lang]}</div>
              </div>
            </button>
            <button
              type="button"
              onClick={stopAdhanAudio}
              aria-label={t.common.stop}
              className="w-9 h-9 rounded-xl bg-[#C9A227] hover:bg-[#d8b138] text-[#052319] flex items-center justify-center shrink-0 transition-colors"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>
        );
      })()}

      {/* Persistent Floating Mini-Player when live radio plays on another tab */}
      {radioState?.isPlaying && !playingAdhanId && activeTab !== 'radio' && !activeAlert && (() => {
        const st = getStationById(radioState.stationId);
        return (
          <div className="fixed bottom-20 lg:bottom-6 start-4 end-4 sm:start-auto sm:end-6 sm:w-80 z-40 rounded-2xl bg-[#043628] text-white border border-[#C9A227]/60 shadow-xl px-3.5 py-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('radio')}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-start"
            >
              <span className="w-9 h-9 rounded-xl bg-[#C9A227]/20 border border-[#C9A227]/50 flex items-center justify-center shrink-0">
                <Radio className="w-4 h-4 text-[#F3D77A] animate-pulse" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-[#F3D77A]">
                  {lang === 'ar' ? 'إذاعة مباشرة' : lang === 'fr' ? 'Radio en direct' : 'Live Radio'}
                </div>
                <div className="text-xs font-bold truncate">{st.name[lang]}</div>
              </div>
            </button>
            <button
              type="button"
              onClick={stopRadioStream}
              aria-label={t.common.stop}
              className="w-9 h-9 rounded-xl bg-[#C9A227] hover:bg-[#d8b138] text-[#052319] flex items-center justify-center shrink-0 transition-colors"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>
        );
      })()}

      <OfflineIndicator />
      <MishkatSplashScreen />
    </div>
  );
}
