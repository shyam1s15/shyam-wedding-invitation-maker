import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Eye,
  FileDown,
  MapPin,
  MessageCircle,
  Phone,
  SlidersHorizontal,
  User,
  Users,
  UsersRound,
} from 'lucide-react';
import {
  DEFAULT_HOST_PREFERENCES,
  DayScope,
  FunctionKey,
  GuestInvite,
  HostPreferences,
  KANKOTRI_DATA,
  Language,
  PartyScope,
  getAllFunctions,
  getInvitedFunctions,
} from './data/kankotriData';
import {
  CardViewMode,
  KankotriCardStage,
} from './components/KankotriCard';
import { GuestListManager } from './components/GuestListManager';
import { PujapaChecklistView } from './components/PujapaChecklistView';
import { QuickShareView } from './components/QuickShareView';
import { exportKankotriPdf } from './utils/exportKankotriPdf';
import {
  buildShareableInviteUrl,
  buildWhatsAppMessage,
  downloadCalendarIcs,
  loadHostPreferences,
  loadSavedGuests,
  parseInviteFromUrl,
  saveGuestsToStorage,
  saveHostPreferences,
} from './utils/inviteUrl';

const DEFAULT_SELECTED_EVENTS: FunctionKey[] = [
  'mandap_haldi',
  'sagai',
  'dandiya_raas',
  'jaan_aagman',
  'hasta_melap',
  'sneh_bhojan',
];

function isQuickRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  return (
    params.get('mode') === 'quick' ||
    params.get('quick') === '1' ||
    hash === '#quick' ||
    hash === '#/quick' ||
    /\/quick\/?$/i.test(pathname)
  );
}

function isPreparationsRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  const mode = params.get('mode');
  return (
    mode === 'preparations' ||
    mode === 'pujapa' ||
    hash === '#preparations' ||
    hash === '#/preparations' ||
    hash === '#pujapa' ||
    hash === '#/pujapa' ||
    /\/(preparations|pujapa)\/?$/i.test(pathname)
  );
}

