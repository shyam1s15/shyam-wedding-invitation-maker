import React from 'react';
import {
  DayScope,
  HostPreferences,
  KANKOTRI_DATA,
  Language,
  PartyScope,
  WeddingFunction,
  buildInvitationParagraph,
  getDaySummaryText,
  getPartyCoverBadge,
} from '../data/kankotriData';
import {
  CurlyFunctionBracket,
  NimantrakBanner,
  ScallopedToFringe,
  ShubhLagnaBadge,
} from './KankotriMotifs';

export type CardViewMode = 'all' | 'page1' | 'page2' | 'page3' | 'original';

export interface KankotriCardProps {
  guestName: string;
  honorificPrefix: string;
  partyScope: PartyScope;
  dayScope: DayScope;
  invitedFunctions: WeddingFunction[];
  language: Language;
  personalNote?: string;
  prefs: HostPreferences;
  viewMode: CardViewMode;
}

type PageProps = Omit<KankotriCardProps, 'viewMode'>;

/**
 * PAGE 1: Ganpati Ji & Radha-Krishna Front Cover
 */
export function KankotriPageOneCover({
  guestName,
  honorificPrefix,
  partyScope,
  dayScope,
  invitedFunctions,
  language,
  prefs,
}: PageProps) {
  const isGu = language === 'gu';
  const fullGuest = [honorificPrefix.trim(), guestName.trim()].filter(Boolean).join(' ');
  const displayGuest =
    fullGuest || (isGu ? 'સ્નેહીશ્રી આપશ્રી' : 'Esteemed Guest & Family');
  const partyLine = getPartyCoverBadge(partyScope, language);
  const daysLine = getDaySummaryText(dayScope, invitedFunctions, language);

  return (
    <article
      className="kankotri-paper-surface relative w-full overflow-hidden border border-[#C9B391] shadow-[0_18px_46px_-18px_rgba(74,23,31,0.28)]"
      aria-label={isGu ? 'પાનું ૧ — ગણપતિજી મુખ્ય પાનું' : 'Page 1 — Ganpati Ji Front Cover'}
    >
      {/* Top Ganpati Ji, Radha-Krishna, Om & Sanskrit Shloka */}
      <img
        src="./assets/kankotri/cover-top-flap.png"
        alt="Lord Ganesha, Radha Krishna, and Om auspicious front artwork"
        referrerPolicy="no-referrer"
        className="w-full h-auto block border-b-2 border-[#B08A3E] select-none"
      />

      {/* Middle Title, Couple Names & Personalized Guest Greeting */}
      <div className="px-5 sm:px-8 py-6 sm:py-8 text-center">
        <p
          className={`text-xs uppercase tracking-[0.2em] text-[#8B6A2A] font-semibold mb-2 ${
            isGu ? 'font-gu-body tracking-normal text-sm' : 'font-en-display'
          }`}
        >
          {isGu ? '॥ શુભ લગ્નોત્સવ ॥' : '॥ Shubh Lagnotsav · Wedding Invitation ॥'}
        </p>

        {isGu ? (
          <img
            src="./assets/kankotri/cover-calligraphy.png"
            alt="મંગલ પરિણય"
            referrerPolicy="no-referrer"
            className="w-52 sm:w-64 h-auto mx-auto mix-blend-multiply select-none"
          />
        ) : (
          <h2 className="font-en-script text-5xl sm:text-6xl text-[#B0243C] leading-tight">
            Mangal Parinay
          </h2>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-y-1">
          <span
            className={`text-2xl sm:text-3xl font-bold text-[#B0243C] ${
              isGu ? 'font-gu-display' : 'font-en-display'
            }`}
          >
            {isGu ? KANKOTRI_DATA.couple.groom.name_gu : KANKOTRI_DATA.couple.groom.name_en}
          </span>
          <ShubhLagnaBadge lang={language} />
          <span
            className={`text-2xl sm:text-3xl font-bold text-[#B0243C] ${
              isGu ? 'font-gu-display' : 'font-en-display'
            }`}
          >
            {isGu ? KANKOTRI_DATA.couple.bride.name_gu : KANKOTRI_DATA.couple.bride.name_en}
          </span>
        </div>

        <p
          className={`mt-2 text-sm sm:text-base font-semibold text-[#7B1E2B] tabular-nums ${
            isGu ? 'font-gu-body' : 'font-en-display text-lg'
          }`}
        >
          {isGu ? prefs.coverDateGu : prefs.coverDateEn}
        </p>

        {/* Personalized Recipient Callout on Front Cover */}
        <div className="mt-5 max-w-md mx-auto border border-[#B08A3E]/70 bg-white/55 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B6A2A] font-semibold">
            {isGu ? 'સ્નેહભર્યું નિમંત્રણ · પ્રતિ' : 'Cordially Inviting'}
          </p>
          <p
            className={`mt-1 text-lg sm:text-xl font-bold text-[#7B1E2B] break-words ${
              isGu ? 'font-gu-display' : 'font-en-display'
            }`}
          >
            {displayGuest}
          </p>
          <p className={`text-xs text-[#3F2428] mt-0.5 ${isGu ? 'font-gu-body' : 'font-ui'}`}>
            {partyLine}
          </p>
          <p
            className={`text-[11px] text-[#7B1E2B]/90 mt-1 tabular-nums ${
              isGu ? 'font-gu-body' : 'font-ui'
            }`}
          >
            {daysLine}
          </p>
        </div>
      </div>

      {/* Bottom Magenta Peacocks, ॐ श्री 卐 & Kalash */}
      <img
        src="./assets/kankotri/cover-bottom-flap.png"
        alt="Peacocks and auspicious Kalash border"
        referrerPolicy="no-referrer"
        className="w-full h-auto block border-t-2 border-[#B08A3E] select-none"
      />
    </article>
  );
}

/**
 * PAGE 2: Personal Invitation Details, "To" Box, Narrative & Family
 */
export function KankotriPageTwoInvitation({
  guestName,
  honorificPrefix,
  partyScope,
  dayScope,
  invitedFunctions,
  language,
  personalNote,
  prefs,
}: PageProps) {
  const isGu = language === 'gu';
  const fullGuest = [honorificPrefix.trim(), guestName.trim()].filter(Boolean).join(' ');
  const displayGuest =
    fullGuest || (isGu ? 'સ્નેહીશ્રી આપશ્રી' : 'Esteemed Guest & Family');
  const partyLine = getPartyCoverBadge(partyScope, language);
  const daysLine = getDaySummaryText(dayScope, invitedFunctions, language);
  const paragraph = buildInvitationParagraph(
    guestName,
    honorificPrefix,
    partyScope,
    dayScope,
    invitedFunctions,
    language,
    prefs
  );

  return (
    <article
      className="kankotri-paper-surface relative w-full overflow-hidden border border-[#C9B391] shadow-[0_18px_46px_-18px_rgba(74,23,31,0.28)]"
      aria-label={isGu ? 'પાનું ૨ — નિમંત્રણ અને પરિવારની વિગત' : 'Page 2 — Invitation Details'}
    >
      <img
        src="./assets/kankotri/inside-top-arch.png"
        alt="Ornamental royal blue and gold border"
        referrerPolicy="no-referrer"
        className="w-full h-auto block select-none"
      />

      <div className="px-5 sm:px-8 pb-6 -mt-1">
        {/* Samvat & BOOK-POST */}
        <div className="flex items-center justify-between text-xs text-[#7B1E2B]/85 pb-3 border-b border-[#D4C0A1]">
          <span className={isGu ? 'font-gu-body' : 'font-en-display text-sm'}>
            {isGu ? KANKOTRI_DATA.meta.samvat_gu : KANKOTRI_DATA.meta.samvat_en}
          </span>
          <span className="font-ui tracking-[0.16em] font-bold uppercase text-[11px] text-[#7B1E2B]">
            {KANKOTRI_DATA.meta.postal_line}
          </span>
        </div>

        {/* Ganesha + Mangal Parinay + Bride & Groom */}
        <div className="grid grid-cols-12 items-center gap-2 py-4">
          <div className="col-span-3 flex justify-start">
            <img
              src="./assets/kankotri/cover-ganesha.png"
              alt="Lord Ganesha"
              referrerPolicy="no-referrer"
              className="w-20 sm:w-24 h-auto mix-blend-multiply select-none"
            />
          </div>
          <div className="col-span-6 text-center">
            {isGu ? (
              <img
                src="./assets/kankotri/cover-calligraphy.png"
                alt="મંગલ પરિણય"
                referrerPolicy="no-referrer"
                className="w-44 sm:w-52 h-auto mx-auto mix-blend-multiply select-none"
              />
            ) : (
              <h2 className="font-en-script text-4xl sm:text-5xl text-[#B0243C]">
                Mangal Parinay
              </h2>
            )}
          </div>
          <div className="col-span-3 flex justify-end">
            <img
              src="./assets/kankotri/cover-couple.png"
              alt="Bride and Groom"
              referrerPolicy="no-referrer"
              className="w-24 sm:w-28 h-auto mix-blend-multiply select-none"
            />
          </div>
        </div>

        {/* Nimantrak & Scalloped "To" Box */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 py-3 items-stretch">
          <div className="sm:col-span-5 flex flex-col justify-between text-left">
            <div>
              <div className="mb-2">
                <NimantrakBanner
                  label={
                    isGu
                      ? KANKOTRI_DATA.host.inviter_heading_gu
                      : KANKOTRI_DATA.host.inviter_heading_en
                  }
                />
              </div>
              <p
                className={`text-sm font-bold text-[#291C1E] ${
                  isGu ? 'font-gu-body' : 'font-en-display text-base'
                }`}
              >
                {isGu ? KANKOTRI_DATA.host.name_gu : KANKOTRI_DATA.host.name_en}
              </p>
              <div
                className={`mt-1 space-y-0.5 text-xs text-[#4A2D32] leading-relaxed ${
                  isGu ? 'font-gu-body' : 'font-ui'
                }`}
              >
                {(isGu ? KANKOTRI_DATA.host.address_gu : KANKOTRI_DATA.host.address_en).map(
                  (line, i) => (
                    <p key={i}>{line}</p>
                  )
                )}
              </div>
            </div>
            <p
              className={`mt-2 text-xs font-semibold text-[#7B1E2B] tabular-nums ${
                isGu ? 'font-gu-body' : 'font-ui'
              }`}
            >
              {isGu ? KANKOTRI_DATA.host.phone_gu : KANKOTRI_DATA.host.phone}
            </p>
          </div>

          <div className="sm:col-span-7 flex flex-col">
            <div className="border-[1.5px] border-[#B0243C] bg-[#FBF6EC]/85 p-3.5 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs font-semibold text-[#7B1E2B]">
                <span>{isGu ? 'પ્રતિ (To)' : 'To'}</span>
                <span className="text-[11px] text-[#8B6A2A]">
                  {partyScope === 'single'
                    ? isGu
                      ? '૧ વ્યક્તિ'
                      : '1 Guest'
                    : partyScope === 'couple'
                    ? isGu
                      ? '૨ વ્યક્તિ'
                      : 'Couple (2)'
                    : isGu
                    ? 'સહકુટુંબ'
                    : 'Full Family'}
                </span>
              </div>

              <div className="mt-2 space-y-2">
                <div className="border-b border-[#B0243C]/35 pb-1">
                  <p
                    className={`text-base sm:text-lg font-bold text-[#7B1E2B] break-words ${
                      isGu ? 'font-gu-display' : 'font-en-display'
                    }`}
                  >
                    {displayGuest}
                  </p>
                </div>
                <div className="border-b border-[#B0243C]/35 pb-1">
                  <p className={`text-xs text-[#3F2428] ${isGu ? 'font-gu-body' : 'font-ui'}`}>
                    {partyLine}
                  </p>
                </div>
                <div className="border-b border-[#B0243C]/35 pb-1">
                  <p
                    className={`text-xs text-[#7B1E2B] font-medium tabular-nums ${
                      isGu ? 'font-gu-body' : 'font-ui'
                    }`}
                  >
                    {daysLine}
                  </p>
                </div>
              </div>
            </div>
            <ScallopedToFringe />
          </div>
        </div>

        {/* Dotted Divider */}
        <div className="my-5 border-t-2 border-dotted border-[#B0243C]/45" />

        {/* Personalized Narrative + Standing Groom Art */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-9 text-center">
            <div className="flex flex-wrap items-center justify-center gap-y-1 mb-3">
              <span
                className={`text-2xl sm:text-3xl font-bold text-[#B0243C] ${
                  isGu ? 'font-gu-display' : 'font-en-display'
                }`}
              >
                {isGu ? KANKOTRI_DATA.couple.groom.name_gu : KANKOTRI_DATA.couple.groom.name_en}
              </span>
              <ShubhLagnaBadge lang={language} />
              <span
                className={`text-2xl sm:text-3xl font-bold text-[#B0243C] ${
                  isGu ? 'font-gu-display' : 'font-en-display'
                }`}
              >
                {isGu ? KANKOTRI_DATA.couple.bride.name_gu : KANKOTRI_DATA.couple.bride.name_en}
              </span>
            </div>

            <p
              className={`text-xs sm:text-[14.5px] text-[#381B20] ${
                isGu ? 'font-gu-body leading-7' : 'font-ui leading-6'
              }`}
            >
              {paragraph}
            </p>

            {personalNote?.trim() && (
              <p
                className={`mt-2.5 text-sm italic text-[#7B1E2B] ${
                  isGu ? 'font-gu-body' : 'font-en-display text-base'
                }`}
              >
                “{personalNote.trim()}”
              </p>
            )}
          </div>

          <div className="sm:col-span-3 flex justify-center">
            <img
              src="./assets/kankotri/inside-dulha-dulhan.png"
              alt="Traditional groom illustration"
              referrerPolicy="no-referrer"
              className="w-24 sm:w-28 h-auto mix-blend-multiply select-none"
            />
          </div>
        </div>

        {/* Snehadhin & Mosal Family Flanked by Crimson Peacocks */}
        <div className="mt-6 pt-5 border-t border-[#D4C0A1] flex items-center justify-between gap-2">
          <img
            src="./assets/kankotri/inside-peacock-left.png"
            alt="Ornamental peacock"
            referrerPolicy="no-referrer"
            className="w-20 sm:w-24 h-auto mix-blend-multiply hidden sm:block select-none"
          />

          <div className="flex-1 text-center space-y-4">
            <div>
              <h3
                className={`text-sm sm:text-base font-bold text-[#B0243C] mb-1 ${
                  isGu ? 'font-gu-display' : 'font-en-display uppercase tracking-widest text-xs'
                }`}
              >
                {isGu
                  ? KANKOTRI_DATA.family.snehadhin_heading_gu
                  : KANKOTRI_DATA.family.snehadhin_heading_en}
              </h3>
              <div className={`space-y-0.5 text-xs sm:text-sm text-[#291C1E] ${isGu ? 'font-gu-body' : 'font-ui'}`}>
                {KANKOTRI_DATA.family.snehadhin.map((member, i) => (
                  <p key={i}>{isGu ? member.gu : member.en}</p>
                ))}
              </div>
            </div>

            <div>
              <h3
                className={`text-sm sm:text-base font-bold text-[#B0243C] mb-1 ${
                  isGu ? 'font-gu-display' : 'font-en-display uppercase tracking-widest text-xs'
                }`}
              >
                {isGu
                  ? KANKOTRI_DATA.family.mosal_heading_gu
                  : KANKOTRI_DATA.family.mosal_heading_en}
              </h3>
              <div className={`space-y-0.5 text-xs sm:text-sm text-[#291C1E] ${isGu ? 'font-gu-body' : 'font-ui'}`}>
                {KANKOTRI_DATA.family.mosal_paksha.map((member, i) => (
                  <p key={i}>{isGu ? member.gu : member.en}</p>
                ))}
              </div>
            </div>
          </div>

          <img
            src="./assets/kankotri/inside-peacock-right.png"
            alt="Ornamental peacock"
            referrerPolicy="no-referrer"
            className="w-20 sm:w-24 h-auto mix-blend-multiply hidden sm:block select-none"
          />
        </div>
      </div>

      <img
        src="./assets/kankotri/inside-bottom-band.png"
        alt="Magenta lotus border"
        referrerPolicy="no-referrer"
        className="w-full h-auto block select-none"
      />
    </article>
  );
}

/**
 * PAGE 3: Haldi, Wedding Ceremonies & Venue Details
 */
export function KankotriPageThreeCeremonies({
  invitedFunctions,
  language,
  prefs,
}: Pick<PageProps, 'invitedFunctions' | 'language' | 'prefs'>) {
  const isGu = language === 'gu';
  const headingText = isGu
    ? prefs.useStandardMangalikSpelling
      ? KANKOTRI_DATA.functionsHeading.gu_standard
      : KANKOTRI_DATA.functionsHeading.gu_printed
    : KANKOTRI_DATA.functionsHeading.en;

  const sagaiFn = invitedFunctions.find((f) => f.key === 'sagai');
  const gridFunctions =
    sagaiFn && invitedFunctions.length >= 4
      ? invitedFunctions.filter((f) => f.key !== 'sagai')
      : invitedFunctions;

  return (
    <article
      className="kankotri-paper-surface relative w-full overflow-hidden border border-[#C9B391] shadow-[0_18px_46px_-18px_rgba(74,23,31,0.28)]"
      aria-label={isGu ? 'પાનું ૩ — હલ્દી, લગ્ન પ્રસંગો અને સ્થળ' : 'Page 3 — Haldi, Marriage & Venue'}
    >
      <img
        src="./assets/kankotri/inside-top-arch.png"
        alt="Ornamental wedding arch border"
        referrerPolicy="no-referrer"
        className="w-full h-auto block select-none"
      />

      <div className="px-5 sm:px-8 pb-6 -mt-1">
        {/* Three Deity Invocations */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-xs text-[#7B1E2B] pb-3">
          {KANKOTRI_DATA.invocations.map((inv, idx) => (
            <p
              key={idx}
              className={isGu ? 'font-gu-body font-semibold' : 'font-en-display text-sm font-semibold'}
            >
              {isGu ? inv.gu : inv.en}
            </p>
          ))}
        </div>

        {/* Two Sacred Couplets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 text-center text-[11px] sm:text-xs text-[#5E2831] leading-relaxed">
          {KANKOTRI_DATA.blessings.map((blessing, idx) => (
            <p key={idx} className={isGu ? 'font-gu-body' : 'font-en-display italic text-sm'}>
              {isGu ? blessing.gu : blessing.en}
            </p>
          ))}
        </div>

        {/* Auspicious Functions Section */}
        <div className="text-center pt-2">
          <h2
            className={`text-2xl sm:text-3xl font-bold text-[#7B1E2B] ${
              isGu ? 'font-gu-display' : 'font-en-display tracking-wide'
            }`}
          >
            {headingText}
          </h2>

          {sagaiFn && invitedFunctions.length >= 4 && (
            <p
              className={`mt-3 text-xs sm:text-sm font-semibold text-[#7B1E2B] tabular-nums ${
                isGu ? 'font-gu-body' : 'font-ui'
              }`}
            >
              • {isGu ? sagaiFn.gu : `${sagaiFn.en} (${sagaiFn.subtitle_en})`} :-{' '}
              {isGu
                ? `${sagaiFn.date_gu}, ${sagaiFn.weekday_gu}, ${sagaiFn.time_gu}`
                : `${sagaiFn.date_en}, ${sagaiFn.weekday_en}, ${sagaiFn.time_en}`}
            </p>
          )}

          {invitedFunctions.length === 0 ? (
            <p className="mt-4 text-sm text-[#7B1E2B]/80 italic">
              {isGu
                ? 'કૃપા કરીને ઓછામાં ઓછો એક પ્રસંગ પસંદ કરો.'
                : 'Please select at least one ceremony from the controls.'}
            </p>
          ) : (
            <div
              className={`mt-5 grid gap-3.5 ${
                gridFunctions.length === 1
                  ? 'grid-cols-1 max-w-xs mx-auto'
                  : gridFunctions.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-lg mx-auto'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {gridFunctions.map((fn) => (
                <CurlyFunctionBracket key={fn.key}>
                  <h3
                    className={`text-base font-bold text-[#B0243C] ${
                      isGu ? 'font-gu-display' : 'font-en-display text-lg'
                    }`}
                  >
                    {isGu ? `: ${fn.gu} :` : fn.en}
                  </h3>
                  {!isGu && (
                    <p className="text-[11px] uppercase tracking-wider text-[#8B6A2A]">
                      {fn.subtitle_en}
                    </p>
                  )}
                  <p
                    className={`mt-1 text-xs text-[#291C1E] tabular-nums ${
                      isGu ? 'font-gu-body' : 'font-ui'
                    }`}
                  >
                    {isGu ? fn.date_gu : fn.date_en}
                  </p>
                  <p className={`text-xs text-[#4A2D32] ${isGu ? 'font-gu-body' : 'font-ui'}`}>
                    {isGu ? fn.weekday_gu : fn.weekday_en}
                  </p>
                  <p
                    className={`mt-0.5 text-xs sm:text-sm font-semibold text-[#7B1E2B] tabular-nums ${
                      isGu ? 'font-gu-body' : 'font-ui'
                    }`}
                  >
                    {isGu ? fn.time_gu : fn.time_en}
                  </p>
                </CurlyFunctionBracket>
              ))}
            </div>
          )}
        </div>

        {/* Dotted Divider */}
        <div className="my-6 border-t-2 border-dotted border-[#B0243C]/45" />

        {/* Venue & Host Address Flanked by Dancing Garba Couples */}
        <div className="pt-2 flex items-center justify-between gap-2">
          <img
            src="./assets/kankotri/inside-dancers-left.png"
            alt="Traditional Garba dancers"
            referrerPolicy="no-referrer"
            className="w-20 sm:w-28 h-auto mix-blend-multiply hidden sm:block select-none"
          />

          <div className="flex-1 text-center space-y-5">
            <div>
              <h3
                className={`text-sm sm:text-base font-bold text-[#B0243C] mb-1 ${
                  isGu ? 'font-gu-display' : 'font-en-display uppercase tracking-widest text-xs'
                }`}
              >
                {isGu ? KANKOTRI_DATA.venue.heading_gu : KANKOTRI_DATA.venue.heading_en}
              </h3>
              {(isGu ? KANKOTRI_DATA.venue.lines_gu : KANKOTRI_DATA.venue.lines_en).map(
                (line, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? `text-sm sm:text-base font-semibold text-[#291C1E] ${
                            isGu ? 'font-gu-body' : 'font-en-display text-lg'
                          }`
                        : `text-xs sm:text-sm text-[#4A2D32] ${
                            isGu ? 'font-gu-body' : 'font-ui'
                          }`
                    }
                  >
                    {line}
                  </p>
                )
              )}
            </div>

            <div>
              <h3
                className={`text-sm sm:text-base font-bold text-[#B0243C] mb-1 ${
                  isGu ? 'font-gu-display' : 'font-en-display uppercase tracking-widest text-xs'
                }`}
              >
                {isGu ? KANKOTRI_DATA.host.heading_gu : KANKOTRI_DATA.host.heading_en}
              </h3>
              <p
                className={`text-xs sm:text-sm font-semibold text-[#291C1E] ${
                  isGu ? 'font-gu-body' : 'font-ui'
                }`}
              >
                {isGu ? KANKOTRI_DATA.host.name_gu : KANKOTRI_DATA.host.name_en}
              </p>
              {(isGu ? KANKOTRI_DATA.host.address_gu : KANKOTRI_DATA.host.address_en).map(
                (line, i) => (
                  <p key={i} className={`text-xs text-[#4A2D32] ${isGu ? 'font-gu-body' : 'font-ui'}`}>
                    {line}
                  </p>
                )
              )}
              <p
                className={`mt-1 text-xs sm:text-sm font-semibold text-[#7B1E2B] tabular-nums ${
                  isGu ? 'font-gu-body' : 'font-ui'
                }`}
              >
                {isGu ? KANKOTRI_DATA.host.phone_gu : KANKOTRI_DATA.host.phone}
              </p>
            </div>
          </div>

          <img
            src="./assets/kankotri/inside-dancers-right.png"
            alt="Traditional Garba dancers"
            referrerPolicy="no-referrer"
            className="w-20 sm:w-28 h-auto mix-blend-multiply hidden sm:block select-none"
          />
        </div>
      </div>

      <img
        src="./assets/kankotri/inside-bottom-band.png"
        alt="Magenta lotus border"
        referrerPolicy="no-referrer"
        className="w-full h-auto block select-none"
      />
    </article>
  );
}

export function KankotriOriginalPhotos() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <figure className="bg-white/75 border border-[#D6C5AA] p-3">
        <img
          src="./assets/aistudio/front_page_2555347c.png"
          alt="Reference unfolded cover sheet"
          referrerPolicy="no-referrer"
          className="w-full h-auto object-cover"
        />
        <figcaption className="mt-2 text-xs text-[#5E4347] font-en-display italic">
          Fig. 1 — Original flat cover sheet artwork
        </figcaption>
      </figure>
      <figure className="bg-white/75 border border-[#D6C5AA] p-3">
        <img
          src="./assets/aistudio/Gemini_Generated_Image_iyi4jxiyi4jxiyi4_7e228ccc.png"
          alt="Original inside page artwork"
          referrerPolicy="no-referrer"
          className="w-full h-auto object-cover"
        />
        <figcaption className="mt-2 text-xs text-[#5E4347] font-en-display italic">
          Fig. 2 — Original inside wedding details artwork
        </figcaption>
      </figure>
    </div>
  );
}

export function KankotriCardStage(props: KankotriCardProps) {
  const { viewMode, ...rest } = props;
  const isGu = props.language === 'gu';

  if (viewMode === 'original') {
    return <KankotriOriginalPhotos />;
  }
  if (viewMode === 'page1') {
    return (
      <div className="max-w-2xl mx-auto">
        <KankotriPageOneCover {...rest} />
      </div>
    );
  }
  if (viewMode === 'page2') {
    return (
      <div className="max-w-2xl mx-auto">
        <KankotriPageTwoInvitation {...rest} />
      </div>
    );
  }
  if (viewMode === 'page3') {
    return (
      <div className="max-w-2xl mx-auto">
        <KankotriPageThreeCeremonies
          invitedFunctions={rest.invitedFunctions}
          language={rest.language}
          prefs={rest.prefs}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B1E2B]/80 mb-2">
          {isGu ? 'પાનું ૧ · ગણપતિજી મુખ્ય પાનું' : 'Page 1 · Ganpati Ji Front Cover'}
        </p>
        <KankotriPageOneCover {...rest} />
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B1E2B]/80 mb-2">
          {isGu ? 'પાનું ૨ · વ્યક્તિગત નિમંત્રણ વિગત' : 'Page 2 · Personal Invitation Details'}
        </p>
        <KankotriPageTwoInvitation {...rest} />
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B1E2B]/80 mb-2">
          {isGu
            ? 'પાનું ૩ · હલ્દી, લગ્ન પ્રસંગો અને સ્થળ'
            : 'Page 3 · Haldi, Marriage Ceremonies & Venue'}
        </p>
        <KankotriPageThreeCeremonies
          invitedFunctions={rest.invitedFunctions}
          language={rest.language}
          prefs={rest.prefs}
        />
      </div>
    </div>
  );
}
