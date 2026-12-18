import type { DonationRecord, PetRecord, UserProfile } from "@/types/pet";

const KEYS = {
  user: "seenpaws_user_v1",
  accounts: "seenpaws_accounts_v1",
  donations: "seenpaws_donations_v1",
  savedIds: "seenpaws_saved_ids_v1",
  customPets: "seenpaws_custom_pets_v1",
};

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface StoredAccount extends UserProfile {
  passwordHash: string;
}

export function simpleHash(input: string): string {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (Math.imul(31, h) + input.charCodeAt(i)) | 0;
  }
  return `h_${Math.abs(h).toString(16)}`;
}

export const storage = {
  getUser: () => safeGet<UserProfile | null>(KEYS.user, null),
  setUser: (u: UserProfile | null) => safeSet(KEYS.user, u),

  getAccounts: () => safeGet<StoredAccount[]>(KEYS.accounts, []),
  saveAccount: (acc: StoredAccount) => {
    const all = safeGet<StoredAccount[]>(KEYS.accounts, []);
    const idx = all.findIndex((a) => a.email.toLowerCase() === acc.email.toLowerCase());
    if (idx >= 0) all[idx] = acc;
    else all.push(acc);
    safeSet(KEYS.accounts, all);
  },

  getDonations: () => safeGet<DonationRecord[]>(KEYS.donations, []),
  setDonations: (list: DonationRecord[]) => safeSet(KEYS.donations, list),

  getSavedIds: () => safeGet<string[]>(KEYS.savedIds, []),
  setSavedIds: (ids: string[]) => safeSet(KEYS.savedIds, ids),

  getCustomPets: () => safeGet<PetRecord[]>(KEYS.customPets, []),
  setCustomPets: (pets: PetRecord[]) => safeSet(KEYS.customPets, pets),
};
