import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   Permanent Length Rule: 3 to 6 Lines Maximum (Strictly 20 to 50 Words)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 280;          // 20 to 50 words (3 to 6 lines) ke liye fast token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: STYLIN MAKEOVERS — Shahganj, Agra, UP)
   Verified Address: Maruti Estate, Badla Ki Sarai, Shahganj,
                     Agra, Uttar Pradesh 282010
   Verified Phone / WhatsApp: +91 84331 27064 | Rating: 5.0★ (11 Reviews)
   Established: ~2024 | Timings: Open · Closes 8:00 PM
   100% Verified Services & Specialties from Google Profile & Services List:
   1. Bridal & Wedding Prep:
      - Bridal services, bridal packages & wedding & event preparation
   2. Makeup & Eyelashes:
      - Flawless party/occasion makeup & eyelash styling
   3. Haircut, Hairstyling & Wash:
      - Haircut, hairstyling, shampoo & conditioning
   4. Balayage, Braids & Box Braids:
      - Balayage hair coloring, stylish braids & box braids
   5. Facials, Skin Care, Clean-Ups & Tanning:
      - Rejuvenating facials, clean-ups, skin care & tanning/glow care
   6. Waxing & Body Rituals:
      - Body waxing, Brazilian waxing, regular waxing, scrubs & body polishing
   7. Eyebrow Shaping & Threading:
      - Precision eyebrow shaping & gentle eyebrow threading
   8. Acrylic Nails, Manicure & Pedicure:
      - Acrylic nails, relaxing manicure & pedicure care
   9. Spa & Massage:
      - Relaxing spa services & soothing massage sessions
   10. Convenience & Atmosphere:
       - Mobile salon service, online beauty salon booking, friendly considerate owner,
         kid-friendly environment & NFC mobile payment support
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Stylin Makeovers team';
const SHOP_WORD = 'beauty parlour and makeover salon';
const PRODUCT_WORD = 'bridal makeup, party makeup, eyelashes, haircut, hairstyling, balayage, braids, facials, clean-ups, waxing, body polishing, eyebrow threading, acrylic nails, manicure, pedicure or spa services';

// Verified Salon Service Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'bridal|wedding|makeup|eyelashes|party makeup',                         w: 10, variants: [['Bridal & Wedding Prep Makeup', 5], ['Party Makeup & Eyelashes', 5]] },
  { n: 'haircut|hairstyling|shampoo|conditioning|balayage|braids|box braids',  w: 10, variants: [['Haircut, Wash & Hairstyling', 5], ['Balayage, Braids & Box Braids', 4]] },
  { n: 'facial|clean-up|skin care|tanning|glow',                               w: 9,  variants: [['Rejuvenating Facial & Clean-Up', 5], ['Skin Care & Glow Treatment', 4]] },
  { n: 'waxing|body waxing|brazilian|body polishing|scrub|eyebrow|threading',  w: 9,  variants: [['Hygienic Waxing & Body Polishing', 5], ['Eyebrow Shaping & Threading', 4]] },
  { n: 'acrylic nails|manicure|pedicure|spa|massage|mobile salon|booking',     w: 8,  variants: [['Acrylic Nails, Manicure & Pedicure', 5], ['Spa, Massage & Mobile Salon Service', 4]] },
];

