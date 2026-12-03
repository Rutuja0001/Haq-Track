import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BarChart3,
  Bell,
  Briefcase,
  Camera,
  Clock,
  ExternalLink,
  FileSearch,
  FastForward,
  Landmark,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AppealModal } from './components/AppealModal';
import { CaseCard } from './components/CaseCard';
import { DashboardView } from './components/DashboardView';
import { ReceiptScannerModal } from './components/ReceiptScannerModal';
import { RejectionReaderView } from './components/RejectionReaderView';
import { RemindersInbox } from './components/RemindersInbox';
import { RenewalAssistantView } from './components/RenewalAssistantView';
import { buildDemoCases } from './data/demoCases';
import { getServiceById, getServiceDeadlineLookup, servicesCatalog } from './data/serviceCatalog';
import {
  createFirestoreCase,
  deleteFirestoreCase,
  ensureUserProfile,
  subscribeUserCases,
  syncLocalCasesToFirestore,
  updateFirestoreCaseStatusIssued,
} from './firebase/caseService';
import { auth, googleProvider } from './firebase/client';
import { useLocale } from './i18n/LocaleContext';
import { HaqCase, LanguageCode, RoutedDocumentPayload } from './types';
import {
  addDaysIso,
  calculateCaseDeadline,
  computeRemindersForCases,
  formatFullDate,
  getEffectiveTodayIso,
} from './utils/deadlineMath';

type ActiveTab = 'cases' | 'inbox' | 'rejection' | 'renewal' | 'dashboard';
type CaseFilter = 'all' | 'active' | 'overdue' | 'certificates';

const HERO_IMAGE_URL = '/src/assets/images/civic_hero_maharashtra_1796275492313.jpg';

