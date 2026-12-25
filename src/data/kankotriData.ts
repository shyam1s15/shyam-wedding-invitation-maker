export type Language = 'gu' | 'en';
export type PartyScope = 'single' | 'couple' | 'family';
export type DayScope = 'all' | 'day15' | 'day16' | 'custom';
export type FunctionKey =
  | 'mandap_haldi'
  | 'sagai'
  | 'dandiya_raas'
  | 'jaan_aagman'
  | 'hasta_melap'
  | 'sneh_bhojan';

export interface WeddingFunction {
  key: FunctionKey;
  day: '15' | '16';
  gu: string;
  en: string;
  subtitle_en: string;
  date_gu: string;
  date_en: string;
  weekday_gu: string;
  weekday_en: string;
  time_gu: string;
  time_en: string;
  featuredTop?: boolean;
}

export interface HostPreferences {
  includeGroomFather: boolean;
  includeHaldiFunction: boolean;
  haldiNameGu: string;
  haldiNameEn: string;
  haldiTimeGu: string;
  haldiTimeEn: string;
  useStandardMangalikSpelling: boolean;
  coverDateGu: string;
  coverDateEn: string;
}

export interface GuestInvite {
  id: string;
  guestName: string;
  honorificPrefix: string;
  partyScope: PartyScope;
  dayScope: DayScope;
  selectedEvents: FunctionKey[];
  language: Language;
  personalNote?: string;
  createdAt: number;
}

export const DEFAULT_HOST_PREFERENCES: HostPreferences = {
  includeGroomFather: true,
  includeHaldiFunction: true,
  haldiNameGu: 'હલ્દી અને મંડપ રોપણ',
  haldiNameEn: 'Haldi & Mandap Ropan',
  haldiTimeGu: 'સાંજે ૫-૩૦ કલાકે',
  haldiTimeEn: '5:30 PM',
  useStandardMangalikSpelling: true,
  coverDateGu: 'શુભ લગ્ન તા. ૧૬/૧/૨૦૨૭, શનિવાર',
  coverDateEn: 'Auspicious Wedding · Saturday, 16 January 2027',
};

