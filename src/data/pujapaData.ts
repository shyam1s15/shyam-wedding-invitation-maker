export type PujapaCategory = 'dikri_mandva' | 'dikra_lagn';
export type PujapaSubGroup = 'market' | 'home';

export interface PujapaItemDef {
  id: string;
  category: PujapaCategory;
  subgroup: PujapaSubGroup;
  nameGu: string;
  nameEn: string;
}

export interface PujapaCategoryMeta {
  id: PujapaCategory;
  titleGu: string;
  titleEn: string;
  subtitleGu: string;
  subtitleEn: string;
  sourceNoteGu: string;
  sourceNoteEn: string;
  closingNoteGu?: string;
  closingNoteEn?: string;
}

export const PUJAPA_CATEGORIES: PujapaCategoryMeta[] = [
  {
    id: 'dikri_mandva',
    titleGu: 'દીકરી ના માંડવા ની પૂજા સામગ્રી',
    titleEn: "Bride's Mandva Pujapa List",
    subtitleGu: 'યાદી મુજબ: પંડ્યા રાજુભાઈ બ્રાહ્મણ, જૂનાગઢ',
    subtitleEn: 'Per Pandya Rajubhai Brahman, Junagadh',
    sourceNoteGu: '૨૨/૧૨ · ૭:૩૧ PM',
    sourceNoteEn: '22 Dec · 7:31 PM',
    closingNoteGu: 'આ બધી પૂજા સામગ્રી છેલ્લે સુધી આવી ગઈ છે.',
    closingNoteEn: 'Complete list included through the end of the ceremony.',
  },
  {
    id: 'dikra_lagn',
    titleGu: 'દીકરા ના લગ્ન ની પૂજા સામગ્રી',
    titleEn: "Groom's Wedding Pujapa List",
    subtitleGu: 'યાદી મુજબ: પંડ્યા રાજુભાઈ બ્રાહ્મણ, જૂનાગઢ',
    subtitleEn: 'Per Pandya Rajubhai Brahman, Junagadh',
    sourceNoteGu: '૨૨/૧૨ · ૭:૩૧–૭:૪૫ PM',
    sourceNoteEn: '22 Dec · 7:31–7:45 PM',
  },
];