export default function App() {
  const { lang, setLang, t, format } = useLocale();

  const [activeTab, setActiveTab] = useState<ActiveTab>('cases');
  const [caseFilter, setCaseFilter] = useState<CaseFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Simulated time offset for instant reminder demonstrations
  const [simulatedDaysOffset, setSimulatedDaysOffset] = useState(0);
  const effectiveTodayIso = useMemo(
    () => getEffectiveTodayIso(simulatedDaysOffset),
    [simulatedDaysOffset]
  );

  // Firebase Auth & Firestore Cases
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [firestoreCases, setFirestoreCases] = useState<HaqCase[]>([]);

  // Demo & Session Cases (available immediately with no login)
  const [demoCases, setDemoCases] = useState<HaqCase[]>(() => buildDemoCases());
  const [localSessionCases, setLocalSessionCases] = useState<HaqCase[]>([]);

  // Modals & Deep links
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerSampleMode, setScannerSampleMode] = useState(false);
  const [appealTargetCase, setAppealTargetCase] = useState<HaqCase | null>(null);
  const [renewalFocusId, setRenewalFocusId] = useState<string | null>(null);
  const [routedForRejection, setRoutedForRejection] = useState<RoutedDocumentPayload | null>(null);
  const [routedForRenewal, setRoutedForRenewal] = useState<RoutedDocumentPayload | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Monitor Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void ensureUserProfile(currentUser.uid, lang).catch(() => {});
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Subscribe to user's Firestore cases ONLY when authReady and signed in
  useEffect(() => {
    if (!authReady || !user) {
      setFirestoreCases([]);
      return;
    }

    const unsub = subscribeUserCases(
      user.uid,
      (loaded) => setFirestoreCases(loaded),
      (err) => setAuthError(err.message)
    );
    return unsub;
  }, [authReady, user]);

  // Combined visible cases: user's Firestore cases + local session cases + remaining demo cases
  const allCases = useMemo(() => {
    return [...firestoreCases, ...localSessionCases, ...demoCases];
  }, [firestoreCases, localSessionCases, demoCases]);

  const serviceLookup = useMemo(() => getServiceDeadlineLookup(), []);

  // Deterministic milestone reminders
  const reminders = useMemo(
    () => computeRemindersForCases(allCases, serviceLookup, effectiveTodayIso),
    [allCases, serviceLookup, effectiveTodayIso]
  );

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCases.filter((item) => {
      if (q) {
        const matchText =
          item.applicationNumber.toLowerCase().includes(q) ||
          item.officeName.toLowerCase().includes(q) ||
          item.applicantName.toLowerCase().includes(q);
        if (!matchText) return false;
      }

      const isCert = item.caseKind === 'certificate' || item.status === 'issued';
      if (caseFilter === 'certificates') return isCert;
      if (caseFilter === 'active') return !isCert;
      if (caseFilter === 'overdue') {
        if (isCert) return false;
        const svc = getServiceById(item.serviceId);
        const calc = svc
          ? calculateCaseDeadline(item.applicationDate, svc.deadlineDays, effectiveTodayIso, false)
          : null;
        return calc?.status === 'overdue';
      }
      return true;
    });
  }, [allCases, caseFilter, searchQuery, effectiveTodayIso]);

  async function handleSignIn() {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  }

  async function handleSignOut() {
    setAuthError('');
    await signOut(auth);
  }

  async function handleSyncLocalToFirestore() {
    if (!user || localSessionCases.length === 0) return;
    await syncLocalCasesToFirestore(user.uid, lang, localSessionCases);
    setLocalSessionCases([]);
  }

  async function handleSaveNewCase(input: Omit<HaqCase, 'id' | 'userId'>) {
    if (user) {
      await createFirestoreCase(user.uid, lang, input);
    } else {
      const localCase: HaqCase = {
        ...input,
        id: `local_${Date.now()}`,
        userId: 'guest',
        isDemo: false,
      };
      setLocalSessionCases((prev) => [localCase, ...prev]);
    }
    setActiveTab('cases');
  }

  async function handleMarkIssued(item: HaqCase) {
    const svc = getServiceById(item.serviceId);
    const issueDate = effectiveTodayIso;
    const expiryDate = svc?.validityDays ? addDaysIso(issueDate, svc.validityDays) : '';

    if (user && !item.isDemo && !item.id.startsWith('local_')) {
      await updateFirestoreCaseStatusIssued(user.uid, item.id, issueDate, expiryDate);
    } else if (item.isDemo) {
      setDemoCases((prev) =>
        prev.map((c) =>
          c.id === item.id
            ? {
                ...c,
                status: 'issued',
                caseKind: 'certificate',
                certificateIssueDate: issueDate,
                certificateExpiryDate: expiryDate,
              }
            : c
        )
      );
    } else {
      setLocalSessionCases((prev) =>
        prev.map((c) =>
          c.id === item.id
            ? {
                ...c,
                status: 'issued',
                caseKind: 'certificate',
                certificateIssueDate: issueDate,
                certificateExpiryDate: expiryDate,
              }
            : c
        )
      );
    }
  }

  async function handleDeleteCase(item: HaqCase) {
    if (user && !item.isDemo && !item.id.startsWith('local_')) {
      await deleteFirestoreCase(user.uid, item.id);
    } else if (item.isDemo) {
      setDemoCases((prev) => prev.filter((c) => c.id !== item.id));
    } else {
      setLocalSessionCases((prev) => prev.filter((c) => c.id !== item.id));
    }
  }

  function openScanner(withSample: boolean) {
    setScannerSampleMode(withSample);
    setScannerOpen(true);
  }

  const navItems: Array<{ id: ActiveTab; label: string; shortLabel: string; count?: number }> = [
    { id: 'cases', label: t.navCases, shortLabel: t.navCases },
    { id: 'inbox', label: t.navInbox, shortLabel: t.navInbox, count: reminders.length },
    { id: 'rejection', label: t.navRejection, shortLabel: t.navRejectionShort },
    { id: 'renewal', label: t.navRenewal, shortLabel: t.navRenewal },
    { id: 'dashboard', label: t.navDashboard, shortLabel: t.navDashboard },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900 pb-20 md:pb-0">
      {/* Desktop Top Bar (Strict 3-zone contract) */}
      <header className="hidden md:block bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('cases')}
            className="text-xl font-extrabold tracking-tight text-[#1E3A5F] whitespace-nowrap shrink-0 font-display"
          >
            {t.appName}
          </button>

          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((nav) => {
              const isActive = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#1E3A5F] text-[#1E3A5F] font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {nav.label}
                  {typeof nav.count === 'number' && nav.count > 0 ? ` (${nav.count})` : ''}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => openScanner(false)}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162D4A] transition-colors whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4" />
              <span>{t.navAdd}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top App Bar (<= 52px) */}
      <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 h-[52px] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('cases')}
          className="text-base font-extrabold text-[#1E3A5F] truncate font-display"
        >
          {t.appName}
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden text-xs">
            {(['en', 'hi', 'mr'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2 py-1 min-h-[34px] font-semibold transition-colors ${
                  lang === code ? 'bg-[#1E3A5F] text-white' : 'bg-white text-slate-700'
                }`}
              >
                {code === 'en' ? 'EN' : code === 'hi' ? 'हि' : 'म'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => openScanner(false)}
            aria-label={t.navAdd}
            className="min-h-[36px] min-w-[36px] px-2.5 rounded-lg bg-[#1E3A5F] text-white inline-flex items-center justify-center"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Workspace Controls Bar (Language, Fast-Forward Time, Auth, Legal Notice) */}
      <div className="bg-slate-100/80 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Fast-Forward Demo Time Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <FastForward className="w-3.5 h-3.5 text-[#1E3A5F]" />
              <span>{t.fastForwardTitle}:</span>
            </span>
            <span className="font-mono-tabular font-semibold text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
              {formatFullDate(effectiveTodayIso, lang)}
              {simulatedDaysOffset > 0
                ? ` (${format(t.offsetActive, { days: simulatedDaysOffset })})`
                : ''}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSimulatedDaysOffset((d) => d + 1)}
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold hover:bg-slate-50 transition-colors"
              >
                {t.plusOneDay}
              </button>
              <button
                type="button"
                onClick={() => setSimulatedDaysOffset((d) => d + 7)}
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold hover:bg-slate-50 transition-colors"
              >
                {t.plusSevenDays}
              </button>
              {simulatedDaysOffset > 0 && (
                <button
                  type="button"
                  onClick={() => setSimulatedDaysOffset(0)}
                  className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.resetTime}</span>
                </button>
              )}
            </div>
          </div>

          {/* Desktop Language Switcher + Google Auth */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden md:flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200">
              {(['en', 'hi', 'mr'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setLang(code);
                    if (user) {
                      void ensureUserProfile(user.uid, code).catch(() => {});
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    lang === code
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {code === 'en' ? 'English' : code === 'hi' ? 'हिन्दी' : 'मराठी'}
                </button>
              ))}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-slate-700 font-medium truncate max-w-[180px]">
                  {t.signedInAs} {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-300 text-[#1E3A5F] font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.signInGoogle}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* In-App Reminder Alert Banner */}
        {reminders.length > 0 && activeTab !== 'inbox' && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-amber-950">
              <Bell className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{format(t.inboxBannerTitle, { count: reminders.length })}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('inbox')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-900 text-white text-xs font-semibold hover:bg-amber-950 transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              {t.navInbox} ({reminders.length})
            </button>
          </div>
        )}

        {/* Sync prompt if user added local cases and then signed in */}
        {user && localSessionCases.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-slate-700">
              {format(t.syncLocalPrompt, { count: localSessionCases.length })}
            </span>
            <button
              type="button"
              onClick={handleSyncLocalToFirestore}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#162D4A]"
            >
              {t.syncNow}
            </button>
          </div>
        )}

        {authError && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-800">
            {authError}
          </div>
        )}

        {/* Active View */}
        {activeTab === 'cases' && (
          <div className="space-y-6">
            {/* Hero Section */}
            <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#1E3A5F] inline-flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5" />
                      <span>{servicesCatalog.actName[lang]}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.legalDisclaimer}</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                    {t.heroTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    {t.heroBody}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openScanner(true)}
                      className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162D4A] transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{t.trySampleReceipt}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openScanner(false)}
                      className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{t.addNewCase}</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{t.privacyRuleBanner}</span>
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 min-h-[200px] lg:min-h-full bg-slate-100 relative overflow-hidden">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE_URL}
                    alt="Maharashtra public service office courtyard"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600">
                    <Landmark className="w-10 h-10 mb-2 text-[#1E3A5F]" />
                    <span className="text-sm font-semibold">{t.appSubtitle}</span>
                  </div>
                )}
              </div>
            </section>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto">
                {(
                  [
                    { id: 'all', label: t.filterAll },
                    { id: 'active', label: t.filterActive },
                    { id: 'overdue', label: t.filterOverdue },
                    { id: 'certificates', label: t.filterCertificates },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCaseFilter(tab.id)}
                    className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      caseFilter === tab.id
                        ? 'bg-[#1E3A5F] text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
              </div>
            </div>

            {!user && (
              <p className="text-xs text-slate-600">{t.guestModeNotice}</p>
            )}

            {/* Cases Grid */}
            {filteredCases.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
                <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-slate-900">{t.noCasesTitle}</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">{t.noCasesBody}</p>
                <button
                  type="button"
                  onClick={() => openScanner(true)}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162D4A]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.trySampleReceipt}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredCases.map((item) => (
                  <CaseCard
                    key={item.id}
                    item={item}
                    effectiveTodayIso={effectiveTodayIso}
                    onDraftAppeal={(target) => setAppealTargetCase(target)}
                    onOpenRenewal={(target) => {
                      setRenewalFocusId(target.id);
                      setActiveTab('renewal');
                    }}
                    onMarkIssued={(target) => void handleMarkIssued(target)}
                    onDelete={(target) => void handleDeleteCase(target)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'inbox' && (
          <RemindersInbox
            reminders={reminders}
            onSelectCase={(caseId, category) => {
              if (category === 'expiry') {
                setRenewalFocusId(caseId);
                setActiveTab('renewal');
              } else {
                const found = allCases.find((c) => c.id === caseId);
                if (found) {
                  setActiveTab('cases');
                  const svc = getServiceById(found.serviceId);
                  const calc = svc
                    ? calculateCaseDeadline(found.applicationDate, svc.deadlineDays, effectiveTodayIso, false)
                    : null;
                  if (calc?.status === 'overdue') {
                    setAppealTargetCase(found);
                  }
                }
              }
            }}
          />
        )}

        {activeTab === 'rejection' && (
          <RejectionReaderView
            routedDocument={routedForRejection}
            onConsumeRoutedDocument={() => setRoutedForRejection(null)}
          />
        )}

        {activeTab === 'renewal' && (
          <RenewalAssistantView
            cases={allCases}
            effectiveTodayIso={effectiveTodayIso}
            selectedCaseId={renewalFocusId}
            routedDocument={routedForRenewal}
            onConsumeRoutedDocument={() => setRoutedForRenewal(null)}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            cases={allCases}
            effectiveTodayIso={effectiveTodayIso}
            onOpenRenewal={(item) => {
              setRenewalFocusId(item.id);
              setActiveTab('renewal');
            }}
          />
        )}
      </main>

      {/* Quiet Civic Footer */}
      <footer className="bg-white border-t border-slate-200 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">{t.appName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-amber-900">{t.legalDisclaimer}</span>
          </div>
          <a
            href={servicesCatalog.portal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#1E3A5F] hover:underline"
          >
            <span>{t.officialPortalLink}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-16"
      >
        {[
          { id: 'cases' as ActiveTab, label: t.navCases, Icon: Briefcase },
          { id: 'inbox' as ActiveTab, label: t.navInbox, Icon: Bell, count: reminders.length },
          { id: 'rejection' as ActiveTab, label: t.navRejectionShort, Icon: FileSearch },
          { id: 'renewal' as ActiveTab, label: t.navRenewal, Icon: RefreshCw },
          { id: 'dashboard' as ActiveTab, label: t.navDashboard, Icon: BarChart3 },
        ].map((tab) => {
          const active = activeTab === tab.id;
          const IconComp = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center relative px-1 transition-colors ${
                active ? 'text-[#1E3A5F] font-semibold' : 'text-slate-500'
              }`}
            >
              <div className="relative">
                <IconComp className="w-5 h-5" />
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-mono-tabular flex items-center justify-center">
                    {tab.count}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-1 truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <ReceiptScannerModal
        isOpen={scannerOpen}
        autoLoadSample={scannerSampleMode}
        onClose={() => {
          setScannerOpen(false);
          setScannerSampleMode(false);
        }}
        onSaveCase={handleSaveNewCase}
        onRouteToRejection={(payload) => {
          setScannerOpen(false);
          setScannerSampleMode(false);
          setRoutedForRejection(payload);
          setActiveTab('rejection');
        }}
        onRouteToRenewal={(payload) => {
          setScannerOpen(false);
          setScannerSampleMode(false);
          setRoutedForRenewal(payload);
          setActiveTab('renewal');
        }}
      />

      <AppealModal
        caseItem={appealTargetCase}
        effectiveTodayIso={effectiveTodayIso}
        onClose={() => setAppealTargetCase(null)}
      />
    </div>
  );
}