export const KANKOTRI_DATA = {
  meta: {
    card_type: 'Gujarati wedding invitation (kankotri)',
    event_title_gu: 'શુભ લગ્નોત્સવ',
    cover_script_gu: 'મંગલ પરિણય',
    event_title_en: 'Auspicious Wedding',
    samvat_gu: 'સંવત ૨૦૮૩, પોષ સુદ-૮',
    samvat_en: 'Samvat 2083, Posh Sud 8',
    wedding_date_iso: '2027-01-16',
    wedding_weekday_gu: 'શનિવાર',
    wedding_weekday_en: 'Saturday',
  },
  invocations: [
    { gu: '॥ શ્રી ગણેશાય નમઃ ॥', en: 'Shree Ganeshay Namah' },
    { gu: '॥ શ્રી આશાપુરા માતાયે નમઃ ॥', en: 'Shree Ashapura Mataye Namah' },
    { gu: '॥ શ્રી ખોડિયાર માતાજીયે નમઃ ॥', en: 'Shree Khodiyar Matajiye Namah' },
  ],
  blessings: [
    {
      gu: '॥ સિદ્ધિ ગણેશ સદા સહાયતે, શ્રી ગોળેશ્વર મહાદેવ સહકુટુંબ પ્રસન્ન થશો — શ્રી ક્ષેત્રપાલ, વિષ્ણુ તથા ભૈરવ ॥',
      en: 'May Siddhi Ganesh always be our help. May Shree Goleshwar Mahadev be pleased with his family — Shree Kshetrapal, Vishnu and Bhairav.',
    },
    {
      gu: '॥ સત્ય તથા દયાના પ્રભાવે શુભ કાર્યનો આરંભ થાય, પાપ-તાપોથી મુક્તિ પ્રાપ્ત થાય ॥',
      en: 'By the influence of truth and compassion may this auspicious work begin, and may freedom from sin and suffering be attained.',
    },
  ],
  couple: {
    groom: {
      name_gu: 'ચિ. શ્યામ',
      name_en: 'Shyam',
      full_en: 'Shyam Kachhadiya',
      surname_gu: 'કાછડિયા',
      father_gu: 'શ્રી દિપકભાઈ ચંદ્રાભાઈ કાછડિયા',
      father_en: 'Shri Dipakbhai Chandrabhai Kachhadiya',
      mother_gu: 'અ.સો. નિકેતાબેન',
      mother_en: 'A.So. Niketaben',
      town_gu: 'જૂનાગઢ નિવાસી',
      town_en: 'of Junagadh',
    },
    bride: {
      name_gu: 'ચિ. નિલાક્ષી',
      name_en: 'Nilakshi',
      full_en: 'Nilakshi Gayan',
      surname_gu: 'ગાયન',
      father_gu: 'શ્રી અખિલભાઈ ચંદ્રાભાઈ ગાયન',
      father_en: 'Shri Akhilbhai Chandrabhai Gayan',
      mother_gu: 'અ.સો. તોરાબેન',
      mother_en: 'A.So. Toraben',
      town_gu: 'ગોળેશ્વર નિવાસી',
      town_en: 'of Goleshwar',
    },
  },
  functionsHeading: {
    gu_standard: '॥ માંગલિક પ્રસંગો ॥',
    gu_printed: '॥ માંગલીક પ્રસંગો ॥',
    en: 'Auspicious Functions',
  },
  venue: {
    heading_gu: '॥ શુભ લગ્ન સ્થળ ॥',
    heading_en: 'The Wedding Venue',
    lines_gu: ['માતુશ્રી પુરીબાઈ દોમડિયા વાડી,', 'ભુતનાથ મંદિર ફાટક, જૂનાગઢ.'],
    lines_en: ['Matushri Puribai Domadiya Wadi,', 'Bhutnath Mandir Phatak, Junagadh.'],
    name_gu: 'માતુશ્રી પુરીબાઈ દોમડિયા વાડી',
    name_en: 'Matushri Puribai Domadiya Wadi',
    area_gu: 'ભુતનાથ મંદિર ફાટક, જૂનાગઢ',
    area_en: 'Bhutnath Mandir Phatak, Junagadh',
    city_en: 'Junagadh, Gujarat, India',
    mapsQuery: 'Matushri Puribai Domadiya Wadi, Bhutnath Mandir Phatak, Junagadh, Gujarat, India',
  },
  host: {
    heading_gu: '॥ અવસરનું આંગણું ॥',
    heading_en: "The Host's Address",
    inviter_heading_gu: ':: નિમંત્રક ::',
    inviter_heading_en: 'Inviter',
    name_gu: 'શ્રી નિકેતાબેન કરશનભાઈ પટેલ',
    name_en: 'Shri Niketaben Karshanbhai Patel',
    address_gu: [
      'ગીરીરાજ રોડ, રુદ્રધન એપાર્ટમેન્ટ સામે, જૂનાગઢ',
      'શ્યામસુંદર, આંબાવાડી, જૂનાગઢ',
    ],
    address_en: [
      'Opposite Rudradhan Apartment, Giriraj Road, Junagadh',
      'Shyamsundar, Ambavadi, Junagadh',
    ],
    phone_gu: 'મો. ૯૫૮૬૮ ૮૪૫૬૬ / ૯૧૦૬૬ ૦૮૮૮૬',
    phone: '+91 95868 84566 / 91066 08886',
    phone_raw: '9586884566',
  },
  family: {
    snehadhin_heading_gu: '॥ શ્રી સ્નેહાધીન ॥',
    snehadhin_heading_en: 'Yours Affectionately',
    snehadhin: [
      { gu: 'સ્વ. કરશનભાઈ નાથાભાઈ પટેલ', en: 'Late Karshanbhai Nathabhai Patel' },
      { gu: 'સ્વ. હેમલતાબેન કરશનભાઈ પટેલ', en: 'Late Hemlataben Karshanbhai Patel' },
      { gu: 'અ.સો. નિકેતાબેન કરશનભાઈ પટેલ', en: 'A.So. Niketaben Karshanbhai Patel' },
    ],
    mosal_heading_gu: '॥ મોસાળ પક્ષ ॥',
    mosal_heading_en: 'The Maternal Family',
    mosal_paksha: [
      { gu: 'શ્રી હરીભાઈ ઉધાડ', en: 'Shri Haribhai Udhad' },
      { gu: 'શ્રી હૈલાસભાઈ સાવલીયા', en: 'Shri Hailasbhai Savaliya' },
    ],
  },
};

