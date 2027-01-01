// Phone numbers: which country, and one way to write each number, so that the same reader is always found again.
// The server keeps a number as digits only, with the country's code first: 8613800138000.
const CODES = 'AC247 AD376 AE971 AF93 AG1 AI1 AL355 AM374 AO244 AR54 AS1 AT43 AU61 AW297 AX358 AZ994 BA387 BB1 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BL590 BM1 BN673 BO591 BQ599 BR55 BS1 BT975 BW267 BY375 BZ501 CA1 CC61 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CX61 CY357 CZ420 DE49 DJ253 DK45 DM1 DO1 DZ213 EC593 EE372 EG20 EH212 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GD1 GE995 GF594 GG44 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GU1 GW245 GY592 HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IM44 IN91 IO246 IQ964 IR98 IS354 IT39 JE44 JM1 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1 KP850 KR82 KW965 KY1 KZ7 LA856 LB961 LC1 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MF590 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1 MQ596 MR222 MS1 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 NA264 NC687 NE227 NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PR1 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SJ47 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1 SY963 SZ268 TC1 TD235 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90 TT1 TV688 TW886 TZ255 UA380 UG256 US1 UY598 UZ998 VA39 VC1 VE58 VG1 VI1 VN84 VU678 WF681 WS685 XK383 YE967 YT262 ZA27 ZM260 ZW263';
export const DIAL = Object.fromEntries(CODES.split(' ').map(x => [x.slice(0, 2), x.slice(2)]));
const KEEPS_ZERO = ['IT', 'SM', 'VA', 'CI', 'CG', 'GA']; // elsewhere a first 0 is only dialled inside the country
const EXACT = { CN: /^861[3-9]\d{9}$/, JP: /^81\d{9,10}$/, KR: /^82\d{8,10}$/, US: /^1[2-9]\d{9}$/ }; // for these (and everyone else with +1) a missing digit is noticed at once: no code is sent that would show it
// Mobile numbers without the country's code, and their greatest length. They show whether somebody typed the code without a plus sign: 46701234567 is 70 123 45 67 in Sweden, not a longer number.
const MOBILE = { CN: [/^1[3-9]\d{9}$/, 11], JP: [/^[5-9]0\d{8}$/, 10], KR: [/^1\d{8,9}$/, 10], TW: [/^9\d{8}$/, 9], HK: [/^[4-9]\d{7}$/, 8], MO: [/^6\d{7}$/, 8], MN: [/^[5-9]\d{7}$/, 8], VN: [/^[35789]\d{8}$/, 10], TH: [/^[689]\d{8}$/, 9], ID: [/^8\d{8,11}$/, 12], MY: [/^1\d{8,9}$/, 10], SG: [/^[89]\d{7}$/, 8], PH: [/^9\d{9}$/, 10], KH: [/^[1-9]\d{7,8}$/, 9], LA: [/^20\d{8}$/, 10], MM: [/^9\d{7,9}$/, 10], IN: [/^[6-9]\d{9}$/, 10], BD: [/^1\d{9}$/, 10], PK: [/^3\d{9}$/, 10], LK: [/^7\d{8}$/, 9], NP: [/^9\d{9}$/, 10], IR: [/^9\d{9}$/, 10], IQ: [/^7\d{9}$/, 10], SA: [/^5\d{8}$/, 9], AE: [/^5\d{8}$/, 9], IL: [/^5\d{8}$/, 9], TR: [/^5\d{9}$/, 10], UZ: [/^\d{9}$/, 9], KZ: [/^7\d{9}$/, 10], RU: [/^9\d{9}$/, 10], UA: [/^\d{9}$/, 9], SE: [/^7\d{8}$/, 9], NO: [/^[49]\d{7}$/, 8], DK: [/^[2-9]\d{7}$/, 8], FI: [/^(4\d{7,9}|50\d{6,8})$/, 12], DE: [/^1[5-7]\d{8,9}$/, 11], AT: [/^6\d{8,12}$/, 13], CH: [/^7\d{8}$/, 9], FR: [/^[67]\d{8}$/, 9], BE: [/^4\d{8}$/, 9], NL: [/^6\d{8}$/, 9], GB: [/^7\d{9}$/, 10], ES: [/^[67]\d{8}$/, 9], PT: [/^9\d{8}$/, 9], IT: [/^3\d{8,9}$/, 11], GR: [/^6\d{9}$/, 10], PL: [/^[4-8]\d{8}$/, 9], CZ: [/^[67]\d{8}$/, 9], SK: [/^9\d{8}$/, 9], HU: [/^[2357]\d{8}$/, 9], RO: [/^7\d{8}$/, 9], EG: [/^1\d{9}$/, 10], KE: [/^[17]\d{8}$/, 9], TZ: [/^[67]\d{8}$/, 9], UG: [/^7\d{8}$/, 9], NG: [/^[7-9]\d{9}$/, 10], ZA: [/^[6-8]\d{8}$/, 9], BR: [/^[1-9]\d9\d{8}$/, 11], MX: [/^[1-9]\d{9}$/, 10], CO: [/^3\d{9}$/, 10], PE: [/^9\d{8}$/, 9], CL: [/^9\d{8}$/, 9], AU: [/^4\d{8}$/, 9], NZ: [/^2\d{7,9}$/, 10] };
const ZEROS = [0x660, 0x6F0, 0x966, 0x9E6, 0xE50, 0xFF10]; // Arabic, Persian, Hindi, Bengali, Thai and full-width digits
const plain = s => s.replace(/\p{Nd}/gu, d => { const c = d.codePointAt(0), z = ZEROS.find(x => c >= x && c < x + 10); return z ? c - z : d; }).replace(/＋/g, '+').trim();