// Dedicated Local SEO Keywords covering Maruti Estate, Badla Ki Sarai, Shahganj & Agra
const SEO_KEYWORDS = [
  'best beauty parlour in Shahganj Agra',
  'Stylin Makeovers Maruti Estate Agra',
  'bridal makeup artist in Shahganj Agra',
  'best beauty salon in Badla Ki Sarai Agra',
  'haircut and hairstyling in Maruti Estate Agra',
  'balayage and braids salon in Shahganj Agra',
  'facials and clean-ups near Maruti Estate Road Agra',
  'hygienic waxing and body polishing in Shahganj Agra',
  'eyebrow threading and shaping in Shahganj Agra',
  'acrylic nails manicure and pedicure in Agra 282010',
  'spa and relaxing massage salon in Shahganj Agra',
  'mobile salon service and online booking in Agra',
  'party makeup and eyelashes in Maruti Estate Agra',
  'top rated ladies beauty parlour in Shahganj Agra',
  'wedding and event prep salon in Agra Uttar Pradesh',
  'trusted beauty parlour near Shanidev Mandir Shahganj',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to STYLIN MAKEOVERS Agra
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Agra location: easy to reach at Maruti Estate, Badla Ki Sarai in Shahganj, Agra 282010',
    must: /agra|shahganj|maruti estate|badla ki sarai|shanidev|uttar pradesh|282010|location|parlour|salon/i,
  },
  bridal_wedding: {
    id: 'bridal_wedding',
    text: 'bridal services, bridal packages and wedding & event preparation: graceful, long-lasting bridal look with calm, timely prep',
    must: /bridal|wedding|bride|event|package|makeup|prep|look/i,
  },
  makeup_eyelashes: {
    id: 'makeup_eyelashes',
    text: 'flawless party makeup and eyelashes: smooth skin-like base, neat eye work and lightweight lashes that stay fresh for hours',
    must: /makeup|eyelash|eyelashes|lashes|party|glam|base|look/i,
  },
  haircut_styling: {
    id: 'haircut_styling',
    text: 'neat haircut, hairstyling, shampoo and conditioning: fresh wash, flattering cut and polished styling suited to face shape',
    must: /haircut|hairstyling|styling|cut|shampoo|conditioning|wash|hair/i,
  },
  balayage_braids: {
    id: 'balayage_braids',
    text: 'trendy balayage hair color, braids and box braids: clean colour blending and neat, secure braiding styles',
    must: /balayage|braid|braids|box braids|color|colour|hair/i,
  },
  facials_skin: {
    id: 'facials_skin',
    text: 'rejuvenating facials, clean-ups, skin care and tanning/glow care: gentle massage and quality products leaving skin bright and refreshed',
    must: /facial|facials|clean-up|cleanup|skin|glow|tanning|fresh/i,
  },
  waxing_body: {
    id: 'waxing_body',
    text: 'hygienic waxing, body waxing, Brazilian waxing, scrubs and body polishing: comfortable, clean and gentle skin rituals',
    must: /waxing|wax|brazilian|body polishing|polishing|scrub|body|hygien|gentle/i,
  },
  eyebrows_threading: {
    id: 'eyebrows_threading',
    text: 'precision eyebrow shaping and eyebrow threading: symmetrical, clean arch with gentle hands and zero redness',
    must: /eyebrow|eyebrows|brows|shaping|threading|arch|neat|gentle/i,
  },
  nails_mani_pedi: {
    id: 'nails_mani_pedi',
    text: 'acrylic nails, manicure and pedicure: relaxing hand-and-foot pampering with tidy, stylish acrylic nail finish',
    must: /acrylic|nail|nails|manicure|pedicure|neat|clean|finish/i,
  },
  spa_massage: {
    id: 'spa_massage',
    text: 'soothing spa services and relaxing massage: peaceful stress-relieving session that leaves you feeling refreshed',
    must: /spa|massage|relax|relaxing|soothing|calm|refreshed/i,
  },
  mobile_online_booking: {
    id: 'mobile_online_booking',
    text: 'convenient mobile salon service and online beauty salon booking: easy slot booking and reliable service without waiting',
    must: /mobile salon|online|booking|book|appointment|slot|home|convenient/i,
  },
  owner_hygiene_nfc: {
    id: 'owner_hygiene_nfc',
    text: 'friendly considerate owner, clean kid-friendly parlour and smooth NFC mobile payment support',
    must: /owner|friendly|considerate|polite|hygien|clean|kid-friendly|nfc|payment|service/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted local beauty parlour in Shahganj Agra: visited once and gladly returning for regular grooming and family events',
    must: /again|regular|always|often|repeat|recommend|trust|favourite|favorite/i,
  },
};

