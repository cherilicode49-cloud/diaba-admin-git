// International standard national significant number (NSN) lengths by ISO country code
// Senegal (SN): 9 digits
// India (IN): 10 digits
// United States / Canada (US/CA): 10 digits
// United Kingdom (GB): 10 digits
// France (FR): 9 digits
// Germany (DE): 10 or 11 digits
// China (CN): 11 digits
// United Arab Emirates (AE): 9 digits
// Saudi Arabia (SA): 9 digits
// Brazil (BR): 10 or 11 digits
// Australia (AU): 9 digits
// Singapore (SG): 8 digits
// Japan (JP): 10 digits
// South Africa (ZA): 9 digits
// Nigeria (NG): 10 digits
// Russia (RU): 10 digits
// Italy (IT): 10 digits
// Spain (ES): 9 digits
// Netherlands (NL): 9 digits
// Turkey (TR): 10 digits
// Indonesia (ID): 10 to 12 digits
// Mexico (MX): 10 digits
// Pakistan (PK): 10 digits
// Bangladesh (BD): 10 digits
// Egypt (EG): 10 digits
// Vietnam (VN): 9 or 10 digits
// Philippines (PH): 10 digits
// Kenya (KE): 9 digits
// Ghana (GH): 9 digits
// Ivory Coast (CI): 10 digits
// Morocco (MA): 9 digits
// Algeria (DZ): 9 digits
// Tunisia (TN): 8 digits
// Colombia (CO): 10 digits
// Argentina (AR): 10 digits
// Chile (CL): 9 digits
// Peru (PE): 9 digits

export interface CountryPhoneRule {
  min: number;
  max: number;
}

export const COUNTRY_PHONE_RULES: Record<string, CountryPhoneRule> = {
  sn: { min: 9, max: 9 }, // Senegal (9 digits)
  in: { min: 10, max: 10 }, // India (10 digits)
  us: { min: 10, max: 10 }, // United States (10 digits)
  ca: { min: 10, max: 10 }, // Canada (10 digits)
  gb: { min: 10, max: 10 }, // UK (10 digits)
  fr: { min: 9, max: 9 }, // France (9 digits)
  de: { min: 10, max: 11 }, // Germany (10-11 digits)
  cn: { min: 11, max: 11 }, // China (11 digits)
  ae: { min: 9, max: 9 }, // UAE (9 digits)
  sa: { min: 9, max: 9 }, // Saudi Arabia (9 digits)
  sg: { min: 8, max: 8 }, // Singapore (8 digits)
  au: { min: 9, max: 9 }, // Australia (9 digits)
  jp: { min: 10, max: 10 }, // Japan (10 digits)
  br: { min: 10, max: 11 }, // Brazil (10-11 digits)
  za: { min: 9, max: 9 }, // South Africa (9 digits)
  ng: { min: 10, max: 10 }, // Nigeria (10 digits)
  ru: { min: 10, max: 10 }, // Russia (10 digits)
  it: { min: 10, max: 10 }, // Italy (10 digits)
  es: { min: 9, max: 9 }, // Spain (9 digits)
  nl: { min: 9, max: 9 }, // Netherlands (9 digits)
  tr: { min: 10, max: 10 }, // Turkey (10 digits)
  id: { min: 10, max: 12 }, // Indonesia (10-12 digits)
  mx: { min: 10, max: 10 }, // Mexico (10 digits)
  pk: { min: 10, max: 10 }, // Pakistan (10 digits)
  bd: { min: 10, max: 10 }, // Bangladesh (10 digits)
  eg: { min: 10, max: 10 }, // Egypt (10 digits)
  vn: { min: 9, max: 10 }, // Vietnam (9-10 digits)
  ph: { min: 10, max: 10 }, // Philippines (10 digits)
  ke: { min: 9, max: 9 }, // Kenya (9 digits)
  gh: { min: 9, max: 9 }, // Ghana (9 digits)
  ci: { min: 10, max: 10 }, // Ivory Coast (10 digits)
  ma: { min: 9, max: 9 }, // Morocco (9 digits)
  dz: { min: 9, max: 9 }, // Algeria (9 digits)
  tn: { min: 8, max: 8 }, // Tunisia (8 digits)
  co: { min: 10, max: 10 }, // Colombia (10 digits)
  ar: { min: 10, max: 10 }, // Argentina (10 digits)
  cl: { min: 9, max: 9 }, // Chile (9 digits)
  pe: { min: 9, max: 9 }, // Peru (9 digits)
  be: { min: 9, max: 9 }, // Belgium (9 digits)
  ch: { min: 9, max: 9 }, // Switzerland (9 digits)
  at: { min: 10, max: 11 }, // Austria (10-11 digits)
  se: { min: 9, max: 9 }, // Sweden (9 digits)
  no: { min: 8, max: 8 }, // Norway (8 digits)
  dk: { min: 8, max: 8 }, // Denmark (8 digits)
  fi: { min: 9, max: 10 }, // Finland (9-10 digits)
  pt: { min: 9, max: 9 }, // Portugal (9 digits)
  gr: { min: 10, max: 10 }, // Greece (10 digits)
  pl: { min: 9, max: 9 }, // Poland (9 digits)
  cz: { min: 9, max: 9 }, // Czech Republic (9 digits)
  ro: { min: 9, max: 9 }, // Romania (9 digits)
  hu: { min: 9, max: 9 }, // Hungary (9 digits)
  ie: { min: 9, max: 9 }, // Ireland (9 digits)
  nz: { min: 9, max: 10 }, // New Zealand (9-10 digits)
  il: { min: 9, max: 9 }, // Israel (9 digits)
  my: { min: 9, max: 10 }, // Malaysia (9-10 digits)
  th: { min: 9, max: 9 }, // Thailand (9 digits)
  kr: { min: 9, max: 10 }, // South Korea (9-10 digits)
  kw: { min: 8, max: 8 }, // Kuwait (8 digits)
  qa: { min: 8, max: 8 }, // Qatar (8 digits)
  bh: { min: 8, max: 8 }, // Bahrain (8 digits)
  om: { min: 8, max: 8 }, // Oman (8 digits)
  jo: { min: 9, max: 9 }, // Jordan (9 digits)
  lb: { min: 8, max: 8 }, // Lebanon (8 digits)
  iq: { min: 10, max: 10 }, // Iraq (10 digits)
  np: { min: 10, max: 10 }, // Nepal (10 digits)
  lk: { min: 9, max: 9 }, // Sri Lanka (9 digits)
};

/**
 * Returns the exact allowed min and max phone digit lengths for an ISO country code.
 * Defaults to 8-15 digits (ITU-T E.164 standard) if country is unlisted.
 */
export const getCountryPhoneRule = (isoCode: string): CountryPhoneRule => {
  const code = (isoCode || "").toLowerCase();
  return COUNTRY_PHONE_RULES[code] || { min: 8, max: 15 };
};