export function clean(typed, country) { // the number as the server keeps it, or '' when it can't be right
  const s = plain(typed), dial = DIAL[country];
  if (!dial || /[^\d\s+().\/·\-‐-―－\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(s)) return '';
  let n = s.replace(/\D/g, ''), full = /^\D*\+/.test(s) || n.startsWith('00');
  if (full) n = n.replace(/^00/, '');
  else {
    if (country === 'HU' && /^06\d{8,9}$/.test(n)) n = n.slice(2);
    else if (['RU', 'KZ'].includes(country) && /^[78]\d{10}$/.test(n)) n = n.slice(1);
    else if (dial === '1' && /^1\d{10}$/.test(n)) n = n.slice(1);
    else if (!KEEPS_ZERO.includes(country)) n = n.replace(/^0/, '');
    const mobile = MOBILE[country]?.[0], after = n.startsWith(dial) ? n.slice(dial.length).replace(KEEPS_ZERO.includes(country) ? '' : /^0/, '') : '';
    if (after && !mobile?.test(n)) {
      if (mobile?.test(after)) n = after; // the country's code typed without a plus sign
      else if (after.length > 7) return ''; // perhaps the code, perhaps not: never guess, because a wrong number can't sign in again. With a plus sign it is clear
    }
    n = dial + n;
  }
  if (full && !KEEPS_ZERO.includes(country) && n.startsWith(dial + '0')) n = dial + n.slice(dial.length + 1); // +46 (0)70...
  if (!/^[1-9]\d{7,14}$/.test(n)) return '';
  const rule = Object.entries(EXACT).find(([c]) => n.startsWith(DIAL[c]));
  if (rule && !rule[1].test(n)) return '';
  const same = Object.entries(MOBILE).filter(([c]) => n.startsWith(DIAL[c]));
  if (same.some(([c, [mobile]]) => n.startsWith(DIAL[c] + DIAL[c]) && mobile.test(n.slice(2 * DIAL[c].length)))) return ''; // the code twice
  return same.length && same.every(([c, [, most]]) => n.length > DIAL[c].length + most) ? '' : n; // too long: a code typed twice, or another country's
}
export function pretty(n) { // +86 13800138000
  const dial = Object.values(DIAL).filter(d => n.startsWith(d)).sort((a, b) => b.length - a.length)[0] ?? '';
  return dial ? `+${dial} ${n.slice(dial.length)}` : '+' + n;
}
const HOME = { qse: 'SE', fil: 'PH', zh: 'CN', ja: 'JP', ko: 'KR', vi: 'VN', th: 'TH', id: 'ID', ms: 'MY', hi: 'IN', bn: 'BD', ur: 'PK', sv: 'SE', da: 'DK', no: 'NO', fi: 'FI', de: 'DE', fr: 'FR', es: 'ES', it: 'IT', pt: 'BR', nl: 'NL', pl: 'PL', cs: 'CZ', hu: 'HU', ro: 'RO', el: 'GR', tr: 'TR', ru: 'RU', uk: 'UA', ar: 'SA', fa: 'IR', he: 'IL', sw: 'KE' };
export const homeOf = lang => { // the browser's own country when it names one, otherwise the first guess for the language
  for (const l of navigator.languages ?? [navigator.language]) { const r = /[-_]([A-Z]{2})\b/.exec(l)?.[1]; if (DIAL[r] && l.split(/[-_]/)[0] === lang) return r; }
  return HOME[lang] ?? /-([A-Z]{2})\b/.exec(navigator.language)?.[1] ?? 'US';
};
export const PHONE_FIRST = ['zh', 'ja', 'ko', 'vi', 'th', 'id', 'ms', 'fil', 'hi', 'bn', 'ur']; // readers in Asia sign in with a phone number more often than with email (jerry, 2026-12-29)