export function getAllFunctions(prefs: HostPreferences): WeddingFunction[] {
  const list: WeddingFunction[] = [];

  if (prefs.includeHaldiFunction) {
    list.push({
      key: 'mandap_haldi',
      day: '15',
      gu: prefs.haldiNameGu || 'હલ્દી અને મંડપ રોપણ',
      en: prefs.haldiNameEn || 'Haldi & Mandap Ropan',
      subtitle_en: 'Evening Ceremony',
      date_gu: 'તા. ૧૫/૧/૨૦૨૭',
      date_en: '15 January 2027',
      weekday_gu: 'શુક્રવાર',
      weekday_en: 'Friday',
      time_gu: prefs.haldiTimeGu || 'સાંજે ૫-૩૦ કલાકે',
      time_en: prefs.haldiTimeEn || '5:30 PM',
    });
  }

  list.push(
    {
      key: 'sagai',
      day: '15',
      gu: 'સગાઈ',
      en: 'Sagai',
      subtitle_en: 'Engagement',
      date_gu: 'તા. ૧૫/૧/૨૦૨૭',
      date_en: '15 January 2027',
      weekday_gu: 'શુક્રવાર',
      weekday_en: 'Friday',
      time_gu: 'સાંજે ૩-૩૦ કલાકે',
      time_en: '3:30 PM',
      featuredTop: true,
    },
    {
      key: 'dandiya_raas',
      day: '15',
      gu: 'ડાંડિયા રાસ',
      en: 'Dandiya Raas',
      subtitle_en: 'Garba & Dandiya Night',
      date_gu: 'તા. ૧૫/૧/૨૦૨૭',
      date_en: '15 January 2027',
      weekday_gu: 'શુક્રવાર',
      weekday_en: 'Friday',
      time_gu: 'સાંજે ૯-૦૦ કલાકે',
      time_en: '9:00 PM',
    },
    {
      key: 'jaan_aagman',
      day: '16',
      gu: 'જાન આગમન',
      en: 'Jaan Aagman',
      subtitle_en: "Groom's Procession",
      date_gu: 'તા. ૧૬/૧/૨૦૨૭',
      date_en: '16 January 2027',
      weekday_gu: 'શનિવાર',
      weekday_en: 'Saturday',
      time_gu: 'સવારે ૮-૦૦ કલાકે',
      time_en: '8:00 AM',
    },
    {
      key: 'hasta_melap',
      day: '16',
      gu: 'હસ્ત મેળાપ',
      en: 'Hasta Melap',
      subtitle_en: 'Wedding Ceremony',
      date_gu: 'તા. ૧૬/૧/૨૦૨૭',
      date_en: '16 January 2027',
      weekday_gu: 'શનિવાર',
      weekday_en: 'Saturday',
      time_gu: 'સવારે ૧૧-૩૦ કલાકે',
      time_en: '11:30 AM',
    },
    {
      key: 'sneh_bhojan',
      day: '16',
      gu: 'સ્નેહ ભોજન',
      en: 'Sneh Bhojan',
      subtitle_en: 'Wedding Lunch',
      date_gu: 'તા. ૧૬/૧/૨૦૨૭',
      date_en: '16 January 2027',
      weekday_gu: 'શનિવાર',
      weekday_en: 'Saturday',
      time_gu: 'બપોરે ૧૨-૩૦ કલાકે',
      time_en: '12:30 PM',
    }
  );

  return list;
}

