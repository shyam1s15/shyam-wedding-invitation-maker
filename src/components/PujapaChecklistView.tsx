import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Home,
  LogIn,
  LogOut,
  Search,
  Share2,
  Smartphone,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  OperationType,
  PUJAPA_WORKSPACE_TITLE,
  WEDDING_ID,
  auth,
  db,
  emailToKey,
  handleFirestoreError,
  isOwnerEmail,
} from '../lib/firebase';
import {
  PUJAPA_CATEGORIES,
  PUJAPA_ITEMS,
  PujapaCategory,
  PujapaItemDef,
} from '../data/pujapaData';
import { Language } from '../data/kankotriData';
import { getSavedDeviceLabel, saveDeviceLabel } from '../utils/deviceInfo';

interface PujapaItemDoc {
  weddingId: string;
  itemId: string;
  category: PujapaCategory;
  is_received: boolean;
  updated_by_uid: string;
  updated_by_name: string;
  updated_by_device: string;
  updated_at: Timestamp | null;
}

interface AllowedMemberDoc {
  weddingId: string;
  email: string;
  emailKey: string;
  label: string;
  addedByUid: string;
}

interface PujapaChecklistViewProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onBackToStudio: () => void;
  onOpenQuickShare: () => void;
}

type FilterMode = 'all' | 'pending' | 'received';

