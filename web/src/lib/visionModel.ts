import type * as ortType from "onnxruntime-web/wasm";
import { loadVisionGallery } from "./dataLoader";
import type { PetRecord, TwinInferenceResult, TwinMatch } from "@/types/pet";

declare global {
  interface Window {
    ort?: typeof ortType;
  }
}

let ortPromise: Promise<typeof ortType> | null = null;
let twinSessionPromise: Promise<ortType.InferenceSession> | null = null;
let gateSessionPromise: Promise<ortType.InferenceSession> | null = null;
let labelsPromise: Promise<string[]> | null = null;

function getOrt(): Promise<typeof ortType> {
  if (!ortPromise) {
    ortPromise = new Promise((resolve, reject) => {
      if (typeof window === "undefined") {
        reject(new Error("ONNX runtime only runs in browser"));
        return;
      }
      if (window.ort) {
        resolve(window.ort);
        return;
      }
      const existing = document.querySelector('script[src="/ort/ort.wasm.min.js"]');
      if (existing) {
        const wait = setInterval(() => {
          if (window.ort) {
            clearInterval(wait);
            resolve(window.ort);
          }
        }, 25);
        return;
      }
      const script = document.createElement("script");
      script.src = "/ort/ort.wasm.min.js";
      script.async = true;
      script.onload = () => {
        if (window.ort) resolve(window.ort);
        else reject(new Error("ONNX Runtime failed to initialize window.ort"));
      };
      script.onerror = () => reject(new Error("Failed to load /ort/ort.wasm.min.js"));
      document.head.appendChild(script);
    });
  }
  return ortPromise;
}

async function getSessions(): Promise<{
  twinSession: ortType.InferenceSession;
  gateSession: ortType.InferenceSession;
  labels: string[];
}> {
  const ort = await getOrt();
  ort.env.wasm.wasmPaths = "/ort/";
  ort.env.wasm.numThreads = 1;

  if (!twinSessionPromise) {
    twinSessionPromise = ort.InferenceSession.create("/models/mobilenetv3_seenpaws.onnx", {
      executionProviders: ["wasm"],
    });
  }
  if (!gateSessionPromise) {
    gateSessionPromise = ort.InferenceSession.create("/models/mobilenetv3_pet_gate.onnx", {
      executionProviders: ["wasm"],
    });
  }
  if (!labelsPromise) {
    labelsPromise = fetch("/models/imagenet_labels.json").then((r) =>
      r.ok ? r.json() : []
    );
  }

  const [twinSession, gateSession, labels] = await Promise.all([
    twinSessionPromise,
    gateSessionPromise,
    labelsPromise,
  ]);
  return { twinSession, gateSession, labels };
}

const IMAGENET_MEAN = [0.485, 0.456, 0.406];
const IMAGENET_STD = [0.229, 0.224, 0.225];

async function imageSourceToTensor(
  src: string | File
): Promise<{ tensor: ortType.Tensor; pixelStd: number }> {
  const ort = await getOrt();
  const url = typeof src === "string" ? src : URL.createObjectURL(src);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image file"));
      el.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 224;
    canvas.height = 224;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.drawImage(img, 0, 0, 224, 224);
    const { data } = ctx.getImageData(0, 0, 224, 224);

    const nPix = 224 * 224;
    const floatData = new Float32Array(3 * nPix);
    let sum = 0;
    let sumSq = 0;

    for (let i = 0; i < nPix; i++) {
      const r = data[i * 4] / 255;
      const g = data[i * 4 + 1] / 255;
      const b = data[i * 4 + 2] / 255;
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      sum += gray;
      sumSq += gray * gray;

      floatData[i] = (r - IMAGENET_MEAN[0]) / IMAGENET_STD[0];
      floatData[nPix + i] = (g - IMAGENET_MEAN[1]) / IMAGENET_STD[1];
      floatData[2 * nPix + i] = (b - IMAGENET_MEAN[2]) / IMAGENET_STD[2];
    }

    const mean = sum / nPix;
    const pixelStd = Math.sqrt(Math.max(0, sumSq / nPix - mean * mean));
    const tensor = new ort.Tensor("float32", floatData, [1, 3, 224, 224]);
    return { tensor, pixelStd };
  } finally {
    if (typeof src !== "string") {
      URL.revokeObjectURL(url);
    }
  }
}

function dotProduct(a: Float32Array | number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < b.length; i++) s += a[i] * b[i];
  return s;
}

