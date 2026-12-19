import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileDown,
  MessageCircle,
  RotateCcw,
  Share2,
} from 'lucide-react';
import {
  DayScope,
  HostPreferences,
  KANKOTRI_DATA,
  Language,
  PartyScope,
  getInvitedFunctions,
} from '../data/kankotriData';
import {
  GeneratedPdfResult,
  createKankotriPdfFile,
} from '../utils/exportKankotriPdf';

interface QuickShareViewProps {
  prefs: HostPreferences;
  initialLang?: Language;
  onOpenStudio: () => void;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function QuickShareView({
  prefs,
  initialLang = 'gu',
  onOpenStudio,
}: QuickShareViewProps) {
  const [language, setLanguage] = useState<Language>(initialLang);
  const [honorificPrefix, setHonorificPrefix] = useState<string>('');
  const [guestName, setGuestName] = useState<string>('');
  const [partyScope, setPartyScope] = useState<PartyScope>('family');
  const [dayScope, setDayScope] = useState<DayScope>('all');

  const [isWorking, setIsWorking] = useState<boolean>(false);
  const [needsSecondTapToShare, setNeedsSecondTapToShare] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Cache rendered PDF File keyed by current form values so a retry tap shares at 0ms
  const cachedPdfRef = useRef<{ key: string; result: GeneratedPdfResult } | null>(null);

  const isGu = language === 'gu';

  const invitedFunctions = useMemo(
    () => getInvitedFunctions(dayScope, [], prefs),
    [dayScope, prefs]
  );

  const formKey = `${language}|${honorificPrefix}|${guestName.trim()}|${partyScope}|${dayScope}`;

  const resetForm = () => {
    setGuestName('');
    setHonorificPrefix('');
    setNeedsSecondTapToShare(false);
    setStatusMessage(null);
  };

  const handleShareWhatsAppFile = async () => {
    setStatusMessage(null);

    const shareTitle = isGu
      ? 'શુભ લગ્નોત્સવ — ચિ. શ્યામ અને ચિ. નિલાક્ષી'
      : 'Wedding Invitation — Shyam & Nilakshi';
    const fullGuest = [honorificPrefix.trim(), guestName.trim()].filter(Boolean).join(' ');
    const shareText = fullGuest
      ? isGu
        ? `પ્રતિ ${fullGuest}, ચિ. શ્યામ અને ચિ. નિલાક્ષીના શુભ લગ્નોત્સવની કંકોત્રી.`
        : `Dear ${fullGuest}, wedding invitation for Shyam & Nilakshi.`
      : isGu
      ? 'ચિ. શ્યામ અને ચિ. નિલાક્ષીના શુભ લગ્નોત્સવની કંકોત્રી.'
      : 'Wedding invitation for Shyam & Nilakshi.';

    // Fast path: if PDF for exact current details is already built, invoke share synchronously
    if (cachedPdfRef.current?.key === formKey) {
      const { file, blob, filename } = cachedPdfRef.current.result;
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: shareTitle, text: shareText });
          setNeedsSecondTapToShare(false);
          setStatusMessage(
            isGu ? 'કંકોત્રી PDF મોકલવા માટે તૈયાર!' : 'Invitation PDF shared!'
          );
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return;
        }
      }
      triggerBlobDownload(blob, filename);
      setNeedsSecondTapToShare(false);
      setStatusMessage(
        isGu
          ? 'PDF ડાઉનલોડ થઈ ગઈ છે — હવે WhatsApp માં File/Document તરીકે મોકલો.'
          : 'PDF downloaded — attach the file directly in WhatsApp.'
      );
      return;
    }

    setIsWorking(true);
    try {
      const result = await createKankotriPdfFile({
        guestName,
        honorificPrefix,
        partyScope,
        dayScope,
        invitedFunctions,
        language,
        prefs,
      });
      cachedPdfRef.current = { key: formKey, result };

      if (navigator.canShare && navigator.canShare({ files: [result.file] })) {
        try {
          await navigator.share({
            files: [result.file],
            title: shareTitle,
            text: shareText,
          });
          setNeedsSecondTapToShare(false);
          setStatusMessage(
            isGu ? 'કંકોત્રી PDF શેર થઈ ગઈ!' : 'Invitation PDF shared!'
          );
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return;
          // Mobile browsers (especially iOS Safari) can require a direct tap after async canvas work
          if (err instanceof Error && err.name === 'NotAllowedError') {
            setNeedsSecondTapToShare(true);
            setStatusMessage(
              isGu
                ? 'PDF તૈયાર છે! WhatsApp ખોલવા લીલા બટન પર ફરી ૧ વાર ટચ કરો.'
                : 'PDF is ready! Tap the green button one more time to open WhatsApp.'
            );
            return;
          }
        }
      }

      // Desktop or unsupported WebView fallback: download PDF cleanly
      triggerBlobDownload(result.blob, result.filename);
      setStatusMessage(
        isGu
          ? 'PDF ડાઉનલોડ થઈ ગઈ છે — હવે WhatsApp માં File તરીકે મોકલી શકો છો.'
          : 'PDF saved to your device — attach it directly in WhatsApp.'
      );
    } finally {
      setIsWorking(false);
    }
  };

  const handleDownloadOnly = async () => {
    setIsWorking(true);
    setNeedsSecondTapToShare(false);
    try {
      let result: GeneratedPdfResult;
      if (cachedPdfRef.current?.key === formKey) {
        result = cachedPdfRef.current.result;
      } else {
        result = await createKankotriPdfFile({
          guestName,
          honorificPrefix,
          partyScope,
          dayScope,
          invitedFunctions,
          language,
          prefs,
        });
        cachedPdfRef.current = { key: formKey, result };
      }
      triggerBlobDownload(result.blob, result.filename);
      setStatusMessage(
        isGu ? '૩ પાનાની PDF ડાઉનલોડ થઈ ગઈ છે.' : '3-page PDF downloaded.'
      );
    } finally {
      setIsWorking(false);
    }
  };

  const handleCopyQuickUrl = async () => {
    const url = new URL(window.location.href);
    url.search = '?mode=quick';
    url.hash = '';
    await navigator.clipboard.writeText(url.toString());
    setStatusMessage(
      isGu ? 'આ સરળ પેજની લિંક કોપી થઈ ગઈ.' : 'Quick Share page link copied.'
    );
  };

  return (
    <div className="min-h-screen bg-[#F4ECE0] text-[#291C1E] flex flex-col">
      {/* Simple Mobile-First Header */}
      <header className="border-b border-[#D9C7AC] bg-[#FBF6EE] px-4 py-4 text-center">
        <p className="text-xs uppercase tracking-[0.16em] text-[#8B6A2A] font-semibold">
          {isGu ? '॥ શુભ લગ્નોત્સવ ॥' : '॥ Shubh Lagnotsav ॥'}
        </p>
        <h1
          className={`mt-1 text-2xl sm:text-3xl font-bold text-[#7B1E2B] ${
            isGu ? 'font-gu-display' : 'font-en-display'
          }`}
        >
          {isGu
            ? `${KANKOTRI_DATA.couple.groom.name_gu} — ${KANKOTRI_DATA.couple.bride.name_gu}`
            : 'Shyam & Nilakshi'}
        </h1>
        <p className="mt-0.5 text-sm text-[#5E4347]">
          {isGu ? 'તા. ૧૫–૧૬ જાન્યુઆરી, ૨૦૨૭ · જૂનાગઢ' : '15–16 January 2027 · Junagadh'}
        </p>
      </header>

      {/* Main Single-Column Mobile Card */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Big Language Switch */}
        <div
          className="grid grid-cols-2 border border-[#D4C0A1] bg-white p-1"
          role="group"
          aria-label="Language"
        >
          <button
            type="button"
            onClick={() => {
              setLanguage('gu');
              setNeedsSecondTapToShare(false);
            }}
            className={`min-h-[48px] text-base font-bold transition-colors cursor-pointer ${
              language === 'gu'
                ? 'bg-[#B0243C] text-white'
                : 'text-[#5E4347] hover:text-[#291C1E]'
            }`}
          >
            ગુજરાતી
          </button>
          <button
            type="button"
            onClick={() => {
              setLanguage('en');
              setNeedsSecondTapToShare(false);
            }}
            className={`min-h-[48px] text-base font-bold transition-colors cursor-pointer ${
              language === 'en'
                ? 'bg-[#B0243C] text-white'
                : 'text-[#5E4347] hover:text-[#291C1E]'
            }`}
          >
            English
          </button>
        </div>

        {/* Simple Form Surface */}
        <div className="bg-white border border-[#D9C7AC] p-5 space-y-6 shadow-sm">
          {/* 1. Guest Name */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="quick-guest-name"
                className="text-base font-bold text-[#7B1E2B]"
              >
                {isGu ? '૧. મહેમાનનું નામ લખો' : '1. Guest Name'}
              </label>
              {(guestName || honorificPrefix) && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7B1E2B] px-2.5 py-1 border border-[#D4C0A1] bg-[#FBF8F2] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isGu ? 'સાફ કરો' : 'Clear'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-12 gap-2">
              <select
                aria-label={isGu ? 'માનવાચક' : 'Title'}
                value={honorificPrefix}
                onChange={(e) => {
                  setHonorificPrefix(e.target.value);
                  setNeedsSecondTapToShare(false);
                }}
                className="col-span-4 min-h-[52px] bg-[#FBF8F2] border border-[#D4C0A1] px-2 text-base font-medium text-[#291C1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
              >
                <option value="">{isGu ? 'શીર્ષક' : 'Title'}</option>
                <option value="શ્રી">શ્રી</option>
                <option value="શ્રીમતી">શ્રીમતી</option>
                <option value="અ.સો.">અ.સો.</option>
                <option value="Shri">Shri</option>
                <option value="Mr.">Mr.</option>
                <option value="Mrs.">Mrs.</option>
                <option value="Mr. & Mrs.">Mr. &amp; Mrs.</option>
              </select>

              <input
                id="quick-guest-name"
                type="text"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  setNeedsSecondTapToShare(false);
                }}
                placeholder={isGu ? 'દા.ત. રમેશભાઈ પટેલ' : 'e.g. Rameshbhai Patel'}
                className="col-span-8 min-h-[52px] bg-[#FBF8F2] border border-[#D4C0A1] px-3.5 text-lg font-medium text-[#291C1E] placeholder:text-[#8E7679] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
              />
            </div>

            <p className="mt-1.5 text-xs text-[#5E4347]">
              {isGu
                ? 'નામ ખાલી રાખશો તો પણ સામાન્ય કંકોત્રી બનશે.'
                : 'Optional — leave blank if sending a general invitation.'}
            </p>
          </div>

          {/* 2. Party Scope */}
          <div className="pt-4 border-t border-[#EADCCB]">
            <p className="text-base font-bold text-[#7B1E2B] mb-2.5">
              {isGu ? '૨. કોને આમંત્રણ છે?' : '2. Who Is Invited?'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'single' as PartyScope, gu: '૧ વ્યક્તિ', en: '1 Person' },
                { id: 'couple' as PartyScope, gu: '૨ વ્યક્તિ', en: 'Couple' },
                { id: 'family' as PartyScope, gu: 'સહકુટુંબ', en: 'Full Family' },
              ].map((opt) => {
                const active = partyScope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPartyScope(opt.id);
                      setNeedsSecondTapToShare(false);
                    }}
                    className={`min-h-[52px] px-2 py-2 border text-sm sm:text-base font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#B0243C] bg-[#B0243C] text-white'
                        : 'border-[#D4C0A1] bg-[#FBF8F2] text-[#291C1E]'
                    }`}
                  >
                    {isGu ? opt.gu : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Days */}
          <div className="pt-4 border-t border-[#EADCCB]">
            <p className="text-base font-bold text-[#7B1E2B] mb-2.5">
              {isGu ? '૩. કયા દિવસો માટે?' : '3. Which Days?'}
            </p>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'all' as DayScope,
                  gu: 'બંને દિવસ (૧૫ અને ૧૬ જાન્યુઆરી)',
                  en: 'All Days (15 & 16 Jan)',
                },
                {
                  id: 'day15' as DayScope,
                  gu: 'માત્ર ૧૫ જાન્યુ. (સગાઈ, હલ્દી, રાસ)',
                  en: '15 Jan Only (Sagai, Haldi, Raas)',
                },
                {
                  id: 'day16' as DayScope,
                  gu: 'માત્ર ૧૬ જાન્યુ. (લગ્ન અને ભોજન)',
                  en: '16 Jan Only (Wedding & Lunch)',
                },
              ].map((opt) => {
                const active = dayScope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setDayScope(opt.id);
                      setNeedsSecondTapToShare(false);
                    }}
                    className={`min-h-[50px] px-3.5 py-2 border text-left text-sm sm:text-base font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                      active
                        ? 'border-[#B0243C] bg-[#B0243C] text-white'
                        : 'border-[#D4C0A1] bg-[#FBF8F2] text-[#291C1E]'
                    }`}
                  >
                    <span>{isGu ? opt.gu : opt.en}</span>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Giant Green WhatsApp File Share Button */}
          <div className="pt-3 space-y-3">
            <button
              type="button"
              onClick={handleShareWhatsAppFile}
              disabled={isWorking}
              className="w-full min-h-[60px] rounded-md bg-[#25D366] hover:bg-[#1EBE5D] active:bg-[#169C4B] text-[#052E16] font-extrabold text-lg px-4 py-3 shadow-md flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-70"
            >
              {needsSecondTapToShare ? (
                <Share2 className="w-6 h-6 shrink-0" />
              ) : (
                <MessageCircle className="w-6 h-6 shrink-0" />
              )}
              <span>
                {isWorking
                  ? isGu
                    ? 'PDF તૈયાર થાય છે...'
                    : 'Preparing PDF...'
                  : needsSecondTapToShare
                  ? isGu
                    ? 'હવે WhatsApp માં મોકલો'
                    : 'Tap Now to Open WhatsApp'
                  : isGu
                  ? 'WhatsApp પર PDF મોકલો'
                  : 'Share PDF to WhatsApp'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadOnly}
              disabled={isWorking}
              className="w-full min-h-[48px] rounded-md border border-[#D4C0A1] bg-[#FBF8F2] hover:bg-[#F2E6D3] text-[#7B1E2B] font-semibold text-sm px-4 py-2.5 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <FileDown className="w-4 h-4 shrink-0" />
              <span>{isGu ? 'ફક્ત PDF ડાઉનલોડ કરો' : 'Download PDF Only'}</span>
            </button>

            {statusMessage && (
              <div
                role="status"
                className="border border-[#16A34A]/40 bg-[#ECFDF5] text-[#14532D] px-3.5 py-2.5 text-sm font-medium text-center"
              >
                {statusMessage}
              </div>
            )}
          </div>
        </div>

        {/* Helpful Footer Links */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1 pb-6 text-xs text-[#5E4347]">
          <button
            type="button"
            onClick={handleCopyQuickUrl}
            className="inline-flex items-center gap-1.5 hover:text-[#7B1E2B] underline underline-offset-4 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{isGu ? 'આ સરળ પેજની લિંક કોપી કરો' : 'Copy Quick Share Link'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenStudio}
            className="hover:text-[#7B1E2B] underline underline-offset-4 cursor-pointer"
          >
            {isGu ? 'પૂર્ણ કંકોત્રી એડિટર ખોલો' : 'Open Full Card Studio'}
          </button>
        </div>
      </main>
    </div>
  );
}
