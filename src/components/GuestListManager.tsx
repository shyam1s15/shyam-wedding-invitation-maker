import React, { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  FileDown,
  MessageCircle,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  DayScope,
  FunctionKey,
  GuestInvite,
  HostPreferences,
  Language,
  PartyScope,
  getInvitedFunctions,
  getPartyLabel,
} from '../data/kankotriData';
import { buildShareableInviteUrl, buildWhatsAppMessage } from '../utils/inviteUrl';
import { exportKankotriPdf } from '../utils/exportKankotriPdf';

interface GuestListManagerProps {
  guests: GuestInvite[];
  uiLang: Language;
  prefs: HostPreferences;
  onAddGuests: (newGuests: GuestInvite[]) => void;
  onRemoveGuest: (id: string) => void;
  onPreviewGuest: (guest: GuestInvite) => void;
  defaultPartyScope: PartyScope;
  defaultDayScope: DayScope;
  defaultSelectedEvents: FunctionKey[];
  defaultCardLang: Language;
}

export function GuestListManager({
  guests,
  uiLang,
  prefs,
  onAddGuests,
  onRemoveGuest,
  onPreviewGuest,
  defaultPartyScope,
  defaultDayScope,
  defaultSelectedEvents,
  defaultCardLang,
}: GuestListManagerProps) {
  const isGu = uiLang === 'gu';
  const [bulkNames, setBulkNames] = useState('');
  const [batchParty, setBatchParty] = useState<PartyScope>(defaultPartyScope);
  const [batchDays, setBatchDays] = useState<DayScope>(defaultDayScope);
  const [batchLang, setBatchLang] = useState<Language>(defaultCardLang);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleBulkAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkNames
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const created: GuestInvite[] = lines.map((line, index) => ({
      id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
      guestName: line,
      honorificPrefix: '',
      partyScope: batchParty,
      dayScope: batchDays,
      selectedEvents: batchDays === 'custom' ? defaultSelectedEvents : [],
      language: batchLang,
      createdAt: Date.now() + index,
    }));

    onAddGuests(created);
    setBulkNames('');
  };

  const handleCopyLink = async (guest: GuestInvite) => {
    const url = buildShareableInviteUrl(guest);
    await navigator.clipboard.writeText(url);
    setCopiedId(`link-${guest.id}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyWhatsApp = async (guest: GuestInvite) => {
    const url = buildShareableInviteUrl(guest);
    const fns = getInvitedFunctions(guest.dayScope, guest.selectedEvents, prefs);
    const msg = buildWhatsAppMessage(
      guest.guestName,
      guest.honorificPrefix,
      guest.partyScope,
      guest.dayScope,
      fns,
      guest.language,
      url,
      prefs
    );
    await navigator.clipboard.writeText(msg);
    setCopiedId(`wa-${guest.id}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadRowPdf = async (guest: GuestInvite) => {
    setExportingId(guest.id);
    try {
      const fns = getInvitedFunctions(guest.dayScope, guest.selectedEvents, prefs);
      await exportKankotriPdf({
        guestName: guest.guestName,
        honorificPrefix: guest.honorificPrefix,
        partyScope: guest.partyScope,
        dayScope: guest.dayScope,
        invitedFunctions: fns,
        language: guest.language,
        personalNote: guest.personalNote,
        prefs,
      });
    } finally {
      setExportingId(null);
    }
  };

  const dayLabel = (guest: GuestInvite) => {
    if (guest.dayScope === 'all') return isGu ? '૧૫ અને ૧૬ જાન્યુ. (બધા)' : '15 & 16 Jan (All)';
    if (guest.dayScope === 'day15') return isGu ? '૧૫ જાન્યુ. (હલ્દી, સગાઈ, રાસ)' : '15 Jan Only';
    if (guest.dayScope === 'day16') return isGu ? '૧૬ જાન્યુ. (લગ્ન, ભોજન)' : '16 Jan Only';
    const count = guest.selectedEvents.length;
    return isGu ? `${count} પસંદ કરેલ પ્રસંગ` : `${count} Selected Events`;
  };

  return (
    <section id="guest-list" className="border-t border-[#D9C7AC] pt-12 mt-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#8B6A2A] font-medium">
            {isGu ? 'બહુવિધ મહેમાન નિમંત્રણ' : 'Multi-Guest Invitation Directory'}
          </p>
          <h2
            className={`mt-1 text-2xl sm:text-3xl font-bold text-[#7B1E2B] ${
              isGu ? 'font-gu-display' : 'font-en-display'
            }`}
          >
            {isGu
              ? 'મહેમાનોની યાદી બનાવો અને ૩ પાનાની PDF ડાઉનલોડ કરો'
              : 'Manage Multiple Guests & Download 3-Page PDF Invites'}
          </h2>
        </div>
        <p className="text-sm text-[#5E4347] tabular-nums">
          {guests.length} {isGu ? 'મહેમાનો સાચવેલા છે' : guests.length === 1 ? 'guest saved' : 'guests saved'}
        </p>
      </div>

      {/* Batch Add Form */}
      <form
        onSubmit={handleBulkAdd}
        className="bg-white/75 border border-[#D9C7AC] p-5 sm:p-6 mb-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5">
            <label
              htmlFor="bulk-guest-names"
              className="block text-sm font-semibold text-[#291C1E] mb-1.5"
            >
              {isGu
                ? 'એકસાથે વધુ નામ ઉમેરો (દરેક લાઇનમાં એક નામ)'
                : 'Add Multiple Guest Names (one per line)'}
            </label>
            <textarea
              id="bulk-guest-names"
              rows={3}
              value={bulkNames}
              onChange={(e) => setBulkNames(e.target.value)}
              placeholder={
                isGu
                  ? 'શ્રી રમેશભાઈ પટેલ\nડૉ. મીરા અને રોહન મહેતા\nઅશોકભાઈ કાછડિયા પરિવાર'
                  : 'Shri Rameshbhai Patel\nDr. Meera & Rohan Mehta\nAshokbhai Kachhadiya Family'
              }
              className="w-full bg-[#FBF8F2] border border-[#D4C0A1] px-3.5 py-2.5 text-sm text-[#291C1E] placeholder:text-[#8E7679] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
            />
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="batch-party"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5E4347] mb-1.5"
              >
                {isGu ? 'નિમંત્રણ પ્રકાર' : 'Party Size'}
              </label>
              <select
                id="batch-party"
                value={batchParty}
                onChange={(e) => setBatchParty(e.target.value as PartyScope)}
                className="w-full min-h-[42px] bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-2 text-sm text-[#291C1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
              >
                <option value="single">{isGu ? '૧ વ્યક્તિ (આપશ્રી)' : '1 Person'}</option>
                <option value="couple">{isGu ? '૨ વ્યક્તિ (આપ બંને)' : 'Couple (2)'}</option>
                <option value="family">{isGu ? 'સહકુટુંબ (પરિવાર)' : 'Full Family'}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="batch-days"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5E4347] mb-1.5"
              >
                {isGu ? 'આમંત્રિત દિવસો' : 'Days Invited'}
              </label>
              <select
                id="batch-days"
                value={batchDays}
                onChange={(e) => setBatchDays(e.target.value as DayScope)}
                className="w-full min-h-[42px] bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-2 text-sm text-[#291C1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
              >
                <option value="all">{isGu ? 'બંને દિવસ (૧૫-૧૬)' : 'All Days (15 & 16)'}</option>
                <option value="day15">{isGu ? 'માત્ર ૧૫ જાન્યુઆરી' : '15 Jan Only'}</option>
                <option value="day16">{isGu ? 'માત્ર ૧૬ જાન્યુઆરી' : '16 Jan Only'}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="batch-lang"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5E4347] mb-1.5"
              >
                {isGu ? 'કાર્ડ ભાષા' : 'Card Language'}
              </label>
              <select
                id="batch-lang"
                value={batchLang}
                onChange={(e) => setBatchLang(e.target.value as Language)}
                className="w-full min-h-[42px] bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-2 text-sm text-[#291C1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
              >
                <option value="gu">ગુજરાતી (Gujarati)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-2 lg:pt-6">
            <button
              type="submit"
              disabled={!bulkNames.trim()}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 bg-[#B0243C] hover:bg-[#931B30] disabled:bg-[#D4B8BC] text-white text-sm font-medium px-4 py-2 transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>{isGu ? 'યાદીમાં ઉમેરો' : 'Add Guests'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Saved Guests Directory */}
      {guests.length === 0 ? (
        <div className="border border-dashed border-[#C9B391] bg-white/40 p-8 text-center">
          <p className="text-sm text-[#5E4347]">
            {isGu
              ? 'હજી સુધી કોઈ મહેમાન ઉમેરેલા નથી. ઉપરના બોક્સમાં નામ લખી ઉમેરો અથવા કાર્ડ એડિટરમાંથી "યાદીમાં સાચવો" દબાવો.'
              : 'No guests saved yet. Paste names above or click "Save to Guest List" in the card studio to build your invite list.'}
          </p>
        </div>
      ) : (
        <div className="bg-white/75 border border-[#D9C7AC] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D9C7AC] bg-[#F7EFE2] text-xs uppercase tracking-wider text-[#5E4347]">
                <th className="py-3 px-4 font-semibold">
                  {isGu ? 'મહેમાનનું નામ' : 'Guest Name'}
                </th>
                <th className="py-3 px-4 font-semibold">
                  {isGu ? 'નિમંત્રણ પ્રકાર' : 'Party Scope'}
                </th>
                <th className="py-3 px-4 font-semibold">
                  {isGu ? 'આમંત્રિત પ્રસંગો' : 'Invited Days'}
                </th>
                <th className="py-3 px-4 font-semibold">
                  {isGu ? 'ભાષા' : 'Format'}
                </th>
                <th className="py-3 px-4 font-semibold text-right">
                  {isGu ? 'કાર્યવાહી' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADCCB] text-sm">
              {guests.map((guest) => {
                const fullName = [guest.honorificPrefix, guest.guestName]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <tr key={guest.id} className="hover:bg-[#FBF5EC]/70 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#291C1E]">
                      {fullName}
                    </td>
                    <td className="py-3.5 px-4 text-[#4A2D32]">
                      {getPartyLabel(guest.partyScope, uiLang)}
                    </td>
                    <td className="py-3.5 px-4 text-[#4A2D32] tabular-nums">
                      {dayLabel(guest)}
                    </td>
                    <td className="py-3.5 px-4 text-[#5E4347]">
                      {guest.language === 'gu' ? 'ગુજરાતી' : 'English'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onPreviewGuest(guest)}
                          title={isGu ? 'કાર્ડ પર જુઓ' : 'Preview 3 pages'}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#7B1E2B] border border-[#D4C0A1] hover:bg-[#F7EFE2] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isGu ? 'જુઓ' : 'Preview'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadRowPdf(guest)}
                          disabled={exportingId === guest.id}
                          title={isGu ? '૩ પાનાની PDF ડાઉનલોડ કરો' : 'Download 3-page PDF'}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-[#B0243C] hover:bg-[#931B30] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>
                            {exportingId === guest.id
                              ? isGu
                                ? 'બને છે...'
                                : 'Saving...'
                              : 'PDF'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyLink(guest)}
                          title={isGu ? 'લિંક કોપી કરો' : 'Copy personal link'}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#291C1E] border border-[#D4C0A1] hover:bg-[#F7EFE2] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copiedId === `link-${guest.id}` ? (
                            <Check className="w-3.5 h-3.5 text-[#1E6B43]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === `link-${guest.id}` ? (isGu ? 'કોપી થયું' : 'Copied') : (isGu ? 'લિંક' : 'Link')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyWhatsApp(guest)}
                          title={isGu ? 'WhatsApp સંદેશ કોપી કરો' : 'Copy WhatsApp invite'}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#291C1E] border border-[#D4C0A1] hover:bg-[#F7EFE2] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copiedId === `wa-${guest.id}` ? (
                            <Check className="w-3.5 h-3.5 text-[#1E6B43]" />
                          ) : (
                            <MessageCircle className="w-3.5 h-3.5" />
                          )}
                          <span>WhatsApp</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveGuest(guest.id)}
                          aria-label={isGu ? 'દૂર કરો' : 'Remove guest'}
                          className="p-1.5 text-[#7B5A5F] hover:text-[#B0243C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