export const PUJAPA_ITEMS: PujapaItemDef[] = [
  // ---------------------------------------------------------------------------
  // LIST 1: દીકરી ના માંડવા ની પૂજા સામગ્રી (Main Puja Items)
  // ---------------------------------------------------------------------------
  { id: 'dikri_01', category: 'dikri_mandva', subgroup: 'market', nameGu: 'ઘર ના ગણપતિ', nameEn: 'Home Ganpati idol' },
  { id: 'dikri_02', category: 'dikri_mandva', subgroup: 'market', nameGu: 'શ્રીફળ 11 નગ', nameEn: 'Coconuts (Shrifal) — 11 pcs' },
  { id: 'dikri_03', category: 'dikri_mandva', subgroup: 'market', nameGu: 'તુલસી પાન અને આંબા પાન 25 અને નાગરવેલ પાન 11', nameEn: 'Tulsi & Mango leaves (25) + Betel leaves (11)' },
  { id: 'dikri_04', category: 'dikri_mandva', subgroup: 'market', nameGu: 'છૂટા ફૂલ', nameEn: 'Loose flowers' },
  { id: 'dikri_05', category: 'dikri_mandva', subgroup: 'market', nameGu: 'ધરો', nameEn: 'Durva grass (Dharo)' },
  { id: 'dikri_06', category: 'dikri_mandva', subgroup: 'market', nameGu: 'અબીલ, ગુલાલ, કંકુ 10 વાળા પેકેટ', nameEn: 'Abil, Gulal, Kunku (₹10 packets)' },
  { id: 'dikri_07', category: 'dikri_mandva', subgroup: 'market', nameGu: 'તર્જ 60 ગ્રામ, લવિંગ 60 ગ્રામ, ઈલાયચી 60 ગ્રામ', nameEn: 'Cinnamon (60g), Cloves (60g), Cardamom (60g)' },
  { id: 'dikri_08', category: 'dikri_mandva', subgroup: 'market', nameGu: 'કાજુ 80 ગ્રામ, કિસમિસ 80 ગ્રામ, બદામ 80 ગ્રામ', nameEn: 'Cashews (80g), Raisins (80g), Almonds (80g)' },
  { id: 'dikri_09', category: 'dikri_mandva', subgroup: 'market', nameGu: 'સોપારી 1 કીલો', nameEn: 'Betel nuts (Sopari) — 1 kg' },
  { id: 'dikri_10', category: 'dikri_mandva', subgroup: 'market', nameGu: 'રૂ અને બૉકસ અને અગરબત્તી', nameEn: 'Cotton, matchbox & incense sticks' },
  { id: 'dikri_11', category: 'dikri_mandva', subgroup: 'market', nameGu: 'સ્થાપન - લાલ 2 સફેદ 1', nameEn: 'Sthapan cloth — Red (2), White (1)' },
  { id: 'dikri_12', category: 'dikri_mandva', subgroup: 'market', nameGu: 'માણેક સ્તંભ 1', nameEn: 'Manek Stambh — 1' },
  { id: 'dikri_13', category: 'dikri_mandva', subgroup: 'market', nameGu: 'મીંઢોળ 1 સાદો અને 1મોતી વાળો', nameEn: 'Mindhol — 1 plain & 1 pearl' },
  { id: 'dikri_14', category: 'dikri_mandva', subgroup: 'market', nameGu: 'ડોલ 1', nameEn: 'Bucket (Dol) — 1' },
  { id: 'dikri_15', category: 'dikri_mandva', subgroup: 'market', nameGu: 'માટી ખેતર ની', nameEn: 'Farm soil (Khetar mati)' },
  { id: 'dikri_16', category: 'dikri_mandva', subgroup: 'market', nameGu: 'વાસ ડાળી 1', nameEn: 'Bamboo branch (Vans dali) — 1' },
  { id: 'dikri_17', category: 'dikri_mandva', subgroup: 'market', nameGu: 'પીપલ ડાળી', nameEn: 'Peepal branch (Pipal dali)' },
  { id: 'dikri_18', category: 'dikri_mandva', subgroup: 'market', nameGu: 'પાજરવો ડાળી', nameEn: 'Pajarvo branch (Pajarvo dali)' },
  { id: 'dikri_19', category: 'dikri_mandva', subgroup: 'market', nameGu: 'સૂપડું 1', nameEn: 'Winnowing basket (Supdu) — 1' },
  { id: 'dikri_20', category: 'dikri_mandva', subgroup: 'market', nameGu: 'જવ 100 ગ્રામ, તલ 50 ગ્રામ', nameEn: 'Barley (100g), Sesame (50g)' },
  { id: 'dikri_21', category: 'dikri_mandva', subgroup: 'market', nameGu: 'મધ સીસી 1 નાની', nameEn: 'Small honey bottle — 1' },
  { id: 'dikri_22', category: 'dikri_mandva', subgroup: 'market', nameGu: 'સપ્તપદી સોપારી ડેકોરેશન વાળી', nameEn: 'Decorated Saptapadi betel nuts' },
  { id: 'dikri_23', category: 'dikri_mandva', subgroup: 'market', nameGu: 'ઈન્ડિયા પીડિયા 1 જોડી', nameEn: 'Indiya Pidiya — 1 pair' },
  { id: 'dikri_24', category: 'dikri_mandva', subgroup: 'market', nameGu: 'સંપુટતિયાં 1 જોડી', nameEn: 'Samputiya — 1 pair' },
  { id: 'dikri_25', category: 'dikri_mandva', subgroup: 'market', nameGu: 'વર માળા 1 લેવી', nameEn: 'Varmala (garland) — 1' },
  { id: 'dikri_26', category: 'dikri_mandva', subgroup: 'market', nameGu: '25 ના સિક્કા', nameEn: 'Coins — 25 pcs' },
  { id: 'dikri_27', category: 'dikri_mandva', subgroup: 'market', nameGu: '1 લીલુ સ્થાપન મામાટ નું', nameEn: 'Green Sthapan cloth (for Mameru/Mamat) — 1' },
  { id: 'dikri_28', category: 'dikri_mandva', subgroup: 'market', nameGu: 'પંચ મૂર્ત - દહી, ઘી, શકાર, મધ, દુધ 1 વાટકો બનાવું', nameEn: 'Panchamrit (curd, ghee, sugar, honey, milk) — 1 bowl' },
  { id: 'dikri_29', category: 'dikri_mandva', subgroup: 'market', nameGu: 'ચોખા સવા કિલો', nameEn: 'Rice — 1.25 kg' },
  { id: 'dikri_30', category: 'dikri_mandva', subgroup: 'market', nameGu: 'મગ 500 ગ્રામ', nameEn: 'Moong beans — 500g' },
  { id: 'dikri_31', category: 'dikri_mandva', subgroup: 'market', nameGu: 'ઘઉં સવા કિલો', nameEn: 'Wheat — 1.25 kg' },

  // LIST 1: ઘરે થી આટલી સામગ્રી લેવી ⭐
  { id: 'dikri_32', category: 'dikri_mandva', subgroup: 'home', nameGu: 'ખેતલિયો પાણો 1', nameEn: 'Khetliyo stone — 1' },
  { id: 'dikri_33', category: 'dikri_mandva', subgroup: 'home', nameGu: 'થાળી 5', nameEn: 'Plates (Thali) — 5' },
  { id: 'dikri_34', category: 'dikri_mandva', subgroup: 'home', nameGu: 'વાટકા નાના 8', nameEn: 'Small bowls (Vatka) — 8' },
  { id: 'dikri_35', category: 'dikri_mandva', subgroup: 'home', nameGu: 'ચમચી 5', nameEn: 'Spoons (Chamchi) — 5' },
  { id: 'dikri_36', category: 'dikri_mandva', subgroup: 'home', nameGu: 'ત્રાંબા ત્રાસ 1', nameEn: 'Copper platter (Tramba tras) — 1' },
  { id: 'dikri_37', category: 'dikri_mandva', subgroup: 'home', nameGu: 'ત્રાંબા લોટી 1', nameEn: 'Copper loti (Tramba loti) — 1' },

  // ---------------------------------------------------------------------------
  // LIST 2: દીકરા ના લગ્ન ની પૂજા સામગ્રી (Main Puja Items)
  // ---------------------------------------------------------------------------
  { id: 'dikra_01', category: 'dikra_lagn', subgroup: 'market', nameGu: 'શ્રીફળ 5', nameEn: 'Coconuts (Shrifal) — 5 pcs' },
  { id: 'dikra_02', category: 'dikra_lagn', subgroup: 'market', nameGu: 'છૂટા ફૂલ', nameEn: 'Loose flowers' },
  { id: 'dikra_03', category: 'dikra_lagn', subgroup: 'market', nameGu: 'તુલસી પાન અને આંબા પાન 25', nameEn: 'Tulsi & Mango leaves — 25' },
  { id: 'dikra_04', category: 'dikra_lagn', subgroup: 'market', nameGu: 'અબીલ, ગુલાલ, કંકુ 10 વાળા પેકેટ લેવા', nameEn: 'Abil, Gulal, Kunku (₹10 packets)' },
  { id: 'dikra_05', category: 'dikra_lagn', subgroup: 'market', nameGu: 'તર્જ 60 ગ્રામ, લવિંગ 60 ગ્રામ, ઈલાયચી 60 ગ્રામ', nameEn: 'Cinnamon (60g), Cloves (60g), Cardamom (60g)' },
  { id: 'dikra_06', category: 'dikra_lagn', subgroup: 'market', nameGu: 'કાજુ 80 ગ્રામ, કિસમિસ 80, બદામ 80 ગ્રામ', nameEn: 'Cashews (80g), Raisins (80g), Almonds (80g)' },
  { id: 'dikra_07', category: 'dikra_lagn', subgroup: 'market', nameGu: 'માણેક સ્તંભ 1', nameEn: 'Manek Stambh — 1' },
  { id: 'dikra_08', category: 'dikra_lagn', subgroup: 'market', nameGu: 'અતર પટ 1 લેવો', nameEn: 'Atarpat cloth — 1' },
  { id: 'dikra_09', category: 'dikra_lagn', subgroup: 'market', nameGu: 'વર માળા 1', nameEn: 'Varmala (garland) — 1' },
  { id: 'dikra_10', category: 'dikra_lagn', subgroup: 'market', nameGu: 'મીંઢોળ 1 સાદો અને 1 મોતી વાળો', nameEn: 'Mindhol — 1 plain & 1 pearl' },
  { id: 'dikra_11', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ડોલ 1 નાની માંડવો રોપવા માટે', nameEn: 'Small bucket (for Mandvo Ropan) — 1' },
  { id: 'dikra_12', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ખેતર માટી', nameEn: 'Farm soil (Khetar mati)' },
  { id: 'dikra_13', category: 'dikra_lagn', subgroup: 'market', nameGu: 'સંપુટ તિયાં 1', nameEn: 'Samputiya — 1' },
  { id: 'dikra_14', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ઈન્ડિયા પિંડયાં જોડી 1', nameEn: 'Indiya Pidiya — 1 pair' },
  { id: 'dikra_15', category: 'dikra_lagn', subgroup: 'market', nameGu: 'હસ્ત મેળાપ રૂમાલ 1 અને 1 સફેદ સાદો રૂમાલ', nameEn: 'Hasta Melap handkerchief (1) + plain white handkerchief (1)' },
  { id: 'dikra_16', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ઊપણી 1 લેવી', nameEn: 'Upni — 1' },
  { id: 'dikra_17', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ઘી 500 ગ્રામ', nameEn: 'Ghee — 500g' },
  { id: 'dikra_18', category: 'dikra_lagn', subgroup: 'market', nameGu: 'રૂ અને બૉકસ અને અગરબત્તી', nameEn: 'Cotton, matchbox & incense sticks' },
  { id: 'dikra_19', category: 'dikra_lagn', subgroup: 'market', nameGu: 'મગ 500 ગ્રામ', nameEn: 'Moong beans — 500g' },
  { id: 'dikra_20', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ચોખા પૂજા માટે', nameEn: 'Rice (for puja)' },
  { id: 'dikra_21', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ઘઉં સવા કિલો', nameEn: 'Wheat — 1.25 kg' },
  { id: 'dikra_22', category: 'dikra_lagn', subgroup: 'market', nameGu: 'સ્થાપન લાલ 1', nameEn: 'Red Sthapan cloth — 1' },
  { id: 'dikra_23', category: 'dikra_lagn', subgroup: 'market', nameGu: 'અતર 1 સીસી નાની', nameEn: 'Small Attar perfume bottle — 1' },
  { id: 'dikra_24', category: 'dikra_lagn', subgroup: 'market', nameGu: 'કોડી 11 નગ', nameEn: 'Cowrie shells (Kodi) — 11 pcs' },
  { id: 'dikra_25', category: 'dikra_lagn', subgroup: 'market', nameGu: 'ચણોઠી 11 નગ', nameEn: 'Chanothi seeds — 11 pcs' },
  { id: 'dikra_26', category: 'dikra_lagn', subgroup: 'market', nameGu: '1 વાટકો દુધ, ઘી, શકાર, મધ, દહી', nameEn: 'Panchamrit (milk, ghee, sugar, honey, curd) — 1 bowl' },
  { id: 'dikra_27', category: 'dikra_lagn', subgroup: 'market', nameGu: 'પાજરવો ડાળી', nameEn: 'Pajarvo branch (Pajarvo dali)' },
  { id: 'dikra_28', category: 'dikra_lagn', subgroup: 'market', nameGu: 'પીપલ ડાળી', nameEn: 'Peepal branch (Pipal dali)' },
  { id: 'dikra_29', category: 'dikra_lagn', subgroup: 'market', nameGu: 'વાસ ડાળી', nameEn: 'Bamboo branch (Vans dali)' },
  { id: 'dikra_30', category: 'dikra_lagn', subgroup: 'market', nameGu: '25 સિક્કા', nameEn: 'Coins — 25 pcs' },
  { id: 'dikra_31', category: 'dikra_lagn', subgroup: 'market', nameGu: 'બાજોઠ 1', nameEn: 'Low wooden stool (Bajoth) — 1' },

  // LIST 2: ઘરે થી આટલી સામગ્રી લેવી ⭐
  { id: 'dikra_32', category: 'dikra_lagn', subgroup: 'home', nameGu: 'થાળી 4', nameEn: 'Plates (Thali) — 4' },
  { id: 'dikra_33', category: 'dikra_lagn', subgroup: 'home', nameGu: 'વાટકા નાના 8', nameEn: 'Small bowls (Vatka) — 8' },
  { id: 'dikra_34', category: 'dikra_lagn', subgroup: 'home', nameGu: 'ચમચી 5', nameEn: 'Spoons (Chamchi) — 5' },
  { id: 'dikra_35', category: 'dikra_lagn', subgroup: 'home', nameGu: 'ત્રાસ ત્રાંબા 1', nameEn: 'Copper platter (Tramba tras) — 1' },
  { id: 'dikra_36', category: 'dikra_lagn', subgroup: 'home', nameGu: 'ત્રાંબા લોટી 1', nameEn: 'Copper loti (Tramba loti) — 1' },
];