export function getInvitedFunctions(
  dayScope: DayScope,
  selectedEvents: FunctionKey[],
  prefs: HostPreferences
): WeddingFunction[] {
  const all = getAllFunctions(prefs);
  if (dayScope === 'all') return all;
  if (dayScope === 'day15') return all.filter((f) => f.day === '15');
  if (dayScope === 'day16') return all.filter((f) => f.day === '16');
  return all.filter((f) => selectedEvents.includes(f.key));
}

export function getPartyLabel(scope: PartyScope, lang: Language): string {
  if (lang === 'gu') {
    if (scope === 'single') return 'આપશ્રી';
    if (scope === 'couple') return 'આપ બંને';
    return 'સહકુટુંબ સહિત';
  }
  if (scope === 'single') return 'You (1 Guest)';
  if (scope === 'couple') return 'Both of You (Couple)';
  return 'You & Your Entire Family';
}

export function getPartyCoverBadge(scope: PartyScope, lang: Language): string {
  if (lang === 'gu') {
    if (scope === 'single') return 'આપશ્રીને ભાવભર્યું નિમંત્રણ';
    if (scope === 'couple') return 'આપ બંનેને ભાવભર્યું નિમંત્રણ';
    return 'સહકુટુંબ સહિત ભાવભર્યું નિમંત્રણ';
  }
  if (scope === 'single') return 'Cordial Invitation for Your Gracious Presence';
  if (scope === 'couple') return 'Cordial Invitation for Both of You';
  return 'Cordial Invitation for Your Entire Family';
}

export function getDaySummaryText(
  dayScope: DayScope,
  invitedFunctions: WeddingFunction[],
  lang: Language
): string {
  if (lang === 'gu') {
    if (dayScope === 'all') return 'તા. ૧૫ અને ૧૬ જાન્યુઆરી, ૨૦૨૭ (બંને દિવસના પ્રસંગો)';
    if (dayScope === 'day15') return 'તા. ૧૫ જાન્યુઆરી, ૨૦૨૭ · શુક્રવાર (સગાઈ, હલ્દી અને ડાંડિયા રાસ)';
    if (dayScope === 'day16') return 'તા. ૧૬ જાન્યુઆરી, ૨૦૨૭ · શનિવાર (શુભ લગ્ન અને સ્નેહ ભોજન)';
    const names = invitedFunctions.map((f) => f.gu).join(' · ');
    return names || 'પસંદ કરેલ પ્રસંગો';
  }

  if (dayScope === 'all') return '15 & 16 January 2027 · All Ceremonies';
  if (dayScope === 'day15') return 'Friday, 15 January 2027 · Sagai, Haldi & Dandiya Raas';
  if (dayScope === 'day16') return 'Saturday, 16 January 2027 · Wedding & Sneh Bhojan';
  const names = invitedFunctions.map((f) => f.en).join(' · ');
  return names || 'Selected Ceremonies';
}