export async function runPetTwinInference(
  imageInput: string | File,
  pets: PetRecord[],
  topK = 3
): Promise<TwinInferenceResult> {
  const t0 = performance.now();
  const [{ tensor, pixelStd }, { twinSession, gateSession, labels }, gallery] =
    await Promise.all([
      imageSourceToTensor(imageInput),
      getSessions(),
      loadVisionGallery(),
    ]);

  if (pixelStd < 0.04) {
    return {
      isValidPet: false,
      oodReason: `This image looks blank or solid-colored (contrast ${pixelStd.toFixed(3)}). Please upload a clear photo of a dog or cat.`,
      speciesProbDog: 0.5,
      speciesProbCat: 0.5,
      predictedSpecies: "Dog",
      pawpularityScore: 0,
      maxCentroidSim: 0,
      pixelStd,
      inferenceMs: Number((performance.now() - t0).toFixed(1)),
      matches: [],
    };
  }

  // Run open-world ImageNet-1K Pet Gate + SeenPaws Twin model
  const [gateOut, outputs] = await Promise.all([
    gateSession.run({ pixel_values: tensor }),
    twinSession.run({ pixel_values: tensor }),
  ]);

  const gatePetProb = (gateOut.pet_prob.data as Float32Array)[0];
  const gateTopIdx = Math.round((gateOut.top_idx.data as Float32Array)[0]);
  const gateTopLabel = labels[gateTopIdx] || "non-pet object";

  const emb = outputs.embedding.data as Float32Array;
  const pawp = (outputs.pawpularity.data as Float32Array)[0];
  const spProb = outputs.species_prob.data as Float32Array;

  const dogSim = dotProduct(emb, gallery.index.dog_centroid);
  const catSim = dotProduct(emb, gallery.index.cat_centroid);
  const maxCentroidSim = Math.max(dogSim, catSim);

  // Open-world ImageNet gate (>= 8% dog/cat probability) + closed-world centroid check
  const PET_GATE_CUTOFF = 0.08;
  const CENTROID_CUTOFF = 0.72;
  const isValidPet = gatePetProb >= PET_GATE_CUTOFF && maxCentroidSim >= CENTROID_CUTOFF;

  if (!isValidPet) {
    return {
      isValidPet: false,
      oodReason: `Our pet detector thinks this looks closer to "${gateTopLabel}" (dog/cat confidence ${(gatePetProb * 100).toFixed(1)}%). Please try a clearer photo of a dog or cat!`,
      speciesProbDog: spProb[0],
      speciesProbCat: spProb[1],
      predictedSpecies: spProb[0] >= spProb[1] ? "Dog" : "Cat",
      pawpularityScore: Number(pawp.toFixed(1)),
      maxCentroidSim: Number(maxCentroidSim.toFixed(4)),
      pixelStd: Number(pixelStd.toFixed(4)),
      inferenceMs: Number((performance.now() - t0).toFixed(1)),
      matches: [],
    };
  }

  const petMap = new Map<string, PetRecord>();
  for (const p of pets) {
    petMap.set(p.id, p);
  }

  const dim = gallery.index.dim;
  const scale = gallery.index.emb_scale / 127.0;
  const embArr = gallery.embeddings;
  const predSpeciesNum = spProb[0] >= spProb[1] ? 1 : 2;

  const candidates: TwinMatch[] = [];
  for (let i = 0; i < gallery.index.n_pets; i++) {
    const pid = gallery.index.pet_ids[i];
    const pet = petMap.get(pid);
    if (!pet || !pet.thumb || pet.integrity !== "verified") continue;
    const offset = i * dim;
    let sim = 0;
    for (let d = 0; d < dim; d++) {
      sim += emb[d] * (embArr[offset + d] * scale);
    }
    if (pet.type === predSpeciesNum) {
      candidates.push({ pet, similarity: sim });
    }
  }

  candidates.sort((a, b) => b.similarity - a.similarity);
  const topMatches = candidates.slice(0, topK);

  return {
    isValidPet: true,
    speciesProbDog: spProb[0],
    speciesProbCat: spProb[1],
    predictedSpecies: predSpeciesNum === 1 ? "Dog" : "Cat",
    pawpularityScore: Number(pawp.toFixed(1)),
    maxCentroidSim: Number(maxCentroidSim.toFixed(4)),
    pixelStd: Number(pixelStd.toFixed(4)),
    inferenceMs: Number((performance.now() - t0).toFixed(1)),
    matches: topMatches,
  };
}
