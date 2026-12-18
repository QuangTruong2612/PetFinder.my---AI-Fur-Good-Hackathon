import { gunzipSync, strFromU8 } from "fflate";
import type { PetRecord, VisionIndex } from "@/types/pet";

let cachedPetsPromise: Promise<PetRecord[]> | null = null;
let cachedVisionPromise: Promise<{ index: VisionIndex; embeddings: Int8Array }> | null = null;

async function fetchJsonGz<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${url} (${res.status})`);
  }
  const buf = new Uint8Array(await res.arrayBuffer());
  // If CDN/server auto-decompressed gzip (starts with '{' or '['), parse directly; else gunzip
  const isPlainJson = buf[0] === 0x7b || buf[0] === 0x5b;
  const text = isPlainJson ? strFromU8(buf) : strFromU8(gunzipSync(buf));
  return JSON.parse(text) as T;
}

export function loadPrecomputedPets(): Promise<PetRecord[]> {
  if (!cachedPetsPromise) {
    cachedPetsPromise = fetchJsonGz<PetRecord[]>("/data/pets_precomputed.json.gz");
  }
  return cachedPetsPromise;
}

export function loadVisionGallery(): Promise<{ index: VisionIndex; embeddings: Int8Array }> {
  if (!cachedVisionPromise) {
    cachedVisionPromise = (async () => {
      const [index, embRes] = await Promise.all([
        fetchJsonGz<VisionIndex>("/data/pet_vision_index.json.gz"),
        fetch("/data/pet_embeddings_i8.bin"),
      ]);
      if (!embRes.ok) {
        throw new Error(`Failed to load embeddings (${embRes.status})`);
      }
      const embBuf = await embRes.arrayBuffer();
      return { index, embeddings: new Int8Array(embBuf) };
    })();
  }
  return cachedVisionPromise;
}
