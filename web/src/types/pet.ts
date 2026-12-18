export interface PetRecord {
  id: string;
  name: string;
  type: number; // 1 = Dog, 2 = Cat
  age: number; // months
  breed: string;
  color: string;
  state: string;
  vac: number; // 1=Yes, 2=No, 3=Not Sure
  dew: number;
  ster: number;
  health: number; // 1=Healthy, 2=Minor, 3=Serious
  qty: number;
  fee: number;
  photos: number;
  has_img: boolean;
  thumb: boolean;
  pawp: number;
  rescuer_id: string;
  rescuer_pets: number;
  speed: number;
  p_inv: number;
  p_30d: number;
  up_photo: number;
  up_med: number;
  up_comb: number;
  reasons: string[];
  missing: string[];
  goal_usd: number;
  raised_usd: number;
  integrity: "verified" | "review";
  snippet: string;
  customImageUrl?: string;
}

export type UserRole = "guardian" | "rescuer";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  petName?: string;
  shelterName?: string;
  joinedAt: string;
}

export interface VisionIndex {
  dim: number;
  n_pets: number;
  emb_scale: number;
  dog_centroid: number[];
  cat_centroid: number[];
  ood_centroid_sim_threshold: number;
  pet_ids: string[];
  pawp_scores: number[];
}

export interface TwinMatch {
  pet: PetRecord;
  similarity: number;
}

export interface TwinInferenceResult {
  isValidPet: boolean;
  oodReason?: string;
  speciesProbDog: number;
  speciesProbCat: number;
  predictedSpecies: "Dog" | "Cat";
  pawpularityScore: number;
  maxCentroidSim: number;
  pixelStd: number;
  inferenceMs: number;
  matches: TwinMatch[];
}

export interface DonationRecord {
  id: string;
  petId: string;
  petName: string;
  rescuerId: string;
  amountUsd: number;
  packageName: string;
  tributePetName?: string;
  upliftBeforePct: number;
  upliftAfterPct: number;
  timestamp: string;
  botScore: number;
}

export interface LivePetFormInput {
  type: 1 | 2;
  age: number;
  breed1: number;
  breed2: number;
  gender: 1 | 2 | 3;
  color1: number;
  color2: number;
  color3: number;
  maturitySize: 1 | 2 | 3 | 4;
  furLength: 1 | 2 | 3;
  vaccinated: 1 | 2 | 3;
  dewormed: 1 | 2 | 3;
  sterilized: 1 | 2 | 3;
  health: 1 | 2 | 3;
  quantity: number;
  fee: number;
  state: number;
  photoAmt: number;
  videoAmt: number;
  name: string;
  description: string;
  rescuerPetCount: number;
}