export function buildInvitationParagraph(
  guestName: string,
  honorificPrefix: string,
  partyScope: PartyScope,
  dayScope: DayScope,
  invitedFunctions: WeddingFunction[],
  lang: Language,
  prefs: HostPreferences
): string {
  const fullGuest = [honorificPrefix.trim(), guestName.trim()].filter(Boolean).join(' ');

  if (lang === 'gu') {
    const groomParents = prefs.includeGroomFather
      ? `${KANKOTRI_DATA.couple.groom.mother_gu} તથા ${KANKOTRI_DATA.couple.groom.father_gu}ના સુપુત્ર`
      : `${KANKOTRI_DATA.couple.groom.mother_gu}ના સુપુત્ર`;

    const brideParents = `${KANKOTRI_DATA.couple.bride.mother_gu} તથા ${KANKOTRI_DATA.couple.bride.father_gu}ની સુપુત્રી`;

    const partyPhrase =
      partyScope === 'single'
        ? 'આપશ્રી'
        : partyScope === 'couple'
        ? 'આપ બંને'
        : 'આપશ્રી સહકુટુંબ સહિત';

    const guestGreeting = fullGuest ? `પ્રતિ ${fullGuest}, ` : '';

    let occasionLine =
      'સંવત ૨૦૮૩, પોષ સુદ ૮, શનિવાર, તા. ૧૬/૧/૨૦૨૭ ના શુભ દિને તોરણ નિયત કરેલ છે.';
    if (dayScope === 'day15') {
      occasionLine =
        'સંવત ૨૦૮૩, તા. ૧૫/૧/૨૦૨૭, શુક્રવારના શુભ દિને સગાઈ, હલ્દી તથા ડાંડિયા રાસના માંગલિક પ્રસંગો નિયત કરેલ છે.';
    } else if (dayScope === 'custom' && invitedFunctions.length > 0) {
      const has15 = invitedFunctions.some((f) => f.day === '15');
      const has16 = invitedFunctions.some((f) => f.day === '16');
      if (has15 && !has16) {
        occasionLine =
          'તા. ૧૫/૧/૨૦૨૭, શુક્રવારના શુભ દિને માંગલિક પ્રસંગો નિયત કરેલ છે.';
      }
    }

    return `${guestGreeting}સહર્ષ ખુશાલી સાથે જણાવવાનું છે કે, કુળદેવી શ્રી ખોડિયાર માતાજી તથા શ્રી નાગેશ્વર ભગવાનની અસીમ કૃપાથી, ${KANKOTRI_DATA.couple.groom.town_gu} ${groomParents} ${KANKOTRI_DATA.couple.groom.name_gu} તથા ${KANKOTRI_DATA.couple.bride.town_gu} ${brideParents} ${KANKOTRI_DATA.couple.bride.name_gu} સાથે ${occasionLine} તો આ અમૂલ્ય અવસરે નવદંપતીને શુભ આશીષ આપવા ${partyPhrase} પધારી શોભા અભિવૃદ્ધિ કરશોજી.`;
  }

  // English version
  const groomParentsEn = prefs.includeGroomFather
    ? `son of ${KANKOTRI_DATA.couple.groom.mother_en} and ${KANKOTRI_DATA.couple.groom.father_en} ${KANKOTRI_DATA.couple.groom.town_en}`
    : `son of ${KANKOTRI_DATA.couple.groom.mother_en} ${KANKOTRI_DATA.couple.groom.town_en}`;

  const brideParentsEn = `daughter of ${KANKOTRI_DATA.couple.bride.mother_en} and ${KANKOTRI_DATA.couple.bride.father_en} ${KANKOTRI_DATA.couple.bride.town_en}`;

  const partyPhraseEn =
    partyScope === 'single'
      ? 'your presence'
      : partyScope === 'couple'
      ? 'both of your presence'
      : 'your presence along with your family';

  const salutationEn = fullGuest ? `To ${fullGuest}, ` : '';

  let scheduleClauseEn =
    'have their wedding fixed on Saturday, 16 January 2027, Samvat 2083, Posh Sud 8.';
  if (dayScope === 'day15') {
    scheduleClauseEn =
      'have their pre-wedding festivities fixed on Friday, 15 January 2027.';
  } else if (dayScope === 'custom' && invitedFunctions.length > 0) {
    const has15 = invitedFunctions.some((f) => f.day === '15');
    const has16 = invitedFunctions.some((f) => f.day === '16');
    if (has15 && !has16) {
      scheduleClauseEn =
        'have their pre-wedding festivities fixed on Friday, 15 January 2027.';
    }
  }

  return `${salutationEn}With joy and delight we inform you that, by the boundless grace of our family deity Shree Khodiyar Mataji and Shree Nageshwar Bhagwan, ${KANKOTRI_DATA.couple.groom.name_en} — ${groomParentsEn} — and ${KANKOTRI_DATA.couple.bride.name_en} — ${brideParentsEn} — ${scheduleClauseEn} Please grace this priceless occasion with ${partyPhraseEn}, bless the couple, and add to our joy.`;
}