// 14 Synced Short Chips (All + 13 specific services/highlights) — 100% synced for page.js
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall beauty parlour, bridal & party makeup, haircuts, balayage, facials, waxing, threading, nails and spa experience at Stylin Makeovers Shahganj Agra',
    must: /makeup|bridal|haircut|hairstyling|balayage|braids|facial|clean-up|waxing|threading|nail|manicure|pedicure|spa|massage|shahganj|maruti estate|agra/i,
  },
  'Bridal & Wedding Prep': {
    id: 'chip_bridal',
    text: 'bridal services, bridal packages and wedding & event preparation with graceful, long-lasting finish',
    must: /bridal|wedding|bride|event|package|prep|makeup/i,
    forbid: /waxing|brazilian|acrylic nails|pedicure|box braids|massage/i,
    strictRule: 'Focus strictly on Bridal services, Bridal packages and Wedding & event preparation. Do NOT mention waxing, acrylic nails, pedicures, box braids, or massage.',
    personas: [
      'a bride or family member in Shahganj Agra who booked bridal services and wedding prep at Stylin Makeovers, thrilled with the graceful look',
    ],
    buyerLines: ['You booked bridal services / wedding preparation at Stylin Makeovers.'],
    openers: ['start with booking bridal services or wedding prep at Stylin Makeovers in Shahganj Agra'],
    middleFlows: ['highlight the neat skin-like bridal base, calm preparation and long-lasting finish that looked lovely in photos'],
    seoKeywords: ['bridal makeup artist in Shahganj Agra', 'wedding and event prep salon in Agra Uttar Pradesh', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Makeup & Eyelashes': {
    id: 'chip_makeup',
    text: 'flawless party makeup and lightweight eyelashes tailored cleanly to the occasion',
    must: /makeup|eyelash|eyelashes|lashes|party|glam|look/i,
    forbid: /waxing|brazilian|acrylic nails|pedicure|box braids|massage/i,
    strictRule: 'Focus strictly on Makeup and Eyelashes. Do NOT mention waxing, acrylic nails, pedicures, box braids, or massage.',
    personas: [
      'a client in Agra who got party makeup and eyelashes done at Stylin Makeovers and received compliments all evening',
    ],
    buyerLines: ['You got party makeup and eyelashes done here.'],
    openers: ['start with getting makeup and eyelashes done at Stylin Makeovers in Maruti Estate Agra'],
    middleFlows: ['mention the smooth non-cakey finish, comfortable lashes and neat eye detailing'],
    seoKeywords: ['party makeup and eyelashes in Maruti Estate Agra', 'best beauty parlour in Shahganj Agra', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Haircut & Hairstyling': {
    id: 'chip_haircut',
    text: 'flattering haircuts, hairstyling, shampoo and conditioning with neat finishing',
    must: /haircut|hairstyling|styling|cut|shampoo|conditioning|wash/i,
    forbid: /waxing|brazilian|acrylic nails|pedicure|bridal|facial/i,
    strictRule: 'Focus strictly on Haircut, Hairstyling, Shampoo and Conditioning. Do NOT mention waxing, nails, bridal makeup, or facials.',
    personas: [
      'a local client in Shahganj Agra who got a fresh haircut, hair wash and hairstyling here and loved the bounce and shape',
    ],
    buyerLines: ['You visited for a haircut, shampoo & conditioning and hairstyling here.'],
    openers: ['start with getting a haircut and hairstyling at Stylin Makeovers in Shahganj Agra'],
    middleFlows: ['highlight the clean shampoo-conditioning wash and flattering cut that sat nicely without effort'],
    seoKeywords: ['haircut and hairstyling in Maruti Estate Agra', 'best beauty salon in Badla Ki Sarai Agra', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Balayage & Braids': {
    id: 'chip_balayage_braids',
    text: 'stylish balayage hair coloring, neat braids and box braids',
    must: /balayage|braid|braids|box braids|color|colour/i,
    forbid: /waxing|brazilian|acrylic nails|pedicure|bridal|facial/i,
    strictRule: 'Focus strictly on Balayage, Braids and Box Braids. Do NOT mention waxing, nails, bridal makeup, or facials.',
    personas: [
      'a young woman in Agra happy with her blended balayage / neat box braids done at Stylin Makeovers',
    ],
    buyerLines: ['You got balayage / braids or box braids styled here.'],
    openers: ['start with getting balayage or neat braids done at Stylin Makeovers in Agra'],
    middleFlows: ['mention the clean colour blend or tight, neat braiding that stayed fresh and stylish'],
    seoKeywords: ['balayage and braids salon in Shahganj Agra', 'best beauty parlour in Shahganj Agra', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Facials & Clean-Ups': {
    id: 'chip_facials',
    text: 'rejuvenating facials, skin care, clean-ups and tanning/glow care leaving skin fresh',
    must: /facial|facials|clean-up|cleanup|skin|glow|tanning/i,
    forbid: /waxing|brazilian|acrylic nails|box braids|balayage/i,
    strictRule: 'Focus strictly on Facials, Clean-Ups, Skin Care and Tanning/glow care. Do NOT mention waxing, acrylic nails, box braids, or balayage.',
    personas: [
      'a client from Maruti Estate Agra who got a refreshing facial and clean-up here and loved the instant soft glow',
    ],
    buyerLines: ['You booked a facial and skin clean-up at Stylin Makeovers.'],
    openers: ['start with getting a facial or clean-up at Stylin Makeovers in Shahganj Agra'],
    middleFlows: ['highlight the gentle facial massage, clean products and bright refreshed skin afterward'],
    seoKeywords: ['facials and clean-ups near Maruti Estate Road Agra', 'best beauty parlour in Shahganj Agra', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Waxing & Body Rituals': {
    id: 'chip_waxing',
    text: 'hygienic waxing, body waxing, Brazilian waxing, scrubs and body polishing',
    must: /waxing|wax|brazilian|body polishing|polishing|scrub|body/i,
    forbid: /acrylic nails|box braids|balayage|eyelashes|bridal/i,
    strictRule: 'Focus strictly on Waxing, Body Waxing, Brazilian Waxing, Scrubs and Body Polishing. Do NOT mention acrylic nails, box braids, balayage, eyelashes, or bridal makeup.',
    personas: [
      'a regular client in Shahganj Agra who appreciates the hygienic, gentle waxing and smooth body polishing at Stylin Makeovers',
    ],
    buyerLines: ['You visited for hygienic waxing / body polishing here.'],
    openers: ['start with getting waxing or body polishing done at Stylin Makeovers in Agra'],
    middleFlows: ['mention the neat hygiene, gentle hands and smooth, comfortable skin feel afterward'],
    seoKeywords: ['hygienic waxing and body polishing in Shahganj Agra', 'top rated ladies beauty parlour in Shahganj Agra', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Eyebrow Shaping & Threading': {
    id: 'chip_eyebrows',
    text: 'precision eyebrow shaping and gentle eyebrow threading with clean symmetry',
    must: /eyebrow|eyebrows|brows|shaping|threading|arch/i,
    forbid: /acrylic nails|box braids|balayage|bridal|massage/i,
    strictRule: 'Focus strictly on Eyebrow Shaping and Eyebrow Threading. Do NOT mention acrylic nails, box braids, balayage, bridal makeup, or massage.',
    personas: [
      'a local resident near Badla Ki Sarai Shahganj who loves how neat and painless eyebrow shaping and threading are here',
    ],
    buyerLines: ['You stopped by for eyebrow shaping and threading here.'],
    openers: ['start with getting eyebrow shaping and threading at Stylin Makeovers in Shahganj'],
    middleFlows: ['highlight the balanced arch, gentle threading and quick tidy service'],
    seoKeywords: ['eyebrow threading and shaping in Shahganj Agra', 'best beauty salon in Badla Ki Sarai Agra', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Acrylic Nails, Mani & Pedi': {
    id: 'chip_nails',
    text: 'stylish acrylic nails, relaxing manicure and clean pedicure care',
    must: /acrylic|nail|nails|manicure|pedicure/i,
    forbid: /waxing|brazilian|box braids|balayage|bridal|facial/i,
    strictRule: 'Focus strictly on Acrylic Nails, Manicure and Pedicure. Do NOT mention waxing, box braids, balayage, bridal makeup, or facials.',
    personas: [
      'a client in Agra who treated herself to acrylic nails and a soothing manicure-pedicure at Stylin Makeovers',
    ],
    buyerLines: ['You got acrylic nails and a manicure / pedicure done here.'],
    openers: ['start with getting acrylic nails or a manicure-pedicure at Stylin Makeovers Agra'],
    middleFlows: ['mention the neat cuticle work, relaxing soak and polished acrylic nail finish'],
    seoKeywords: ['acrylic nails manicure and pedicure in Agra 282010', 'Stylin Makeovers Maruti Estate Agra', 'best beauty parlour in Shahganj Agra'],
  },
  'Spa & Relaxing Massage': {
    id: 'chip_spa',
    text: 'calming spa services and relaxing massage sessions for complete refreshment',
    must: /spa|massage|relax|relaxing|soothing|refreshed/i,
    forbid: /waxing|brazilian|acrylic nails|box braids|bridal/i,
    strictRule: 'Focus strictly on Spa services and Relaxing Massage. Do NOT mention waxing, acrylic nails, box braids, or bridal makeup.',
    personas: [
      'a busy woman in Shahganj Agra who unwound with a soothing spa and massage session at Stylin Makeovers',
    ],
    buyerLines: ['You booked a relaxing spa and massage session here.'],
    openers: ['start with enjoying a relaxing spa and massage at Stylin Makeovers in Shahganj Agra'],
    middleFlows: ['highlight the calm atmosphere, gentle pressure and refreshed feeling afterward'],
    seoKeywords: ['spa and relaxing massage salon in Shahganj Agra', 'Stylin Makeovers Maruti Estate Agra', 'best beauty parlour in Shahganj Agra'],
  },
  'Mobile Salon & Online Booking': {
    id: 'chip_mobile_booking',
    text: 'convenient mobile salon service and easy online beauty salon booking',
    must: /mobile salon|online|booking|book|appointment|slot|home|convenient/i,
    strictRule: 'Focus strictly on Mobile Salon Service and Online Beauty Salon Booking convenience.',
    personas: [
      'a busy client in Agra who loved how easy online salon booking and their mobile salon service felt',
    ],
    buyerLines: ['You booked an appointment online / used their mobile salon service in Agra.'],
    openers: ['start with how smooth online booking or mobile salon service was with Stylin Makeovers'],
    middleFlows: ['mention the punctual timing, quick slot confirmation and hassle-free beauty care'],
    seoKeywords: ['mobile salon service and online booking in Agra', 'Stylin Makeovers Maruti Estate Agra'],
  },
  'Friendly Owner & Hygiene': {
    id: 'chip_owner_hygiene',
    text: 'friendly, considerate owner, spotless hygiene and welcoming kid-friendly parlour vibe',
    must: /owner|friendly|considerate|polite|hygien|clean|kid-friendly|welcoming/i,
  },
  'NFC Pay & Easy Access': {
    id: 'chip_nfc_pay',
    text: 'smooth NFC mobile payment support and straightforward local convenience off Maruti Estate Road',
    must: /nfc|payment|pay|convenient|easy|maruti estate|shahganj/i,
  },
  'Maruti Estate Shahganj': {
    id: 'chip_location',
    text: 'convenient beauty parlour at Maruti Estate, Badla Ki Sarai, Shahganj, Agra 282010',
    must: /agra|shahganj|maruti estate|badla ki sarai|shanidev|282010|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'bridal_wedding', 'makeup_eyelashes', 'haircut_styling',
  'balayage_braids', 'facials_skin', 'waxing_body', 'eyebrows_threading',
  'nails_mani_pedi', 'spa_massage', 'mobile_online_booking',
  'owner_hygiene_nfc', 'repeat',
];

const SUPPORTING_TOPICS = [
  'location', 'owner_hygiene_nfc', 'repeat',
];

const PERSONAS = [
  { id: 'shahganj_bride_guest', cls: 'upper', text: 'a woman from Shahganj Agra who visited Stylin Makeovers for bridal prep, party makeup or hairstyling, warm and delighted tone' },
  { id: 'maruti_estate_local', cls: 'mass', text: 'a local resident from Maruti Estate / Badla Ki Sarai Agra, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'regular_grooming', cls: 'middle', text: 'a regular client in Agra who comes here for clean-ups, waxing, eyebrow threading and haircuts, appreciative of the considerate owner' },
  { id: 'pamper_client', cls: 'upper', text: 'a client in Agra who booked acrylic nails, manicure-pedicure or a relaxing spa session and loved the clean vibe and NFC payment ease' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what stood out about clean work and friendly behaviour' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like bridal makeup, haircut, facial, clean-up, waxing, threading, acrylic nails, spa, Shahganj',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the service you got (bridal makeup, party makeup, haircut, balayage, facial, clean-up, waxing, eyebrow threading, acrylic nails or spa)',
  'start with visiting Stylin Makeovers in Maruti Estate, Badla Ki Sarai, Shahganj, Agra',
  'start with how friendly and considerate the owner and service felt',
  'start with how clean and neat the work turned out',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'highlight the neat makeup base, eyelashes, bridal prep or flattering haircut and hairstyling',
  'mention the refreshing facial/clean-up glow, gentle waxing, body polishing or symmetrical eyebrow threading',
  'describe the stylish acrylic nails, manicure-pedicure, relaxing spa massage or easy online booking',
  'talk about the friendly, considerate owner, kid-friendly comfort and convenient NFC mobile payment in Maruti Estate',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Stylin Makeovers team',
  'end by recommending Stylin Makeovers in Shahganj Agra',
  'end by saying you will definitely visit again soon',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You visited for a facial clean-up, waxing and eyebrow threading here.',
  'You booked bridal / party makeup and hairstyling at Stylin Makeovers.',
  'You got a fresh haircut, shampoo & conditioning and balayage here.',
  'You treated yourself to acrylic nails, manicure-pedicure and spa care.',
];

// Compact 20-50 word tone samples matching the permanent 3-to-6 line rule
const EXAMPLES = {
  ENGLISH: [
    'Visited Stylin Makeovers in Maruti Estate Shahganj for a clean-up and eyebrow threading, very gentle hands and a friendly considerate owner.',
    'Got my party makeup, eyelashes and hairstyling done at this beauty parlour in Shahganj Agra, the base stayed fresh all evening and the service felt super welcoming with easy NFC payment.',
    'Booked bridal prep, facial and body waxing at Stylin Makeovers in Badla Ki Sarai, Shahganj, Agra. The owner listens carefully without rushing, hygiene is solid, and the final makeup and glow turned out so natural and graceful.',
  ],
  HINGLISH: [
    'maruti estate shahganj agra me clean-up aur eyebrow threading karwayi thi, kaam bahut safai se hua aur owner ka behaviour kaafi polite laga.',
    'shahganj agra me Stylin Makeovers par party makeup aur haircut karwaya tha, finish ekdum natural aayi aur online booking se bilkul wait nahi karna pada.',
    'badla ki sarai maruti estate me Stylin Makeovers par facial, waxing aur acrylic nails ke liye gayi thi. Owner bahut friendly aur considerate hain, parlour clean hai aur NFC payment bhi aaram se ho gaya, zaroor dobara jaungi.',
  ],
};

/* =====================================================================
   ENGINE  (Permanent 3–6 Line / 20–50 Word Rotation + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Permanent Concise Length System (3 to 6 Lines · Strictly 20 to 50 Words) ---- */
const LENGTHS = [
  {
    w: 26,
    lines: 3,
    bucket: 'compact',
    min: 20,
    max: 27,
    rule: 'STRICTLY THREE crisp lines (2 natural sentences, 20 to 27 words total). Keep it concise and punchy.',
  },
  {
    w: 30,
    lines: 4,
    bucket: 'balanced',
    min: 28,
    max: 35,
    rule: 'FOUR neat lines (2 to 3 sentences, 28 to 35 words total). Balanced, natural and specific.',
  },
  {
    w: 26,
    lines: 5,
    bucket: 'balanced',
    min: 36,
    max: 43,
    rule: 'FIVE natural lines (3 sentences, 36 to 43 words total). Share concrete service details concisely.',
  },
  {
    w: 18,
    lines: 6,
    bucket: 'detailed',
    min: 44,
    max: 50,
    rule: 'SIX crisp lines (3 to 4 sentences, 44 to 50 words total — NEVER exceed 50 words).',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 3) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 3
        ? 'compact'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'balanced'
          : 'detailed')
    : null;

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'kaam', 'safai', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'stylin', 'makeovers', 'makeover', 'beauty', 'parlour', 'salon', 'shahganj', 'maruti',
  'estate', 'badla', 'sarai', 'agra', 'uttar', 'pradesh', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Strictly 3-6 Lines / 20-50 Words) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'STYLIN MAKEOVERS').slice(0, 120);
  const category = String(body.category || 'BEAUTY PARLOUR, BRIDAL MAKEUP & SALON IN SHAHGANJ, AGRA').slice(0, 200);
  const description = String(
    body.description ||
      '5.0-star rated beauty parlour and makeover salon at Maruti Estate, Badla Ki Sarai, Shahganj, Agra, Uttar Pradesh 282010 (closes 8 PM), offering bridal services, wedding & event prep, party makeup, eyelashes, haircuts, hairstyling, shampoo & conditioning, balayage, braids & box braids, facials, clean-ups, skin care, tanning, waxing, body/Brazilian waxing, body polishing, eyebrow shaping & threading, acrylic nails, manicure, pedicure, spa & massage, mobile salon service, online booking and NFC payments.'
  ).slice(0, 600);
  const city = String(body.city || 'Shahganj, Agra, Uttar Pradesh').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 3);
  const isDetailed = length.bucket === 'detailed';

  const picked = !isStrictChip && chance(0.55) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  if (length.lines >= 5 && (isDetailed || chance(0.55))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];
  }

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real clients typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isStrictChip
    ? pick(activeChip.buyerLines) + ' '
    : chance(0.5)
      ? pick(BUYER_LINES) + ' '
      : '';

  const mentionName = chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like an Agra / UP client on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Beauty/salon/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT EXCEED 50 WORDS): ${length.rule} Stay strictly between ${length.min} and ${length.max} words (overall hard limit: 20 to 50 words max).
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a brief natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
- Ending: ${ending}.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "Stylin Makeovers" once naturally.` : '- Do not repeat the full parlour name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not invent any person name.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human client praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- SERVICE ACCURACY: Only mention verified services of STYLIN MAKEOVERS in Maruti Estate, Shahganj, Agra (bridal & wedding prep, party makeup, eyelashes, haircuts, hairstyling, shampoo & conditioning, balayage, braids/box braids, facials, clean-ups, skin care, tanning, waxing/body/Brazilian waxing, scrubs/body polishing, eyebrow shaping & threading, acrylic nails, manicure, pedicure, spa, massage, mobile salon service, online booking, NFC payment).
- No fake facts: no other salon names, no exact rupee prices, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair (Hard 20–50 Word Cap) ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'STYLIN MAKEOVERS'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    const hardCap = Math.min(50, length.max + 2);
    if (words > hardCap) {
      review = trimToLimit(review, Math.min(50, length.max), stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = strict ? Math.min(50, length.max + 2) : 52;
    const minAllowed = strict ? Math.max(20, length.min - 2) : 18;

    if (words > maxAllowed) return { ok: false, error: 'Review too long (max 50 words).' };
    if (words < minAllowed) return { ok: false, error: 'Review too short (min 20 words).' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