function formatAuditTime(ts: Timestamp | null, isGu: boolean): string {
  if (!ts) return '';
  try {
    const date = ts.toDate();
    return new Intl.DateTimeFormat(isGu ? 'gu-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

export function PujapaChecklistView({
  language,
  onChangeLanguage,
  onBackToStudio,
  onOpenQuickShare,
}: PujapaChecklistViewProps) {
  const isGu = language === 'gu';

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [workspaceExists, setWorkspaceExists] = useState(false);

  const [activeCategory, setActiveCategory] = useState<PujapaCategory>('dikri_mandva');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchText, setSearchText] = useState('');

  const [itemStates, setItemStates] = useState<Record<string, PujapaItemDoc>>({});
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  const [deviceLabel, setDeviceLabel] = useState<string>(() => getSavedDeviceLabel());
  const [deviceDraft, setDeviceDraft] = useState<string>(() => getSavedDeviceLabel());
  const [editingDevice, setEditingDevice] = useState(false);

  // Owner-only family sharing state
  const [showFamilyPanel, setShowFamilyPanel] = useState(false);
  const [members, setMembers] = useState<AllowedMemberDoc[]>([]);
  const [membersLoaded, setMembersLoaded] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberLabel, setNewMemberLabel] = useState('');
  const [memberBusy, setMemberBusy] = useState(false);

  const workspaceEnsuredRef = useRef(false);
  const isOwner = Boolean(user && user.emailVerified && isOwnerEmail(user.email));

  const showTempInfo = (msg: string) => {
    setInfoBanner(msg);
    window.setTimeout(() => setInfoBanner(null), 3000);
  };

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      setErrorBanner(null);
      if (!currentUser) {
        setHasAccess(false);
        setItemStates({});
        setMembers([]);
        setMembersLoaded(false);
        setWorkspaceExists(false);
        workspaceEnsuredRef.current = false;
      }
    });
    return unsubscribe;
  }, []);

  // Verify access for signed-in user (Owner bypasses lookup; members check their own allowed_emails doc)
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;

    const verifyAccess = async () => {
      if (!user.emailVerified || !user.email) {
        if (!cancelled) {
          setHasAccess(false);
          setCheckingAccess(false);
        }
        return;
      }

      if (isOwnerEmail(user.email)) {
        if (!cancelled) {
          setHasAccess(true);
          setCheckingAccess(false);
        }
        try {
          const wsSnap = await getDoc(doc(db, 'weddings', WEDDING_ID));
          if (!cancelled) {
            setWorkspaceExists(wsSnap.exists());
            workspaceEnsuredRef.current = wsSnap.exists();
          }
        } catch (err) {
          console.error('Workspace check error:', err);
        }
        return;
      }

      setCheckingAccess(true);
      const emailKey = emailToKey(user.email);
      const memberPath = `weddings/${WEDDING_ID}/allowed_emails/${emailKey}`;
      try {
        const snap = await getDoc(doc(db, 'weddings', WEDDING_ID, 'allowed_emails', emailKey));
        if (!cancelled) {
          setHasAccess(snap.exists());
          setCheckingAccess(false);
        }
      } catch (error) {
        if (!cancelled) {
          setHasAccess(false);
          setCheckingAccess(false);
        }
        handleFirestoreError(error, OperationType.GET, memberPath);
      }
    };

    void verifyAccess();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Real-time Firestore listener for all Pujapa item states (single bounded query)
  useEffect(() => {
    if (!authReady || !user || !hasAccess) return;

    const path = `weddings/${WEDDING_ID}/pujapa_items`;
    const itemsQuery = query(
      collection(db, path),
      where('weddingId', '==', WEDDING_ID),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const next: Record<string, PujapaItemDoc> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as PujapaItemDoc;
          next[data.itemId || docSnap.id] = data;
        });
        setItemStates(next);
      },
      (error) => {
        setErrorBanner(
          isGu
            ? 'ડેટા લોડ કરવામાં સમસ્યા આવી. કૃપા કરીને ફરી પ્રયાસ કરો.'
            : 'Unable to sync checklist right now. Please try again.'
        );
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, user, hasAccess, isGu]);

  // Load allowed family emails on demand when owner opens the sharing panel
  useEffect(() => {
    if (!showFamilyPanel || !isOwner || membersLoaded) return;
    let cancelled = false;

    const loadMembers = async () => {
      const path = `weddings/${WEDDING_ID}/allowed_emails`;
      try {
        const q = query(
          collection(db, path),
          where('weddingId', '==', WEDDING_ID),
          limit(50)
        );
        const snap = await getDocs(q);
        if (!cancelled) {
          const list: AllowedMemberDoc[] = [];
          snap.forEach((d) => list.push(d.data() as AllowedMemberDoc));
          setMembers(list);
          setMembersLoaded(true);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    };

    void loadMembers();
    return () => {
      cancelled = true;
    };
  }, [showFamilyPanel, isOwner, membersLoaded]);

  const handleSignIn = async () => {
    setErrorBanner(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!msg.includes('popup-closed-by-user')) {
        setErrorBanner(
          isGu
            ? 'Google સાઇન-ઇન પૂર્ણ થઈ શક્યું નથી. કૃપા કરીને ફરી પ્રયાસ કરો.'
            : 'Google Sign-In could not be completed. Please try again.'
        );
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showTempInfo(isGu ? 'સાઇન-આઉટ થઈ ગયા.' : 'Signed out.');
  };

  const handleSaveDeviceLabel = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = saveDeviceLabel(deviceDraft);
    setDeviceLabel(cleaned);
    setDeviceDraft(cleaned);
    setEditingDevice(false);
    showTempInfo(
      isGu ? `ડિવાઇસ નામ સાચવાયું: ${cleaned}` : `Device label saved: ${cleaned}`
    );
  };

  const handleToggleItem = async (item: PujapaItemDef) => {
    setErrorBanner(null);
    if (!user) {
      setErrorBanner(
        isGu
          ? 'ચેકબોક્સ અપડેટ કરવા અને દરેક ડિવાઇસ પર સાચવવા માટે ઉપરથી Google સાઇન-ઇન કરો.'
          : 'Please sign in with Google above so updates save across all your devices.'
      );
      return;
    }
    if (!hasAccess) {
      setErrorBanner(
        isGu
          ? 'આ Google એકાઉન્ટને હજી પરિવારની યાદીમાં ઉમેર્યું નથી.'
          : 'This Google account is not yet authorized to update the shared checklist.'
      );
      return;
    }

    const existing = itemStates[item.id];
    const nextReceived = !(existing?.is_received ?? false);
    const updaterName = (user.displayName || user.email || 'Family Member')
      .trim()
      .slice(0, 120);
    const updaterDevice = (deviceLabel || getSavedDeviceLabel()).trim().slice(0, 100);
    const itemPath = `weddings/${WEDDING_ID}/pujapa_items/${item.id}`;

    setBusyItemId(item.id);
    try {
      if (existing) {
        await updateDoc(doc(db, 'weddings', WEDDING_ID, 'pujapa_items', item.id), {
          is_received: nextReceived,
          updated_by_uid: user.uid,
          updated_by_name: updaterName,
          updated_by_device: updaterDevice,
          updated_at: serverTimestamp(),
        });
      } else if (isOwner && !workspaceExists && !workspaceEnsuredRef.current) {
        // Atomic first-time bootstrap: create workspace doc + first item state together
        const batch = writeBatch(db);
        const wsRef = doc(db, 'weddings', WEDDING_ID);
        batch.set(wsRef, {
          weddingId: WEDDING_ID,
          title: PUJAPA_WORKSPACE_TITLE.slice(0, 120),
          ownerUid: user.uid,
          ownerEmail: (user.email || '').trim().toLowerCase().slice(0, 200),
          createdAt: serverTimestamp(),
        });
        const itemRef = doc(db, 'weddings', WEDDING_ID, 'pujapa_items', item.id);
        batch.set(itemRef, {
          weddingId: WEDDING_ID,
          itemId: item.id,
          category: item.category,
          is_received: nextReceived,
          updated_by_uid: user.uid,
          updated_by_name: updaterName,
          updated_by_device: updaterDevice,
          updated_at: serverTimestamp(),
        });
        await batch.commit();
        workspaceEnsuredRef.current = true;
        setWorkspaceExists(true);
      } else {
        await setDoc(doc(db, 'weddings', WEDDING_ID, 'pujapa_items', item.id), {
          weddingId: WEDDING_ID,
          itemId: item.id,
          category: item.category,
          is_received: nextReceived,
          updated_by_uid: user.uid,
          updated_by_name: updaterName,
          updated_by_device: updaterDevice,
          updated_at: serverTimestamp(),
        });
      }
    } catch (error) {
      setErrorBanner(
        isGu
          ? 'સેવ કરવામાં ભૂલ આવી. કૃપા કરીને ઇન્ટરનેટ તપાસી ફરી પ્રયાસ કરો.'
          : 'Could not save update. Please check your connection and try again.'
      );
      handleFirestoreError(
        error,
        existing ? OperationType.UPDATE : OperationType.CREATE,
        itemPath
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const handleAddFamilyMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isOwner) return;

    const cleanEmail = newMemberEmail.trim().toLowerCase().slice(0, 200);
    const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailPattern.test(cleanEmail)) {
      setErrorBanner(
        isGu ? 'કૃપા કરીને સાચો Gmail એડ્રેસ લખો.' : 'Please enter a valid email address.'
      );
      return;
    }

    const key = emailToKey(cleanEmail);
    const cleanLabel = newMemberLabel.trim().slice(0, 80);
    const memberPath = `weddings/${WEDDING_ID}/allowed_emails/${key}`;

    setMemberBusy(true);
    setErrorBanner(null);
    try {
      if (!workspaceExists && !workspaceEnsuredRef.current) {
        const batch = writeBatch(db);
        batch.set(doc(db, 'weddings', WEDDING_ID), {
          weddingId: WEDDING_ID,
          title: PUJAPA_WORKSPACE_TITLE.slice(0, 120),
          ownerUid: user.uid,
          ownerEmail: (user.email || '').trim().toLowerCase().slice(0, 200),
          createdAt: serverTimestamp(),
        });
        batch.set(doc(db, 'weddings', WEDDING_ID, 'allowed_emails', key), {
          weddingId: WEDDING_ID,
          email: cleanEmail,
          emailKey: key,
          label: cleanLabel,
          addedByUid: user.uid,
          createdAt: serverTimestamp(),
        });
        await batch.commit();
        workspaceEnsuredRef.current = true;
        setWorkspaceExists(true);
      } else {
        await setDoc(doc(db, 'weddings', WEDDING_ID, 'allowed_emails', key), {
          weddingId: WEDDING_ID,
          email: cleanEmail,
          emailKey: key,
          label: cleanLabel,
          addedByUid: user.uid,
          createdAt: serverTimestamp(),
        });
      }

      setMembers((prev) => [
        ...prev.filter((m) => m.emailKey !== key),
        {
          weddingId: WEDDING_ID,
          email: cleanEmail,
          emailKey: key,
          label: cleanLabel,
          addedByUid: user.uid,
        },
      ]);
      setNewMemberEmail('');
      setNewMemberLabel('');
      showTempInfo(
        isGu
          ? `${cleanEmail} ને ઍક્સેસ આપવામાં આવ્યો.`
          : `Added ${cleanEmail} to family access.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, memberPath);
    } finally {
      setMemberBusy(false);
    }
  };

  const handleRemoveFamilyMember = async (member: AllowedMemberDoc) => {
    if (!isOwner) return;
    const memberPath = `weddings/${WEDDING_ID}/allowed_emails/${member.emailKey}`;
    setMemberBusy(true);
    try {
      await deleteDoc(doc(db, 'weddings', WEDDING_ID, 'allowed_emails', member.emailKey));
      setMembers((prev) => prev.filter((m) => m.emailKey !== member.emailKey));
      showTempInfo(
        isGu ? `${member.email} દૂર કર્યા.` : `Removed ${member.email}.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, memberPath);
    } finally {
      setMemberBusy(false);
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<PujapaCategory, { total: number; received: number }> = {
      dikri_mandva: { total: 0, received: 0 },
      dikra_lagn: { total: 0, received: 0 },
    };
    for (const item of PUJAPA_ITEMS) {
      counts[item.category].total += 1;
      if (itemStates[item.id]?.is_received) {
        counts[item.category].received += 1;
      }
    }
    return counts;
  }, [itemStates]);

  const activeMeta =
    PUJAPA_CATEGORIES.find((c) => c.id === activeCategory) ?? PUJAPA_CATEGORIES[0];

  const filteredItems = useMemo(() => {
    const needle = searchText.trim().toLowerCase();
    return PUJAPA_ITEMS.filter((item) => {
      if (item.category !== activeCategory) return false;
      const received = Boolean(itemStates[item.id]?.is_received);
      if (filterMode === 'received' && !received) return false;
      if (filterMode === 'pending' && received) return false;
      if (needle) {
        return (
          item.nameGu.toLowerCase().includes(needle) ||
          item.nameEn.toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [activeCategory, filterMode, searchText, itemStates]);

  const marketItems = filteredItems.filter((i) => i.subgroup === 'market');
  const homeItems = filteredItems.filter((i) => i.subgroup === 'home');

  const activeStats = categoryCounts[activeCategory];
  const activePct =
    activeStats.total > 0
      ? Math.round((activeStats.received / activeStats.total) * 100)
      : 0;

  const renderItemRow = (item: PujapaItemDef, index: number) => {
    const state = itemStates[item.id];
    const isReceived = Boolean(state?.is_received);
    const isBusy = busyItemId === item.id;
    const timeStr = state ? formatAuditTime(state.updated_at, isGu) : '';

    return (
      <li
        key={item.id}
        className={`px-4 py-3.5 transition-colors ${
          isReceived ? 'bg-[#F4FAF6]' : 'bg-white hover:bg-[#FCF9F2]'
        }`}
      >
        <label className="flex items-start gap-3.5 cursor-pointer select-none min-h-[36px]">
          <input
            type="checkbox"
            checked={isReceived}
            disabled={isBusy}
            onChange={() => void handleToggleItem(item)}
            className="mt-1 h-5 w-5 shrink-0 accent-[#16803C] cursor-pointer disabled:opacity-60"
            aria-label={isGu ? item.nameGu : `${item.nameGu} (${item.nameEn})`}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <span
                className={`text-sm sm:text-base font-medium leading-snug ${
                  isGu ? 'font-gu-body' : 'font-ui'
                } ${
                  isReceived
                    ? 'line-through text-[#4D6B57]'
                    : 'text-[#291C1E]'
                }`}
              >
                <span className="text-xs text-[#8B6A2A] font-semibold mr-2 tabular-nums">
                  {index + 1}.
                </span>
                {item.nameGu}
              </span>
              {isBusy && (
                <span className="text-[11px] text-[#8B6A2A] whitespace-nowrap shrink-0">
                  {isGu ? 'સેવ થાય છે...' : 'Saving...'}
                </span>
              )}
            </div>

            {!isGu && (
              <p className="text-xs text-[#6B5054] mt-0.5 leading-snug">{item.nameEn}</p>
            )}

            {/* Compact Device & Who Updated Audit Line */}
            {state ? (
              <p className="mt-1 text-[11px] text-[#5E4347]/90 leading-snug flex items-center gap-1.5 flex-wrap">
                <Smartphone className="w-3 h-3 shrink-0 text-[#8B6A2A]" />
                <span>
                  {isReceived
                    ? isGu
                      ? 'મળી ગયું'
                      : 'Received'
                    : isGu
                    ? 'બાકી રાખ્યું'
                    : 'Unchecked'}
                  {' · '}
                  <span className="font-semibold text-[#7B1E2B]">
                    {state.updated_by_device}
                  </span>
                  {' · '}
                  {state.updated_by_name}
                  {timeStr ? ` · ${timeStr}` : ''}
                </span>
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-[#8E7679]">
                {isGu ? 'હજી અપડેટ થયું નથી' : 'Not updated yet'}
              </p>
            )}
          </div>
        </label>
      </li>
    );
  };

  return (
    <div className="min-h-screen bg-[#F4ECE0] text-[#291C1E]">
      {/* Strict 3-Zone Top Header */}
      <header className="border-b border-[#D9C7AC] bg-[#FBF6EE]/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBackToStudio}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#7B1E2B] hover:text-[#B0243C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">
              {isGu ? 'કંકોત્રી સ્ટુડિયો' : 'Card Studio'}
            </span>
            <span className="sm:hidden">{isGu ? 'પાછા' : 'Back'}</span>
          </button>

          <span className="font-en-display text-lg sm:text-xl font-bold text-[#7B1E2B] whitespace-nowrap shrink-0">
            Shyam &amp; Nilakshi
          </span>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className="inline-flex border border-[#D4C0A1] bg-white/80 p-0.5"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => onChangeLanguage('gu')}
                className={`px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  language === 'gu'
                    ? 'bg-[#B0243C] text-white'
                    : 'text-[#5E4347] hover:text-[#291C1E]'
                }`}
              >
                ગુજ.
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-[#B0243C] text-white'
                    : 'text-[#5E4347] hover:text-[#291C1E]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenQuickShare}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{isGu ? 'WhatsApp શેર' : 'Quick Send'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Page Heading */}
        <div className="border-b border-[#D9C7AC] pb-6">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8B6A2A] font-medium">
            {isGu ? 'લગ્નની તૈયારીઓ → પૂજાપા' : 'Wedding Preparations → Pujapa'}
          </p>
          <h1
            className={`mt-1.5 text-3xl sm:text-4xl font-bold text-[#7B1E2B] ${
              isGu ? 'font-gu-display' : 'font-en-display'
            }`}
          >
            {isGu ? 'પૂજા સામગ્રીની ચેકલિસ્ટ' : 'Pujapa Preparation Checklist'}
          </h1>
          <p className="mt-2 text-sm text-[#4A2D32] max-w-2xl">
            {isGu
              ? 'તમે જે પણ વસ્તુ પર ટિક (is_received) કરશો તે બધા ડિવાઇસ પર તરત જ સેવ રહેશે, અને નીચે કયા ડિવાઇસમાંથી અપડેટ થયું તે દેખાશે.'
              : 'Every checkbox syncs automatically across days and devices, with a small note beneath each item showing who updated it and from which device.'}
          </p>
        </div>

        {/* Cloud Sync & Device Identity Card */}
        <section className="bg-white/85 border border-[#D9C7AC] p-4 sm:p-5 space-y-3">
          {!authReady ? (
            <p className="text-sm text-[#5E4347]">
              {isGu ? 'તપાસી રહ્યા છીએ...' : 'Connecting to sync service...'}
            </p>
          ) : !user ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#7B1E2B]">
                  {isGu
                    ? 'બધા ડિવાઇસ પર સેવ રાખવા Google સાઇન-ઇન કરો'
                    : 'Sign in with Google to sync across devices'}
                </p>
                <p className="text-xs text-[#5E4347] mt-0.5">
                  {isGu
                    ? 'સાઇન-ઇન કર્યા પછી તમે ટિક કરેલી વિગત ૧–૨ દિવસ પછી કે બીજા મોબાઈલમાં પણ એમ જ રહેશે.'
                    : 'Sign in once on each phone or computer so checked items stay saved and attributed to the right device.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#B0243C] hover:bg-[#931B30] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>{isGu ? 'Google સાઇન-ઇન' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : checkingAccess ? (
            <p className="text-sm text-[#5E4347]">
              {isGu ? 'એક્સેસ ચકાસી રહ્યા છીએ...' : 'Verifying family access...'}
            </p>
          ) : !hasAccess ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#7B1E2B]">
                  {isGu ? 'એક્સેસ મંજૂર નથી' : 'Access Not Enabled Yet'}
                </p>
                <p className="text-xs text-[#5E4347] mt-0.5">
                  {isGu
                    ? `${user.email} ને હજી આ ચેકલિસ્ટ માટે ઉમેરવામાં આવ્યું નથી. કૃપા કરીને શ્યામને આ ઈમેલ ઉમેરવા કહો.`
                    : `${user.email} has not been added to this family checklist yet. Ask the host to add your email under Share with Family.`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D4C0A1] text-xs font-semibold text-[#5E4347] hover:bg-[#F5EBDC] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isGu ? 'સાઇન-આઉટ' : 'Sign out'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-[#3F2428] space-y-0.5">
                  <p>
                    <span className="font-semibold text-[#166534]">
                      {isGu ? 'ક્લાઉડ સિંક ચાલુ છે' : 'Cloud sync active'}
                    </span>
                    {' · '}
                    <span>{user.displayName || user.email}</span>
                  </p>
                  <p className="text-xs text-[#5E4347] flex items-center gap-1.5 flex-wrap">
                    <Smartphone className="w-3.5 h-3.5 text-[#8B6A2A]" />
                    <span>
                      {isGu ? 'આ ડિવાઇસ:' : 'This device:'}{' '}
                      <strong className="text-[#7B1E2B]">{deviceLabel}</strong>
                    </span>
                    {!editingDevice && (
                      <button
                        type="button"
                        onClick={() => {
                          setDeviceDraft(deviceLabel);
                          setEditingDevice(true);
                        }}
                        className="underline underline-offset-2 text-[#B0243C] hover:text-[#7B1E2B] ml-1 cursor-pointer"
                      >
                        {isGu ? 'નામ બદલો' : 'Rename'}
                      </button>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setShowFamilyPanel((s) => !s)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4C0A1] bg-[#FBF8F2] hover:bg-[#F5EBDC] text-xs font-semibold text-[#7B1E2B] cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>
                        {isGu ? 'પરિવાર સાથે શેર કરો' : 'Share with Family'}
                      </span>
                      {showFamilyPanel ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4C0A1] bg-white hover:bg-[#F5EBDC] text-xs font-medium text-[#5E4347] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isGu ? 'સાઇન-આઉટ' : 'Sign out'}</span>
                  </button>
                </div>
              </div>

              {editingDevice && (
                <form
                  onSubmit={handleSaveDeviceLabel}
                  className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EADCCB]"
                >
                  <input
                    type="text"
                    value={deviceDraft}
                    maxLength={100}
                    onChange={(e) => setDeviceDraft(e.target.value)}
                    placeholder={isGu ? "દા.ત. શ્યામનો ફોન" : "e.g. Shyam's iPhone"}
                    className="flex-1 min-w-[180px] bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-1.5 text-sm text-[#291C1E]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-[#B0243C] text-white text-xs font-semibold cursor-pointer"
                  >
                    {isGu ? 'સાચવો' : 'Save Name'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingDevice(false)}
                    className="px-3 py-1.5 border border-[#D4C0A1] text-xs text-[#5E4347] cursor-pointer"
                  >
                    {isGu ? 'રદ કરો' : 'Cancel'}
                  </button>
                </form>
              )}

              {/* Owner-only family member access management */}
              {isOwner && showFamilyPanel && (
                <div className="pt-3 border-t border-[#EADCCB] space-y-3">
                  <p className="text-xs text-[#5E4347]">
                    {isGu
                      ? 'પરિવારના સભ્યોનો Gmail એડ્રેસ ઉમેરો જેથી તેઓ પોતાના મોબાઈલ પરથી ટિક કરી શકે:'
                      : 'Add family members’ Google emails so they can also check off items from their own phones:'}
                  </p>
                  <form
                    onSubmit={(e) => void handleAddFamilyMember(e)}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2"
                  >
                    <input
                      type="email"
                      required
                      maxLength={200}
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="family@gmail.com"
                      className="sm:col-span-6 bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      maxLength={80}
                      value={newMemberLabel}
                      onChange={(e) => setNewMemberLabel(e.target.value)}
                      placeholder={isGu ? 'નામ (દા.ત. મમ્મી)' : 'Label (e.g. Mummy)'}
                      className="sm:col-span-4 bg-[#FBF8F2] border border-[#D4C0A1] px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={memberBusy}
                      className="sm:col-span-2 bg-[#7B1E2B] hover:bg-[#611520] text-white text-xs font-semibold px-3 py-2 cursor-pointer disabled:opacity-60"
                    >
                      {isGu ? 'ઉમેરો' : 'Add'}
                    </button>
                  </form>

                  {members.length > 0 ? (
                    <ul className="divide-y divide-[#EADCCB] border border-[#EADCCB] bg-[#FBF8F2]">
                      {members.map((m) => (
                        <li
                          key={m.emailKey}
                          className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-[#291C1E]">{m.email}</span>
                            {m.label && (
                              <span className="text-[#5E4347]"> · {m.label}</span>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={memberBusy}
                            onClick={() => void handleRemoveFamilyMember(m)}
                            className="p-1 text-[#7B1E2B] hover:text-[#B0243C] cursor-pointer"
                            aria-label={`Remove ${m.email}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#8E7679]">
                      {isGu
                        ? 'હજી કોઈ વધારાનું ઈમેલ ઉમેર્યું નથી.'
                        : 'No extra family emails added yet.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {errorBanner && (
            <div
              role="alert"
              className="border border-[#B0243C]/40 bg-[#FEF2F2] text-[#7B1E2B] px-3 py-2 text-xs sm:text-sm font-medium"
            >
              {errorBanner}
            </div>
          )}

          {infoBanner && (
            <div
              role="status"
              className="border border-[#16A34A]/40 bg-[#ECFDF5] text-[#14532D] px-3 py-2 text-xs sm:text-sm font-medium"
            >
              {infoBanner}
            </div>
          )}
        </section>

        {/* Two Pujapa Category Tabs */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          role="tablist"
          aria-label="Pujapa lists"
        >
          {PUJAPA_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const stats = categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`p-4 border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#7B1E2B] bg-[#7B1E2B] text-white'
                    : 'border-[#D9C7AC] bg-white/80 text-[#291C1E] hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2
                      className={`text-base sm:text-lg font-bold ${
                        isGu ? 'font-gu-display text-lg' : 'font-en-display text-xl'
                      }`}
                    >
                      {isGu ? cat.titleGu : cat.titleEn}
                    </h2>
                    <p
                      className={`text-xs mt-0.5 ${
                        active ? 'text-white/85' : 'text-[#5E4347]'
                      }`}
                    >
                      {isGu ? cat.subtitleGu : cat.subtitleEn}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums shrink-0 ${
                      active ? 'text-white' : 'text-[#7B1E2B]'
                    }`}
                  >
                    {stats.received}/{stats.total}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Progress, Filter & Search Bar */}
        <div className="bg-white/80 border border-[#D9C7AC] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-semibold text-[#7B1E2B] tabular-nums">
              {isGu
                ? `મળી ગઈ: ${activeStats.received} / ${activeStats.total} (${activePct}%)`
                : `Received: ${activeStats.received} of ${activeStats.total} (${activePct}%)`}
            </span>
            <span className="text-xs text-[#5E4347]">
              {isGu ? activeMeta.sourceNoteGu : activeMeta.sourceNoteEn}
            </span>
          </div>

          <div className="w-full h-2 bg-[#EDE2D0] overflow-hidden">
            <div
              className="h-full bg-[#16803C] transition-all duration-300"
              style={{ width: `${activePct}%` }}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8E7679] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={isGu ? 'વસ્તુ શોધો...' : 'Search item...'}
                className="w-full bg-[#FBF8F2] border border-[#D4C0A1] pl-9 pr-3 py-2 text-sm text-[#291C1E] placeholder:text-[#8E7679] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0243C]"
              />
            </div>

            <div className="inline-flex border border-[#D4C0A1] bg-[#FBF8F2] p-0.5 self-start sm:self-auto">
              {[
                { id: 'all' as FilterMode, gu: 'બધું', en: 'All' },
                { id: 'pending' as FilterMode, gu: 'બાકી', en: 'Pending' },
                { id: 'received' as FilterMode, gu: 'મળી ગઈ', en: 'Received' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    filterMode === tab.id
                      ? 'bg-[#B0243C] text-white'
                      : 'text-[#5E4347] hover:text-[#291C1E]'
                  }`}
                >
                  {isGu ? tab.gu : tab.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Checklist Items */}
        <section className="space-y-6">
          {marketItems.length > 0 && (
            <div className="border border-[#D9C7AC] bg-white overflow-hidden">
              <div className="px-4 py-3 bg-[#FBF5E8] border-b border-[#D9C7AC] flex items-center justify-between">
                <h3
                  className={`text-base font-bold text-[#7B1E2B] ${
                    isGu ? 'font-gu-display' : 'font-en-display text-lg'
                  }`}
                >
                  {isGu ? 'પૂજા સામગ્રીની યાદી' : 'Puja Samagri Items'}
                </h3>
                <span className="text-xs text-[#5E4347] tabular-nums">
                  {marketItems.length} {isGu ? 'વસ્તુઓ' : 'items'}
                </span>
              </div>
              <ul className="divide-y divide-[#EADCCB]">
                {marketItems.map((item, idx) => renderItemRow(item, idx))}
              </ul>
            </div>
          )}

          {/* Items to bring from home */}
          {homeItems.length > 0 && (
            <div className="border border-[#B08A3E]/70 bg-white overflow-hidden">
              <div className="px-4 py-3 bg-[#FAF1DE] border-b border-[#B08A3E]/50 flex items-center justify-between">
                <h3
                  className={`text-base font-bold text-[#7B1E2B] inline-flex items-center gap-2 ${
                    isGu ? 'font-gu-display' : 'font-en-display text-lg'
                  }`}
                >
                  <Home className="w-4 h-4 text-[#8B6A2A]" />
                  <span>
                    {isGu
                      ? 'ઘરે થી આટલી સામગ્રી લેવી'
                      : 'Items to Bring From Home'}
                  </span>
                </h3>
                <span className="text-xs text-[#8B6A2A] tabular-nums">
                  {homeItems.length} {isGu ? 'વસ્તુઓ' : 'items'}
                </span>
              </div>
              <ul className="divide-y divide-[#EADCCB]">
                {homeItems.map((item, idx) =>
                  renderItemRow(item, marketItems.length + idx)
                )}
              </ul>
            </div>
          )}

          {filteredItems.length === 0 && (
            <div className="border border-[#D9C7AC] bg-white/80 p-8 text-center text-sm text-[#5E4347]">
              {isGu
                ? 'આ ફિલ્ટરમાં કોઈ વસ્તુ મળી નથી.'
                : 'No items match the current filter.'}
            </div>
          )}

          {activeMeta.closingNoteGu && (
            <p className="text-xs text-[#5E4347] text-center italic">
              {isGu ? activeMeta.closingNoteGu : activeMeta.closingNoteEn}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
