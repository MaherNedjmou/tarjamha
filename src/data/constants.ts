export const DOMAINS = [
  "Administrative",
  "Legal & sworn",
  "Economic",
  "Technical",
  "Medical",
  "Academic",
  "Media",
  "Literary",
  "Religious",
  "Historical",
] as const;

const legacyDomainAliases: Record<string, (typeof DOMAINS)[number]> = {
  Legal: "Legal & sworn",
  Business: "Economic",
  Financial: "Economic",
  General: "Administrative",
};

export function normalizeDomain(domain: string): string {
  return legacyDomainAliases[domain] ?? domain;
}

export const TRANSLATOR_SERVICES = [
  "Translation",
  "Proofreading",
  "Machine translation post-editing",
  "Simultaneous interpreting",
  "Consecutive interpreting",
] as const;

export const LANGUAGES = ["Arabic", "French", "English", "Spanish", "German"] as const;
export const WILAYAS = [
  "Adrar",
  "Chlef",
  "Laghouat",
  "Oum El Bouaghi",
  "Batna",
  "Béjaïa",
  "Biskra",
  "Béchar",
  "Blida",
  "Bouira",
  "Tamanrasset",
  "Tébessa",
  "Tlemcen",
  "Tiaret",
  "Tizi Ouzou",
  "Algiers",
  "Djelfa",
  "Jijel",
  "Sétif",
  "Saïda",
  "Skikda",
  "Sidi Bel Abbès",
  "Annaba",
  "Guelma",
  "Constantine",
  "Médéa",
  "Mostaganem",
  "M'Sila",
  "Mascara",
  "Ouargla",
  "Oran",
  "El Bayadh",
  "Illizi",
  "Bordj Bou Arréridj",
  "Boumerdès",
  "El Tarf",
  "Tindouf",
  "Tissemsilt",
  "El Oued",
  "Khenchela",
  "Souk Ahras",
  "Tipaza",
  "Mila",
  "Aïn Defla",
  "Naâma",
  "Aïn Témouchent",
  "Ghardaïa",
  "Relizane",
  "Timimoun",
  "Bordj Badji Mokhtar",
  "Ouled Djellal",
  "Béni Abbès",
  "In Salah",
  "In Guezzam",
  "Touggourt",
  "Djanet",
  "El M'Ghair",
  "El Meniaa",
] as const;
export const TRANSLATOR_TYPES = ["Freelance Translator", "Official Certified Translator"] as const;
export const REVISION_REASONS = [
  "Translation Errors",
  "Missing Information",
  "Incorrect Terminology",
  "Formatting Issues",
  "Other",
] as const;

export const STATUS_ORDER = [
  "Pending",
  "Accepted",
  "Awaiting Payment",
  "In Progress",
  "Submitted",
  "Under Review",
  "Revision Requested",
  "Awaiting Final Payment",
  "Completed",
] as const;
