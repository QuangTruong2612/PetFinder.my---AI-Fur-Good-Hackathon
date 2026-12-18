import type { LivePetFormInput } from "@/types/pet";

interface ModelMeta {
  features: string[];
  platt_invisible: { a: number; b: number };
  platt_adopted30: { a: number; b: number };
}

declare global {
  interface Window {
    scoreInvisiblePet?: (input: number[]) => [number, number];
    scoreAdopted30d?: (input: number[]) => [number, number];
  }
}

let loadPromise: Promise<ModelMeta> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load script ${src}`));
    document.head.appendChild(s);
  });
}

export async function ensureTabularModels(): Promise<ModelMeta> {
  if (!loadPromise) {
    loadPromise = (async () => {
      const [, , metaRes] = await Promise.all([
        loadScript("/models/lgbm_invisible.js"),
        loadScript("/models/lgbm_adopted30.js"),
        fetch("/models/model_meta.json"),
      ]);
      if (!metaRes.ok) throw new Error("Failed to load model_meta.json");
      return (await metaRes.json()) as ModelMeta;
    })();
  }
  return loadPromise;
}

function logit(p: number): number {
  const clipped = Math.min(1 - 1e-6, Math.max(1e-6, p));
  return Math.log(clipped / (1 - clipped));
}

function sigmoid(x: number): number {
  return x < 0 ? Math.exp(x) / (1 + Math.exp(x)) : 1 / (1 + Math.exp(-x));
}

function applyPlatt(rawP: number, a: number, b: number): number {
  return sigmoid(a * logit(rawP) + b);
}

export function buildFeatureVector(form: LivePetFormInput): number[] {
  const age = Math.max(0, form.age);
  const logAge = Math.log1p(age);
  const ageGe4m = age >= 4 ? 1 : 0;
  const isMixed =
    form.breed2 !== 0 || [307, 266, 265, 299].includes(form.breed1) ? 1 : 0;

  const isVacYes = form.vaccinated === 1 ? 1 : 0;
  const isVacUnk = form.vaccinated === 3 ? 1 : 0;
  const isDewYes = form.dewormed === 1 ? 1 : 0;
  const isDewUnk = form.dewormed === 3 ? 1 : 0;
  const isSterYes = form.sterilized === 1 ? 1 : 0;
  const isSterUnk = form.sterilized === 3 ? 1 : 0;
  const isHealthy = form.health === 1 ? 1 : 0;

  const qty = Math.max(1, form.quantity);
  const isGroup = qty > 1 ? 1 : 0;
  const fee = Math.max(0, form.fee);
  const isFree = fee === 0 ? 1 : 0;
  const logFee = Math.log1p(fee);

  const photos = Math.max(0, form.photoAmt);
  const hasNoPhoto = photos === 0 ? 1 : 0;
  const videos = Math.max(0, form.videoAmt);

  const nameTrim = form.name.trim();
  const hasName = nameTrim.length > 0 ? 1 : 0;
  const nameLen = nameTrim.length;

  const desc = form.description || "";
  const descLen = desc.length;
  const descWords = desc.trim() ? desc.trim().split(/\s+/).length : 0;
  const descExclam = (desc.match(/!/g) || []).length;

  const rescuerPets = Math.max(1, form.rescuerPetCount);
  const logRescuerPets = Math.log1p(rescuerPets);

  return [
    form.type,
    age,
    logAge,
    ageGe4m,
    form.breed1,
    form.breed2,
    isMixed,
    form.gender,
    form.color1,
    form.color2,
    form.color3,
    form.maturitySize,
    form.furLength,
    isVacYes,
    isVacUnk,
    isDewYes,
    isDewUnk,
    isSterYes,
    isSterUnk,
    form.health,
    isHealthy,
    qty,
    isGroup,
    fee,
    isFree,
    logFee,
    form.state,
    photos,
    hasNoPhoto,
    videos,
    hasName,
    nameLen,
    descLen,
    descWords,
    descExclam,
    rescuerPets,
    logRescuerPets,
  ];
}

export interface LiveTabularInference {
  pInvisible: number;
  pAdopted30d: number;
  pAdopted30dWithPhoto: number;
  pAdopted30dWithMed: number;
  pAdopted30dCombined: number;
  upliftPhotoPp: number;
  upliftMedPp: number;
  upliftCombinedPp: number;
  integrityFlag: "verified" | "review";
  integrityNotes: string[];
  inferenceMs: number;
}

export async function runLiveTabularInference(
  form: LivePetFormInput
): Promise<LiveTabularInference> {
  const t0 = performance.now();
  const meta = await ensureTabularModels();
  if (!window.scoreInvisiblePet || !window.scoreAdopted30d) {
    throw new Error("LightGBM JS scoring functions not initialized");
  }

  const baseVec = buildFeatureVector(form);
  const rawInv = window.scoreInvisiblePet(baseVec)[1];
  const raw30 = window.scoreAdopted30d(baseVec)[1];

  const pInvisible = applyPlatt(rawInv, meta.platt_invisible.a, meta.platt_invisible.b);
  const pAdopted30d = applyPlatt(raw30, meta.platt_adopted30.a, meta.platt_adopted30.b);

  // Counterfactual Photo >= 4
  const phVec = buildFeatureVector({ ...form, photoAmt: Math.max(4, form.photoAmt) });
  const p30Photo = applyPlatt(
    window.scoreAdopted30d(phVec)[1],
    meta.platt_adopted30.a,
    meta.platt_adopted30.b
  );

  // Counterfactual Medical (Vaccinated=1, Dewormed=1)
  const medVec = buildFeatureVector({ ...form, vaccinated: 1, dewormed: 1 });
  const p30Med = applyPlatt(
    window.scoreAdopted30d(medVec)[1],
    meta.platt_adopted30.a,
    meta.platt_adopted30.b
  );

  // Counterfactual Combined
  const combVec = buildFeatureVector({
    ...form,
    photoAmt: Math.max(4, form.photoAmt),
    vaccinated: 1,
    dewormed: 1,
  });
  const p30Comb = applyPlatt(
    window.scoreAdopted30d(combVec)[1],
    meta.platt_adopted30.a,
    meta.platt_adopted30.b
  );

  // Integrity rules check
  const descWords = form.description.trim()
    ? form.description.trim().split(/\s+/).length
    : 0;
  const integrityNotes: string[] = [];
  if (form.fee > 300) integrityNotes.push(`Unusually high fee (RM${form.fee})`);
  if (form.photoAmt === 0 && descWords < 5)
    integrityNotes.push("Missing photos and < 5 bio words");
  if (form.quantity > 10) integrityNotes.push(`Extreme litter quantity (${form.quantity})`);

  const integrityFlag = integrityNotes.length > 0 ? "review" : "verified";

  return {
    pInvisible,
    pAdopted30d,
    pAdopted30dWithPhoto: Math.max(pAdopted30d, p30Photo),
    pAdopted30dWithMed: Math.max(pAdopted30d, p30Med),
    pAdopted30dCombined: Math.max(pAdopted30d, p30Comb),
    upliftPhotoPp: Math.max(0, (p30Photo - pAdopted30d) * 100),
    upliftMedPp: Math.max(0, (p30Med - pAdopted30d) * 100),
    upliftCombinedPp: Math.max(0, (p30Comb - pAdopted30d) * 100),
    integrityFlag,
    integrityNotes,
    inferenceMs: Number((performance.now() - t0).toFixed(2)),
  };
}
