import {
  DayScope,
  FunctionKey,
  GuestInvite,
  HostPreferences,
  KANKOTRI_DATA,
  Language,
  PartyScope,
  WeddingFunction,
  getDaySummaryText,
  getPartyCoverBadge,
} from '../data/kankotriData';

export interface InviteUrlParams {
  guestName: string;
  honorificPrefix: string;
  partyScope: PartyScope;
  dayScope: DayScope;
  selectedEvents: FunctionKey[];
  language: Language;
  personalNote: string;
  isGuestView: boolean;
}

const VALID_PARTIES: PartyScope[] = ['single', 'couple', 'family'];
const VALID_DAYS: DayScope[] = ['all', 'day15', 'day16', 'custom'];
const VALID_EVENTS: FunctionKey[] = [
  'mandap_haldi',
  'sagai',
  'dandiya_raas',
  'jaan_aagman',
  'hasta_melap',
  'sneh_bhojan',
];

function normalizeEventKey(raw: string): FunctionKey | null {
  const trimmed = raw.trim();
  if (trimmed === 'hodiya_raas') return 'dandiya_raas';
  return VALID_EVENTS.includes(trimmed as FunctionKey)
    ? (trimmed as FunctionKey)
    : null;
}

export function parseInviteFromUrl(search: string): Partial<InviteUrlParams> {
  const params = new URLSearchParams(search);
  const to = params.get('to') || '';
  const prefix = params.get('prefix') || '';
  const partyRaw = params.get('party') as PartyScope | null;
  const daysRaw = params.get('days') as DayScope | null;
  const eventsRaw = params.get('events') || '';
  const langRaw = params.get('lang') as Language | null;
  const note = params.get('note') || '';
  const view = params.get('view');

  const selectedEvents = eventsRaw
    .split(',')
    .map(normalizeEventKey)
    .filter((e): e is FunctionKey => e !== null);

  const hasInviteParams = Boolean(to || partyRaw || daysRaw || view === 'guest');

  return {
    guestName: to,
    honorificPrefix: prefix,
    partyScope: partyRaw && VALID_PARTIES.includes(partyRaw) ? partyRaw : undefined,
    dayScope: daysRaw && VALID_DAYS.includes(daysRaw) ? daysRaw : undefined,
    selectedEvents: selectedEvents.length > 0 ? selectedEvents : undefined,
    language: langRaw === 'gu' || langRaw === 'en' ? langRaw : undefined,
    personalNote: note,
    isGuestView: view === 'guest' || Boolean(to.trim()),
    ...(hasInviteParams ? {} : { isGuestView: false }),
  };
}

export function buildShareableInviteUrl(config: {
  guestName: string;
  honorificPrefix: string;
  partyScope: PartyScope;
  dayScope: DayScope;
  selectedEvents: FunctionKey[];
  language: Language;
  personalNote?: string;
}): string {
  const url = new URL(window.location.href);
  url.search = '';
  if (config.guestName.trim()) {
    url.searchParams.set('to', config.guestName.trim());
  }
  if (config.honorificPrefix.trim()) {
    url.searchParams.set('prefix', config.honorificPrefix.trim());
  }
  url.searchParams.set('party', config.partyScope);
  url.searchParams.set('days', config.dayScope);
  if (config.dayScope === 'custom' && config.selectedEvents.length > 0) {
    url.searchParams.set('events', config.selectedEvents.join(','));
  }
  url.searchParams.set('lang', config.language);
  if (config.personalNote?.trim()) {
    url.searchParams.set('note', config.personalNote.trim());
  }
  url.searchParams.set('view', 'guest');
  return url.toString();
}