export default function App() {
  const initialFromUrl = useMemo(() => {
    if (typeof window === 'undefined') return {};
    return parseInviteFromUrl(window.location.search);
  }, []);

  const [isQuickShare, setIsQuickShare] = useState<boolean>(() => isQuickRoute());
  const [isPreparations, setIsPreparations] = useState<boolean>(() =>
    isPreparationsRoute()
  );

  const [prefs, setPrefs] = useState<HostPreferences>(() =>
    loadHostPreferences(DEFAULT_HOST_PREFERENCES)
  );
  const [guests, setGuests] = useState<GuestInvite[]>(() => loadSavedGuests());

  const [language, setLanguage] = useState<Language>(initialFromUrl.language ?? 'gu');
  const [guestName, setGuestName] = useState<string>(initialFromUrl.guestName ?? '');
  const [honorificPrefix, setHonorificPrefix] = useState<string>(
    initialFromUrl.honorificPrefix ?? ''
  );
  const [partyScope, setPartyScope] = useState<PartyScope>(
    initialFromUrl.partyScope ?? 'family'
  );
  const [dayScope, setDayScope] = useState<DayScope>(initialFromUrl.dayScope ?? 'all');
  const [selectedEvents, setSelectedEvents] = useState<FunctionKey[]>(
    initialFromUrl.selectedEvents ?? DEFAULT_SELECTED_EVENTS
  );
  const [personalNote, setPersonalNote] = useState<string>(
    initialFromUrl.personalNote ?? ''
  );

  const [isGuestView, setIsGuestView] = useState<boolean>(
    Boolean(initialFromUrl.isGuestView)
  );
  const [cardViewMode, setCardViewMode] = useState<CardViewMode>('all');

  const [showHostSettings, setShowHostSettings] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    saveGuestsToStorage(guests);
  }, [guests]);

  useEffect(() => {
    saveHostPreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    const syncRoute = () => {
      setIsQuickShare(isQuickRoute());
      setIsPreparations(isPreparationsRoute());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openQuickShareTab = () => {
    const url = new URL(window.location.href);
    if (/\/(preparations|pujapa)\/?$/i.test(url.pathname)) {
      url.pathname = url.pathname.replace(/\/(preparations|pujapa)\/?$/i, '/');
    }
    url.search = '?mode=quick';
    url.hash = '';
    window.history.pushState({}, '', url.toString());
    setIsPreparations(false);
    setIsQuickShare(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPreparationsTab = () => {
    const url = new URL(window.location.href);
    if (/\/quick\/?$/i.test(url.pathname)) {
      url.pathname = url.pathname.replace(/\/quick\/?$/i, '/');
    }
    url.search = '?mode=preparations';
    url.hash = '';
    window.history.pushState({}, '', url.toString());
    setIsQuickShare(false);
    setIsGuestView(false);
    setIsPreparations(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStudioFromQuick = () => {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    if (/\/(quick|preparations|pujapa)\/?$/i.test(url.pathname)) {
      url.pathname = url.pathname.replace(/\/(quick|preparations|pujapa)\/?$/i, '/');
    }
    window.history.pushState({}, '', url.toString());
    setIsQuickShare(false);
    setIsPreparations(false);
    setIsGuestView(false);
  };

  const isGu = language === 'gu';
  const allFunctions = useMemo(() => getAllFunctions(prefs), [prefs]);
  const invitedFunctions = useMemo(
    () => getInvitedFunctions(dayScope, selectedEvents, prefs),
    [dayScope, selectedEvents, prefs]
  );

  const showToast = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(null), 2600);
  };

  const toggleCustomEvent = (key: FunctionKey) => {
    setDayScope('custom');
    setSelectedEvents((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      await exportKankotriPdf({
        guestName,
        honorificPrefix,
        partyScope,
        dayScope,
        invitedFunctions,
        language,
        personalNote,
        prefs,
      });
      showToast(
        isGu
          ? '૩ પાનાની PDF કંકોત્રી ડાઉનલોડ થઈ ગઈ છે'
          : '3-page PDF Kankotri downloaded'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyShareLink = async () => {
    const url = buildShareableInviteUrl({
      guestName,
      honorificPrefix,
      partyScope,
      dayScope,
      selectedEvents,
      language,
      personalNote,
    });
    await navigator.clipboard.writeText(url);
    showToast(isGu ? 'વ્યક્તિગત આમંત્રણ લિંક કોપી થઈ ગઈ' : 'Personalized invite link copied');
  };

  const handleCopyWhatsApp = async () => {
    const url = buildShareableInviteUrl({
      guestName,
      honorificPrefix,
      partyScope,
      dayScope,
      selectedEvents,
      language,
      personalNote,
    });
    const msg = buildWhatsAppMessage(
      guestName,
      honorificPrefix,
      partyScope,
      dayScope,
      invitedFunctions,
      language,
      url,
      prefs
    );
    await navigator.clipboard.writeText(msg);
    showToast(isGu ? 'WhatsApp સંદેશ કોપી થઈ ગયો' : 'WhatsApp message copied to clipboard');
  };

  const handleSaveCurrentGuest = () => {
    const trimmed = guestName.trim();
    if (!trimmed) {
      showToast(
        isGu ? 'સાચવવા માટે કૃપા કરીને મહેમાનનું નામ લખો' : 'Enter a guest name first to save'
      );
      return;
    }
    const newGuest: GuestInvite = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      guestName: trimmed,
      honorificPrefix: honorificPrefix.trim(),
      partyScope,
      dayScope,
      selectedEvents,
      language,
      personalNote: personalNote.trim(),
      createdAt: Date.now(),
    };
    setGuests((prev) => [newGuest, ...prev]);
    showToast(
      isGu ? `"${trimmed}" મહેમાન યાદીમાં ઉમેરાયા` : `Saved "${trimmed}" to guest list`
    );
  };

  const handlePreviewSavedGuest = (g: GuestInvite) => {
    setGuestName(g.guestName);
    setHonorificPrefix(g.honorificPrefix);
    setPartyScope(g.partyScope);
    setDayScope(g.dayScope);
    if (g.selectedEvents.length > 0) {
      setSelectedEvents(g.selectedEvents);
    }
    setLanguage(g.language);
    setPersonalNote(g.personalNote || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    KANKOTRI_DATA.venue.mapsQuery
  )}`;

  // -------------------------------------------------------------------------
  // WEDDING PREPARATIONS — PUJAPA CHECKLIST (?mode=preparations | /preparations)
  // -------------------------------------------------------------------------
  if (isPreparations) {
    return (
      <PujapaChecklistView
        language={language}
        onChangeLanguage={setLanguage}
        onBackToStudio={openStudioFromQuick}
        onOpenQuickShare={openQuickShareTab}
      />
    );
  }

  // -------------------------------------------------------------------------
  // ELDER-FRIENDLY QUICK SHARE MODE (?mode=quick | #/quick | /quick)
  // -------------------------------------------------------------------------
  if (isQuickShare) {
    return (
      <QuickShareView
        prefs={prefs}
        initialLang={language}
        onOpenStudio={openStudioFromQuick}
      />
    );
  }

  // -------------------------------------------------------------------------
  // GUEST VIEW MODE (opened via personalized ?to=... link or "Preview as Guest")
  // -------------------------------------------------------------------------
  if (isGuestView) {
    const displayFullGuest = [honorificPrefix.trim(), guestName.trim()]
      .filter(Boolean)
      .join(' ');

    return (
      <div className="min-h-screen bg-[#F4ECE0] text-[#291C1E]">
        <header className="no-print border-b border-[#D9C7AC] bg-[#FBF6EE]/90 backdrop-blur-sm">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
            <span className="font-en-display text-xl font-bold text-[#7B1E2B] whitespace-nowrap shrink-0">
              Shyam &amp; Nilakshi
            </span>

            <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#5E4347]">
              <a href="#guest-page-1" className="hover:text-[#B0243C] whitespace-nowrap shrink-0">
                {isGu ? '૧ · ગણપતિજી' : 'Page 1 · Cover'}
              </a>
              <a href="#guest-page-2" className="hover:text-[#B0243C] whitespace-nowrap shrink-0">
                {isGu ? '૨ · નિમંત્રણ' : 'Page 2 · Invite'}
              </a>
              <a href="#guest-page-3" className="hover:text-[#B0243C] whitespace-nowrap shrink-0">
                {isGu ? '૩ · પ્રસંગો' : 'Page 3 · Ceremonies'}
              </a>
              <a href="#guest-venue" className="hover:text-[#B0243C] whitespace-nowrap shrink-0">
                {isGu ? 'સ્થળ' : 'Venue'}
              </a>
            </nav>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#B0243C] hover:bg-[#931B30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4 shrink-0" />
              <span>
                {isExporting
                  ? isGu
                    ? 'PDF બને છે...'
                    : 'Creating PDF...'
                  : isGu
                  ? '૩ પાનાની PDF ડાઉનલોડ'
                  : 'Download 3-Page PDF'}
              </span>
            </button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
          {/* Guest Toolbar: Language Toggle & Host Return */}
          <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-[#D9C7AC]">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#8B6A2A] font-medium">
                {isGu ? 'શુભ લગ્નોત્સવ · જૂનાગઢ' : 'Shubh Lagnotsav · Junagadh'}
              </p>
              <h1
                className={`text-xl sm:text-2xl font-bold text-[#7B1E2B] mt-0.5 ${
                  isGu ? 'font-gu-display' : 'font-en-display'
                }`}
              >
                {displayFullGuest
                  ? isGu
                    ? `પ્રતિ ${displayFullGuest} ને ભાવભર્યું નિમંત્રણ`
                    : `Personal Invitation for ${displayFullGuest}`
                  : isGu
                  ? 'ભાવભર્યું લગ્ન નિમંત્રણ'
                  : 'Wedding Invitation'}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div
                className="inline-flex border border-[#D4C0A1] bg-white/70 p-0.5"
                role="group"
                aria-label="Language toggle"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('gu')}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    language === 'gu'
                      ? 'bg-[#B0243C] text-white'
                      : 'text-[#5E4347] hover:text-[#291C1E]'
                  }`}
                >
                  ગુજરાતી
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    language === 'en'
                      ? 'bg-[#B0243C] text-white'
                      : 'text-[#5E4347] hover:text-[#291C1E]'
                  }`}
                >
                  English
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsGuestView(false)}
                className="px-3 py-2 text-xs font-medium text-[#5E4347] border border-[#D4C0A1] bg-white/60 hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                {isGu ? 'કાર્ડ એડિટર ખોલો' : 'Host Studio'}
              </button>
            </div>
          </div>

          <div className="space-y-10">
            <section id="guest-page-1" className="max-w-2xl mx-auto">
              <p className="no-print text-xs font-semibold uppercase tracking-[0.16em] text-[#7B1E2B]/80 mb-2">
                {isGu ? 'પાનું ૧ · ગણપતિજી મુખ્ય પાનું' : 'Page 1 · Ganpati Ji Front Cover'}
              </p>
              <KankotriCardStage
                guestName={guestName}
                honorificPrefix={honorificPrefix}
                partyScope={partyScope}
                dayScope={dayScope}
                invitedFunctions={invitedFunctions}
                language={language}
                personalNote={personalNote}
                prefs={prefs}
                viewMode="page1"
              />
            </section>

            <section id="guest-page-2" className="max-w-2xl mx-auto">
              <p className="no-print text-xs font-semibold uppercase tracking-[0.16em] text-[#7B1E2B]/80 mb-2">
                {isGu ? 'પાનું ૨ · વ્યક્તિગત નિમંત્રણ વિગત' : 'Page 2 · Personal Invitation Details'}
              </p>
              <KankotriCardStage
                guestName={guestName}
                honorificPrefix={honorificPrefix}
                partyScope={partyScope}
                dayScope={dayScope}
                invitedFunctions={invitedFunctions}
                language={language}
                personalNote={personalNote}
                prefs={prefs}
                viewMode="page2"
              />
            </section>

            <section id="guest-page-3" className="max-w-2xl mx-auto">
              <p className="no-print text-xs font-semibold uppercase tracking-[0.16em] text-[#7B1E2B]/80 mb-2">
                {isGu
                  ? 'પાનું ૩ · હલ્દી, લગ્ન પ્રસંગો અને સ્થળ'
                  : 'Page 3 · Haldi, Marriage Ceremonies & Venue'}
              </p>
              <KankotriCardStage
                guestName={guestName}
                honorificPrefix={honorificPrefix}
                partyScope={partyScope}
                dayScope={dayScope}
                invitedFunctions={invitedFunctions}
                language={language}
                personalNote={personalNote}
                prefs={prefs}
                viewMode="page3"
              />
            </section>

            {/* Quick Guest Utility Strip: Maps, Calendar & Contact */}
            <section
              id="guest-venue"
              className="no-print max-w-3xl mx-auto border border-[#D9C7AC] bg-white/75 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border border-[#D4C0A1] bg-[#FBF8F2] hover:bg-[#F5EBDC] px-4 py-3 text-sm font-medium text-[#7B1E2B] transition-colors"
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{isGu ? 'ગૂગલ મેપ્સ પર સ્થળ જુઓ' : 'Open Venue in Maps'}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
              </a>

              <button
                type="button"
                onClick={() => downloadCalendarIcs(invitedFunctions, displayFullGuest)}
                className="flex items-center justify-center gap-2 border border-[#D4C0A1] bg-[#FBF8F2] hover:bg-[#F5EBDC] px-4 py-3 text-sm font-medium text-[#7B1E2B] transition-colors cursor-pointer"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>{isGu ? 'કેલેન્ડરમાં ઉમેરો (.ics)' : 'Add to Calendar'}</span>
              </button>

              <a
                href={`tel:+91${KANKOTRI_DATA.host.phone_raw}`}
                className="flex items-center justify-center gap-2 border border-[#D4C0A1] bg-[#FBF8F2] hover:bg-[#F5EBDC] px-4 py-3 text-sm font-medium text-[#7B1E2B] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{isGu ? KANKOTRI_DATA.host.phone_gu : KANKOTRI_DATA.host.phone}</span>
              </a>
            </section>
          </div>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // HOST PERSONALIZATION STUDIO (Default View)
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F4ECE0] text-[#291C1E]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="no-print border-b border-[#D9C7AC] bg-[#FBF6EE]/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#studio"
            className="font-en-display text-xl sm:text-2xl font-bold tracking-tight text-[#7B1E2B] whitespace-nowrap shrink-0"
          >
            Shyam &amp; Nilakshi
          </a>

          {/* Zone 2: Clean Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#5E4347]">
            <a href="#studio" className="hover:text-[#B0243C] transition-colors whitespace-nowrap shrink-0">
              {isGu ? 'કંકોત્રી સ્ટુડિયો' : 'Card Studio'}
            </a>
            <a href="#schedule-summary" className="hover:text-[#B0243C] transition-colors whitespace-nowrap shrink-0">
              {isGu ? 'પ્રસંગો' : 'Schedule'}
            </a>
            <a href="#guest-list" className="hover:text-[#B0243C] transition-colors whitespace-nowrap shrink-0">
              {isGu ? 'મહેમાન યાદી' : 'Guest List'}
            </a>
            <a href="#venue-details" className="hover:text-[#B0243C] transition-colors whitespace-nowrap shrink-0">
              {isGu ? 'સ્થળ અને પરિવાર' : 'Venue & Family'}
            </a>
            <button
              type="button"
              onClick={openPreparationsTab}
              className="inline-flex items-center gap-1.5 text-[#7B1E2B] font-semibold hover:text-[#B0243C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>{isGu ? 'તૈયારીઓ' : 'Preparations'}</span>
            </button>
            <button
              type="button"
              onClick={openQuickShareTab}
              className="inline-flex items-center gap-1.5 text-[#15803D] font-semibold hover:text-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{isGu ? 'સરળ WhatsApp શેર' : 'Quick Send'}</span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#B0243C] hover:bg-[#931B30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4 shrink-0" />
              <span>
                {isExporting
                  ? isGu
                    ? 'PDF બને છે...'
                    : 'Creating PDF...'
                  : isGu
                  ? '૩ પાનાની PDF ડાઉનલોડ'
                  : 'Download 3-Page PDF'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="studio" className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {/* Studio Intro & Language / View Toolbar */}
        <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#D9C7AC]">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8B6A2A] font-medium">
              {isGu
                ? 'સંવત ૨૦૮૩ · તા. ૧૫ અને ૧૬ જાન્યુઆરી, ૨૦૨૭ · જૂનાગઢ'
                : 'Samvat 2083 · 15 & 16 January 2027 · Junagadh'}
            </p>
            <h1
              className={`mt-1.5 text-3xl sm:text-4xl font-bold text-[#7B1E2B] text-balance ${
                isGu ? 'font-gu-display' : 'font-en-display'
              }`}
            >
              {isGu
                ? 'શુભ લગ્નોત્સવ — વ્યક્તિગત ડિજિટલ કંકોત્રી'
                : 'Personalized Wedding Kankotri Studio'}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#4A2D32] leading-relaxed">
              {isGu
                ? 'દરેક મહેમાન માટે તેમનું નામ, આમંત્રણ પ્રકાર (એક વ્યક્તિ, યુગલ કે સહકુટુંબ), આમંત્રિત દિવસો (૧૫/૧૬ જાન્યુઆરી કે બધા) અને ગુજરાતી અથવા અંગ્રેજી ભાષા પસંદ કરીને તરત જ કાર્ડ ડાઉનલોડ કે શેર કરો.'
                : 'Personalize each invitation with the guest’s name on the card, attendance scope (1 person, couple, or full family), specific days or all events, and Gujarati or English format.'}
            </p>
          </div>

          {/* Language Toggle & Guest Preview */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              className="inline-flex border border-[#D4C0A1] bg-white/80 p-1"
              role="group"
              aria-label="Choose invitation language"
            >
              <button
                type="button"
                onClick={() => setLanguage('gu')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'gu'
                    ? 'bg-[#B0243C] text-white'
                    : 'text-[#5E4347] hover:text-[#291C1E]'
                }`}
              >
                ગુજરાતી (Gujarati)
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#B0243C] text-white'
                    : 'text-[#5E4347] hover:text-[#291C1E]'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsGuestView(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#7B1E2B] border border-[#D4C0A1] bg-white/80 hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>{isGu ? 'મહેમાન વ્યૂ જુઓ' : 'Preview Guest View'}</span>
            </button>

            <button
              type="button"
              onClick={openPreparationsTab}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#7B1E2B] border border-[#B08A3E] bg-[#FBF3E4] hover:bg-[#F5E7CE] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>{isGu ? 'લગ્ન તૈયારીઓ · પૂજાપા' : 'Preparations · Pujapa'}</span>
            </button>

            <button
              type="button"
              onClick={openQuickShareTab}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{isGu ? 'સરળ WhatsApp શેર' : 'Quick WhatsApp Tab'}</span>
            </button>
          </div>
        </div>

        {/* Transient Action Feedback */}
        {feedbackBanner && (
          <div
            role="status"
            className="no-print mt-5 flex items-center gap-2 border border-[#B08A3E] bg-[#FBF3E4] px-4 py-2.5 text-sm font-medium text-[#7B1E2B]"
          >
            <Check className="w-4 h-4 shrink-0 text-[#1E6B43]" />
            <span>{feedbackBanner}</span>
          </div>
        )}

        {/* Two-Column Studio Workspace */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Personalization Controls */}
          <aside className="no-print lg:col-span-5 bg-white/80 border border-[#D9C7AC] p-5 sm:p-6 space-y-6">
            <div>
              <h2
                className={`text-lg font-bold text-[#7B1E2B] ${
                  isGu ? 'font-gu-display text-xl' : 'font-en-display text-2xl'
                }`}
              >
                {isGu ? '૧. મહેમાનની વિગત' : '1. Guest Personalization'}
              </h2>
              <p className="text-xs text-[#5E4347] mt-0.5">
                {isGu
                  ? 'અહીં લખેલું નામ સીધું કંકોત્રીના કવર, નિમંત્રણ પાના અને PDF માં છપાશે.'
                  : 'Appears directly on Page 1 cover, Page 2 "To" box, and the 3-page PDF export.'}
              </p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4">
                  <label
                    htmlFor="prefix-select"
                    className="block text-xs font-semibold text-[#4A2D32] mb-1"
                  >
                    {isGu ? 'માનવાચક' : 'Title'}
                  </label>
                  <select
                    id="prefix-select"
                    value={honorificPrefix}
                    onChange={(e) => setHonorificPrefix(e.target.value)}
                    className="w-full min-h-[42px] bg-[#FBF8F2] border border-[#D4C0A1] px-2.5 py-2 text-sm text-[#291C1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
                  >
                    <option value="">{isGu ? 'કોઈ નહીં' : 'None'}</option>
                    <option value="શ્રી">શ્રી (Shri)</option>
                    <option value="શ્રીમતી">શ્રીમતી (Smt.)</option>
                    <option value="અ.સો.">અ.સો. (A.So.)</option>
                    <option value="Shri">Shri</option>
                    <option value="Smt.">Smt.</option>
                    <option value="Mr.">Mr.</option>
                    <option value="Mrs.">Mrs.</option>
                    <option value="Mr. & Mrs.">Mr. &amp; Mrs.</option>
                    <option value="Dr.">Dr.</option>
                  </select>
                </div>

                <div className="sm:col-span-8">
                  <label
                    htmlFor="guest-name-input"
                    className="block text-xs font-semibold text-[#4A2D32] mb-1"
                  >
                    {isGu ? 'મહેમાનનું નામ' : 'Guest / Family Name'}
                  </label>
                  <input
                    id="guest-name-input"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={
                      isGu
                        ? 'દા.ત. રમેશભાઈ પટેલ'
                        : 'e.g. Rameshbhai Patel'
                    }
                    className="w-full min-h-[42px] bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-2 text-sm text-[#291C1E] placeholder:text-[#8E7679] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
                  />
                </div>
              </div>

              <div className="mt-3">
                <label
                  htmlFor="personal-note-input"
                  className="block text-xs font-semibold text-[#4A2D32] mb-1"
                >
                  {isGu ? 'વધારાનો અંગત સંદેશ (વૈકલ્પિક)' : 'Optional Personal Note'}
                </label>
                <input
                  id="personal-note-input"
                  type="text"
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                  placeholder={
                    isGu
                      ? 'દા.ત. ખાસ આગ્રહભર્યું નિમંત્રણ — જરૂર પધારશો'
                      : 'e.g. Looking forward to celebrating together!'
                  }
                  className="w-full min-h-[40px] bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-2 text-sm text-[#291C1E] placeholder:text-[#8E7679] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
                />
              </div>
            </div>

            {/* 2. Party Scope */}
            <div className="pt-5 border-t border-[#EADCCB]">
              <h2
                className={`text-lg font-bold text-[#7B1E2B] ${
                  isGu ? 'font-gu-display text-xl' : 'font-en-display text-2xl'
                }`}
              >
                {isGu ? '૨. કોને આમંત્રણ છે?' : '2. Who Is Invited?'}
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'single' as PartyScope,
                    icon: User,
                    gu: '૧ વ્યક્તિ',
                    subGu: 'આપશ્રી',
                    en: '1 Person',
                    subEn: 'Individual',
                  },
                  {
                    id: 'couple' as PartyScope,
                    icon: Users,
                    gu: '૨ વ્યક્તિ',
                    subGu: 'આપ બંને',
                    en: 'Couple (2)',
                    subEn: 'Both of you',
                  },
                  {
                    id: 'family' as PartyScope,
                    icon: UsersRound,
                    gu: 'સહકુટુંબ',
                    subGu: 'પૂરો પરિવાર',
                    en: 'Full Family',
                    subEn: 'Sahakutumb',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = partyScope === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPartyScope(opt.id)}
                      className={`p-3 border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#B0243C] bg-[#B0243C] text-white'
                          : 'border-[#D4C0A1] bg-[#FBF8F2] text-[#291C1E] hover:bg-[#F5EBDC]'
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1.5" />
                      <div className="text-xs sm:text-sm font-semibold leading-tight">
                        {isGu ? opt.gu : opt.en}
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-white/85' : 'text-[#5E4347]'
                        }`}
                      >
                        {isGu ? opt.subGu : opt.subEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Invited Days & Events */}
            <div className="pt-5 border-t border-[#EADCCB]">
              <h2
                className={`text-lg font-bold text-[#7B1E2B] ${
                  isGu ? 'font-gu-display text-xl' : 'font-en-display text-2xl'
                }`}
              >
                {isGu ? '૩. આમંત્રિત દિવસો અને પ્રસંગો' : '3. Invited Days & Ceremonies'}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  {
                    id: 'all' as DayScope,
                    gu: 'બંને દિવસ (૧૫ અને ૧૬)',
                    en: 'All Days (15 & 16 Jan)',
                  },
                  {
                    id: 'day15' as DayScope,
                    gu: 'માત્ર ૧૫ જાન્યુ. (હલ્દી, રાસ)',
                    en: '15 Jan Only (Haldi & Raas)',
                  },
                  {
                    id: 'day16' as DayScope,
                    gu: 'માત્ર ૧૬ જાન્યુ. (લગ્ન, ભોજન)',
                    en: '16 Jan Only (Wedding)',
                  },
                  {
                    id: 'custom' as DayScope,
                    gu: 'પસંદગીના પ્રસંગો',
                    en: 'Custom Events',
                  },
                ].map((opt) => {
                  const active = dayScope === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDayScope(opt.id)}
                      className={`px-3 py-2.5 border text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#B0243C] bg-[#B0243C] text-white'
                          : 'border-[#D4C0A1] bg-[#FBF8F2] text-[#291C1E] hover:bg-[#F5EBDC]'
                      }`}
                    >
                      {isGu ? opt.gu : opt.en}
                    </button>
                  );
                })}
              </div>

              {/* Individual Event Checkboxes */}
              <div className="mt-3 border border-[#E5D5BE] bg-[#FBF8F2] p-3 space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-[#5E4347] font-semibold">
                  {isGu
                    ? 'કાર્ડ પર દેખાતા પ્રસંગો (કસ્ટમ પસંદગી માટે ક્લિક કરો)'
                    : 'Ceremonies Included on Card'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {allFunctions.map((fn) => {
                    const checked = invitedFunctions.some((f) => f.key === fn.key);
                    return (
                      <label
                        key={fn.key}
                        className="flex items-start gap-2 text-xs text-[#291C1E] py-1 cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCustomEvent(fn.key)}
                          className="mt-0.5 accent-[#B0243C]"
                        />
                        <span>
                          <span className="font-semibold">
                            {isGu ? fn.gu : fn.en}
                          </span>
                          <span className="block text-[11px] text-[#5E4347] tabular-nums">
                            {isGu ? `${fn.date_gu} · ${fn.time_gu}` : `${fn.date_en} · ${fn.time_en}`}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 4. Export & Share Actions */}
            <div className="pt-5 border-t border-[#EADCCB] space-y-3">
              <div className="border border-[#E5D5BE] bg-[#FBF8F2] px-3 py-2.5 text-xs text-[#4A2D32]">
                <p className="font-semibold text-[#7B1E2B]">
                  {isGu ? '૩ પાનાની PDF કંકોત્રી (WhatsApp અને પ્રિન્ટ માટે)' : '3-Page Kankotri PDF (Print & WhatsApp Ready)'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5E4347]">
                  {isGu
                    ? 'પાનું ૧: ગણપતિજી કવર · પાનું ૨: વ્યક્તિગત નિમંત્રણ · પાનું ૩: હલ્દી, લગ્ન અને સ્થળ'
                    : 'Page 1: Ganpati Ji Cover · Page 2: Invitation Details · Page 3: Haldi, Marriage & Venue'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={isExporting}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 bg-[#B0243C] hover:bg-[#931B30] text-white text-sm font-medium px-4 py-2 transition-colors cursor-pointer"
                >
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>
                    {isExporting
                      ? isGu
                        ? 'PDF બને છે...'
                        : 'Creating PDF...'
                      : isGu
                      ? '૩ પાનાની PDF ડાઉનલોડ'
                      : 'Download 3-Page PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveCurrentGuest}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 border border-[#B0243C] text-[#B0243C] hover:bg-[#B0243C]/8 text-sm font-medium px-4 py-2 transition-colors cursor-pointer"
                >
                  <BookmarkPlus className="w-4 h-4 shrink-0" />
                  <span>{isGu ? 'યાદીમાં સાચવો' : 'Save to Guest List'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="min-h-[40px] inline-flex items-center justify-center gap-2 border border-[#D4C0A1] bg-[#FBF8F2] hover:bg-[#F5EBDC] text-[#291C1E] text-xs sm:text-sm font-medium px-3 py-2 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>{isGu ? 'આમંત્રણ લિંક કોપી' : 'Copy Invite Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="min-h-[40px] inline-flex items-center justify-center gap-2 border border-[#D4C0A1] bg-[#FBF8F2] hover:bg-[#F5EBDC] text-[#291C1E] text-xs sm:text-sm font-medium px-3 py-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{isGu ? 'WhatsApp સંદેશ કોપી' : 'Copy WhatsApp Text'}</span>
                </button>
              </div>
            </div>

            {/* Collapsible Editorial & Family Adjustments (addresses JSON flags) */}
            <div className="pt-4 border-t border-[#EADCCB]">
              <button
                type="button"
                onClick={() => setShowHostSettings((s) => !s)}
                className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#5E4347] hover:text-[#7B1E2B] py-1 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>
                    {isGu
                      ? 'કાર્ડ અને પ્રસંગ સુધારા (હોસ્ટ સેટિંગ્સ)'
                      : 'Card & Family Preferences'}
                  </span>
                </span>
                {showHostSettings ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              {showHostSettings && (
                <div className="mt-3 space-y-3 bg-[#FBF8F2] border border-[#E5D5BE] p-3.5 text-xs text-[#291C1E]">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.includeGroomFather}
                      onChange={(e) =>
                        setPrefs((p) => ({
                          ...p,
                          includeGroomFather: e.target.checked,
                        }))
                      }
                      className="mt-0.5 accent-[#B0243C]"
                    />
                    <span>
                      {isGu
                        ? 'વરરાજાના પિતાનું નામ (શ્રી દિપકભાઈ ચંદ્રાભાઈ કાછડિયા) લખાણમાં દર્શાવો'
                        : "Include groom's father's name (Shri Dipakbhai Chandrabhai Kachhadiya) in paragraph"}
                    </span>
                  </label>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.includeHaldiFunction}
                      onChange={(e) =>
                        setPrefs((p) => ({
                          ...p,
                          includeHaldiFunction: e.target.checked,
                        }))
                      }
                      className="mt-0.5 accent-[#B0243C]"
                    />
                    <span>
                      {isGu
                        ? '૧૫ જાન્યુ. સાંજે ૫-૩૦ નો હલ્દી / મંડપ રોપણ પ્રસંગ સામેલ કરો'
                        : 'Include 15 Jan (5:30 PM) Haldi & Mandap Ropan ceremony'}
                    </span>
                  </label>

                  {prefs.includeHaldiFunction && (
                    <div className="grid grid-cols-2 gap-2 pl-5">
                      <input
                        type="text"
                        value={isGu ? prefs.haldiNameGu : prefs.haldiNameEn}
                        onChange={(e) =>
                          setPrefs((p) =>
                            isGu
                              ? { ...p, haldiNameGu: e.target.value }
                              : { ...p, haldiNameEn: e.target.value }
                          )
                        }
                        aria-label="Haldi ceremony title"
                        className="bg-white border border-[#D4C0A1] px-2 py-1 text-xs"
                      />
                      <input
                        type="text"
                        value={isGu ? prefs.haldiTimeGu : prefs.haldiTimeEn}
                        onChange={(e) =>
                          setPrefs((p) =>
                            isGu
                              ? { ...p, haldiTimeGu: e.target.value }
                              : { ...p, haldiTimeEn: e.target.value }
                          )
                        }
                        aria-label="Haldi ceremony time"
                        className="bg-white border border-[#D4C0A1] px-2 py-1 text-xs"
                      />
                    </div>
                  )}

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.useStandardMangalikSpelling}
                      onChange={(e) =>
                        setPrefs((p) => ({
                          ...p,
                          useStandardMangalikSpelling: e.target.checked,
                        }))
                      }
                      className="mt-0.5 accent-[#B0243C]"
                    />
                    <span>
                      {isGu
                        ? 'શુદ્ધ જોડણી "માંગલિક પ્રસંગો" વાપરો (મુદ્રિત "માંગલીક" ને બદલે)'
                        : 'Use standard Gujarati spelling "માંગલિક" (instead of printed "માંગલીક")'}
                    </span>
                  </label>

                  <div>
                    <label
                      htmlFor="cover-date-input"
                      className="block text-[11px] font-semibold text-[#5E4347] mb-1"
                    >
                      {isGu
                        ? 'કવર પાનાની તારીખ (૧૬ જાન્યુ. શનિવાર સુધારેલ)'
                        : 'Cover Page Date Line (corrected to 16 Jan Saturday)'}
                    </label>
                    <input
                      id="cover-date-input"
                      type="text"
                      value={isGu ? prefs.coverDateGu : prefs.coverDateEn}
                      onChange={(e) =>
                        setPrefs((p) =>
                          isGu
                            ? { ...p, coverDateGu: e.target.value }
                            : { ...p, coverDateEn: e.target.value }
                        )
                      }
                      className="w-full bg-white border border-[#D4C0A1] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* RIGHT: Live Kankotri Preview Stage */}
          <div className="lg:col-span-7 space-y-5">
            {/* Stage View Tabs */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex flex-wrap border border-[#D4C0A1] bg-white/80 p-1"
                role="tablist"
                aria-label="Card preview pages"
              >
                {[
                  { id: 'all' as const, gu: 'બધા ૩ પાનાં', en: 'All 3 Pages' },
                  { id: 'page1' as const, gu: 'પાનું ૧ · ગણપતિજી', en: 'Page 1 · Cover' },
                  { id: 'page2' as const, gu: 'પાનું ૨ · નિમંત્રણ', en: 'Page 2 · Invitation' },
                  { id: 'page3' as const, gu: 'પાનું ૩ · પ્રસંગો', en: 'Page 3 · Ceremonies' },
                  { id: 'original' as const, gu: 'મૂળ સંદર્ભ', en: 'Reference Art' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={cardViewMode === tab.id}
                    onClick={() => setCardViewMode(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      cardViewMode === tab.id
                        ? 'bg-[#7B1E2B] text-white'
                        : 'text-[#5E4347] hover:text-[#291C1E]'
                    }`}
                  >
                    {isGu ? tab.gu : tab.en}
                  </button>
                ))}
              </div>

              <span className="text-xs text-[#5E4347] tabular-nums">
                {invitedFunctions.length}{' '}
                {isGu ? 'પ્રસંગો સામેલ છે' : 'ceremonies shown'}
              </span>
            </div>

            <KankotriCardStage
              guestName={guestName}
              honorificPrefix={honorificPrefix}
              partyScope={partyScope}
              dayScope={dayScope}
              invitedFunctions={invitedFunctions}
              language={language}
              personalNote={personalNote}
              prefs={prefs}
              viewMode={cardViewMode}
            />
          </div>
        </div>

        {/* Multi-Guest List & Batch Generator */}
        <GuestListManager
          guests={guests}
          uiLang={language}
          prefs={prefs}
          onAddGuests={(newOnes) => {
            setGuests((prev) => [...newOnes, ...prev]);
            showToast(
              isGu
                ? `${newOnes.length} મહેમાનો યાદીમાં ઉમેરાયા`
                : `Added ${newOnes.length} guest(s) to list`
            );
          }}
          onRemoveGuest={(id) => setGuests((prev) => prev.filter((g) => g.id !== id))}
          onPreviewGuest={handlePreviewSavedGuest}
          defaultPartyScope={partyScope}
          defaultDayScope={dayScope}
          defaultSelectedEvents={selectedEvents}
          defaultCardLang={language}
        />

        {/* Complete 2-Day Schedule Reference & Venue Details */}
        <section
          id="schedule-summary"
          className="border-t border-[#D9C7AC] pt-12 mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-7">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8B6A2A] font-medium">
              {isGu ? 'સંપૂર્ણ કાર્યક્રમ' : 'Two-Day Celebration Schedule'}
            </p>
            <h2
              className={`mt-1 text-2xl sm:text-3xl font-bold text-[#7B1E2B] mb-6 ${
                isGu ? 'font-gu-display' : 'font-en-display'
              }`}
            >
              {isGu ? '૧૫ અને ૧૬ જાન્યુઆરી, ૨૦૨૭ ના પ્રસંગો' : 'January 15 & 16, 2027 Itinerary'}
            </h2>

            <div className="divide-y divide-[#D9C7AC] border-y border-[#D9C7AC] bg-white/60">
              {allFunctions.map((fn) => (
                <div
                  key={fn.key}
                  className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <h3
                      className={`text-base font-bold text-[#B0243C] ${
                        isGu ? 'font-gu-display' : 'font-en-display text-lg'
                      }`}
                    >
                      {isGu ? fn.gu : `${fn.en} — ${fn.subtitle_en}`}
                    </h3>
                    <p className="text-xs text-[#5E4347]">
                      {isGu ? `${fn.date_gu} · ${fn.weekday_gu}` : `${fn.date_en} · ${fn.weekday_en}`}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#7B1E2B] tabular-nums shrink-0">
                    {isGu ? fn.time_gu : fn.time_en}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div id="venue-details" className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#8B6A2A] font-medium">
                {isGu ? 'સ્થળ અને સંપર્ક' : 'Venue & Family Host'}
              </p>
              <h2
                className={`mt-1 text-2xl sm:text-3xl font-bold text-[#7B1E2B] mb-4 ${
                  isGu ? 'font-gu-display' : 'font-en-display'
                }`}
              >
                {isGu ? KANKOTRI_DATA.venue.name_gu : KANKOTRI_DATA.venue.name_en}
              </h2>
              <p className="text-sm text-[#4A2D32]">
                {isGu ? KANKOTRI_DATA.venue.area_gu : `${KANKOTRI_DATA.venue.area_en}, ${KANKOTRI_DATA.venue.city_en}`}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#D4C0A1] bg-white/80 hover:bg-white px-4 py-2.5 text-sm font-medium text-[#7B1E2B] transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  <span>{isGu ? 'ગૂગલ મેપ્સ ખોલો' : 'Directions on Google Maps'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => downloadCalendarIcs(invitedFunctions, guestName)}
                  className="inline-flex items-center gap-2 border border-[#D4C0A1] bg-white/80 hover:bg-white px-4 py-2.5 text-sm font-medium text-[#7B1E2B] transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{isGu ? 'કેલેન્ડર (.ics)' : 'Save Calendar (.ics)'}</span>
                </button>
              </div>
            </div>

            <div className="border-t border-[#D9C7AC] pt-5 text-sm space-y-2">
              <p className="font-semibold text-[#7B1E2B]">
                {isGu ? KANKOTRI_DATA.host.heading_gu : KANKOTRI_DATA.host.heading_en}
              </p>
              <p className="font-medium text-[#291C1E]">
                {isGu ? KANKOTRI_DATA.host.name_gu : KANKOTRI_DATA.host.name_en}
              </p>
              {(isGu ? KANKOTRI_DATA.host.address_gu : KANKOTRI_DATA.host.address_en).map(
                (line, idx) => (
                  <p key={idx} className="text-[#4A2D32]">
                    {line}
                  </p>
                )
              )}
              <p className="font-semibold text-[#7B1E2B] tabular-nums pt-1">
                <a href={`tel:+91${KANKOTRI_DATA.host.phone_raw}`} className="hover:underline">
                  {isGu ? KANKOTRI_DATA.host.phone_gu : KANKOTRI_DATA.host.phone}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="no-print border-t border-[#D9C7AC] mt-16 py-6 text-center text-xs text-[#5E4347]">
        <p>
          {isGu
            ? 'ચિ. શ્યામ અને ચિ. નિલાક્ષી — શુભ લગ્નોત્સવ · ૧૫–૧૬ જાન્યુઆરી, ૨૦૨૭ · જૂનાગઢ'
            : 'Shyam & Nilakshi · Shubh Lagnotsav · January 15–16, 2027 · Junagadh'}
        </p>
      </footer>
    </div>
  );
}