export function buildWhatsAppMessage(
  guestName: string,
  honorificPrefix: string,
  partyScope: PartyScope,
  dayScope: DayScope,
  invitedFunctions: WeddingFunction[],
  language: Language,
  shareUrl: string,
  _prefs: HostPreferences
): string {
  const fullGuest = [honorificPrefix.trim(), guestName.trim()].filter(Boolean).join(' ');
  const badge = getPartyCoverBadge(partyScope, language);
  const daysLine = getDaySummaryText(dayScope, invitedFunctions, language);

  if (language === 'gu') {
    const greeting = fullGuest ? `પ્રતિ ${fullGuest},` : 'સ્નેહીશ્રી,';
    const eventLines = invitedFunctions
      .map((f) => `• ${f.gu} — ${f.date_gu} (${f.weekday_gu}), ${f.time_gu}`)
      .join('\n');

    return `॥ શ્રી ગણેશાય નમઃ ॥
*શુભ લગ્નોત્સવ — યિ. શ્યામ અને યિ. નિલાક્ષી*

${greeting}
${badge}

${daysLine}

*માંગલિક પ્રસંગો:*
${eventLines}

*શુભ લગ્ન સ્થળ:*
${KANKOTRI_DATA.venue.name_gu}, ${KANKOTRI_DATA.venue.area_gu}

તમારી ખાસ ડિજિટલ કંકોત્રી અહીં જુઓ:
${shareUrl}`;
  }

  const greetingEn = fullGuest ? `Dear ${fullGuest},` : 'Dear Loved Ones,';
  const eventLinesEn = invitedFunctions
    .map((f) => `• ${f.en} (${f.subtitle_en}) — ${f.date_en}, ${f.time_en}`)
    .join('\n');

  return `॥ Shree Ganeshay Namah ॥
*Shubh Vivah — Shyam & Nilakshi*

${greetingEn}
${badge}

${daysLine}

*Auspicious Functions:*
${eventLinesEn}

*Venue:*
${KANKOTRI_DATA.venue.name_en}, ${KANKOTRI_DATA.venue.area_en}

Open your personalized wedding invitation card here:
${shareUrl}`;
}

export function downloadCalendarIcs(invitedFunctions: WeddingFunction[], guestName: string) {
  const events = invitedFunctions.map((fn) => {
    const dayStr = fn.day === '15' ? '20270115' : '20270116';
    const startHourMap: Record<FunctionKey, string> = {
      mandap_haldi: '173000',
      sagai: '153000',
      dandiya_raas: '200000',
      jaan_aagman: '090000',
      hasta_melap: '113000',
      sneh_bhojan: '123000',
    };
    const endHourMap: Record<FunctionKey, string> = {
      mandap_haldi: '193000',
      sagai: '173000',
      dandiya_raas: '223000',
      jaan_aagman: '110000',
      hasta_melap: '130000',
      sneh_bhojan: '143000',
    };
    const dtStart = `${dayStr}T${startHourMap[fn.key]}`;
    const dtEnd = `${dayStr}T${endHourMap[fn.key]}`;
    return [
      'BEGIN:VEVENT',
      `UID:${fn.key}-shyam-nilakshi-2027@kankotri`,
      `DTSTAMP:20261216T000000Z`,
      `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
      `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
      `SUMMARY:${fn.en} — Shyam & Nilakshi Wedding`,
      `DESCRIPTION:Invited guest: ${guestName || 'Family & Friends'}. Venue: ${KANKOTRI_DATA.venue.name_en}, ${KANKOTRI_DATA.venue.area_en}`,
      `LOCATION:${KANKOTRI_DATA.venue.name_en}, ${KANKOTRI_DATA.venue.area_en}`,
      'END:VEVENT',
    ].join('\r\n');
  });

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shyam & Nilakshi Wedding//Kankotri//EN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Shyam-Nilakshi-Wedding-Schedule.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const STORAGE_GUESTS_KEY = 'kankotri_guest_list_v1';
const STORAGE_PREFS_KEY = 'kankotri_host_prefs_v2';

export function loadSavedGuests(): GuestInvite[] {
  try {
    const raw = localStorage.getItem(STORAGE_GUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((g) => ({
      ...g,
      selectedEvents: Array.isArray(g.selectedEvents)
        ? g.selectedEvents
            .map((ev: string) => normalizeEventKey(ev))
            .filter((ev: FunctionKey | null): ev is FunctionKey => ev !== null)
        : [],
    }));
  } catch {
    return [];
  }
}

export function saveGuestsToStorage(guests: GuestInvite[]): void {
  try {
    localStorage.setItem(STORAGE_GUESTS_KEY, JSON.stringify(guests));
  } catch {
    // ignore storage quota errors
  }
}

export function loadHostPreferences(fallback: HostPreferences): HostPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function saveHostPreferences(prefs: HostPreferences): void {
  try {
    localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}
