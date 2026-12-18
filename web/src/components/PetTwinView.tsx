"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Heart,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { runPetTwinInference } from "@/lib/visionModel";
import type { PetRecord, TwinInferenceResult } from "@/types/pet";
import { formatAge } from "./PetCard";

interface PetTwinViewProps {
  pets: PetRecord[];
  defaultPetName?: string;
  initialSampleIdx?: number | null;
  onInspectPet: (pet: PetRecord) => void;
  onSendTributeGift: (
    pet: PetRecord,
    amountUsd: number,
    packageName: string,
    projectedAfterPct: number,
    tributePetName: string
  ) => void;
}

export function PetTwinView({
  pets,
  defaultPetName,
  initialSampleIdx,
  onInspectPet,
  onSendTributeGift,
}: PetTwinViewProps) {
  const [petName, setPetName] = useState(defaultPetName || "Mochi");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TwinInferenceResult | null>(null);

  const runOnSource = async (src: string | File, displayUrl: string) => {
    setPreviewUrl(displayUrl);
    setLoading(true);
    setError(null);
    try {
      const res = await runPetTwinInference(src, pets, 3);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not analyze this image");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialSampleIdx && pets.length > 0) {
      const url = `/samples/sample_pet_${initialSampleIdx}.jpg`;
      runOnSource(url, url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSampleIdx]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid JPG or PNG photo.");
      return;
    }
    const objUrl = URL.createObjectURL(file);
    runOnSource(file, objUrl);
  };

  const testBlankOodProbe = () => {
    const c = document.createElement("canvas");
    c.width = 224;
    c.height = 224;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 224, 224);
    }
    const dataUrl = c.toDataURL("image/png");
    runOnSource(dataUrl, dataUrl);
  };

  const cleanPetName = petName.trim() || "Your Pet";

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      {/* Warm Editorial Twin Card */}
      <div className="plush-card rounded-[34px] border-2 border-[#ffe0cc] bg-gradient-to-br from-[#fff5eb] via-[#ffefe4] to-[#ffe6ee] p-6 sm:p-8">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
              <Sparkles className="h-3.5 w-3.5" /> Same eyes, different world
            </span>
            <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#43302b] sm:text-4xl">
              Meet {cleanPetName}&apos;s Shelter Twin! 🐾
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              While {cleanPetName} is curled up safely at home, a dog or cat who looks just like them is still
              waiting at a Malaysian shelter. Upload a photo to find their closest match and send a warm meal in{" "}
              <strong>{cleanPetName}&apos;s name</strong>.
            </p>

            {/* Name + Upload Controls */}
            <div className="mt-5 flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700">
                  Your pet&apos;s name
                </label>
                <input
                  type="text"
                  value={petName}
                  maxLength={24}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="e.g. Mochi"
                  className="mt-1 w-44 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-stone-900 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <label className="plush-btn inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#ff7a59] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#f26846]">
                <Upload className="h-4 w-4" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* 1-Click Sample Photos + subtle OOD check */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <span className="font-medium">No photo handy? Try:</span>
              {[1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  onClick={() => runOnSource(`/samples/sample_pet_${idx}.jpg`, `/samples/sample_pet_${idx}.jpg`)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 font-semibold text-stone-700 transition hover:border-orange-400"
                >
                  <img
                    src={`/samples/sample_pet_${idx}.jpg`}
                    alt={`Sample ${idx}`}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                  Sample #{idx}
                </button>
              ))}
              <button
                type="button"
                onClick={testBlankOodProbe}
                className="ml-auto text-[11px] font-medium text-stone-400 underline hover:text-stone-600"
              >
                Test non-pet rejection
              </button>
            </div>
            <p className="mt-2 text-[11px] text-stone-400">
              Private by design — your photo stays on your device and is never uploaded to a server.
            </p>
          </div>

          {/* Preview Box */}
          <div className="md:col-span-5">
            <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
              {previewUrl ? (
                <div className="relative overflow-hidden rounded-xl bg-stone-100">
                  <img
                    src={previewUrl}
                    alt={cleanPetName}
                    className="h-60 w-full object-cover"
                  />
                  {loading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900/55 text-white backdrop-blur-xs">
                      <Loader2 className="h-7 w-7 animate-spin" />
                      <span className="mt-2 text-xs font-semibold">
                        Finding {cleanPetName}&apos;s lookalike...
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex h-60 flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-200 bg-amber-50/30 text-center text-xs text-stone-500">
                  <Upload className="mb-2 h-8 w-8 text-orange-400" />
                  <span className="font-semibold text-stone-700">
                    Upload a dog or cat photo
                  </span>
                  <span className="mt-1">or click one of the 3 sample pets</span>
                </div>
              )}

              {result && !loading && result.isValidPet && (
                <div className="mt-2.5 flex items-center justify-between px-1 text-xs text-stone-500">
                  <span>
                    Detected: <strong className="text-stone-800">{result.predictedSpecies}</strong>
                  </span>
                  <span>
                    Photo appeal: <strong className="text-stone-800">{result.pawpularityScore}/100</strong>
                  </span>
                  <span className="text-[11px] text-emerald-700">
                    {result.inferenceMs} ms on device
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* OOD Non-Pet Message */}
      {result && !result.isValidPet && !loading && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <div className="font-bold">We couldn&apos;t spot a dog or cat clearly</div>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">{result.oodReason}</p>
          </div>
        </div>
      )}

      {/* Top-3 Twin Matches */}
      {result && result.isValidPet && result.matches.length > 0 && !loading && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-stone-900">
              {cleanPetName}&apos;s Lookalikes Waiting at Shelters
            </h3>
            <p className="text-xs text-stone-500">
              Send a $3 meal gift from {cleanPetName} and share their kindness card.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {result.matches.map(({ pet, similarity }, idx) => {
              const beforePct = Math.round(pet.p_30d * 100);
              const afterPct = Math.min(96, Math.round((pet.p_30d + pet.up_comb) * 100));
              return (
                <div
                  key={pet.id}
                  className="plush-card flex flex-col overflow-hidden rounded-[28px] border-2 border-[#faece2] bg-white p-2.5"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#fff3e6]">
                    <img
                      src={`/pet-images/${pet.id}.jpg`}
                      alt={pet.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#43302b] shadow-xs">
                      #{idx + 1} Twin • {(similarity * 100).toFixed(0)}% Match 💕
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
                    <h4 className="font-display text-lg font-bold text-[#43302b]">{pet.name}</h4>
                    <p className="text-xs text-stone-500">
                      {formatAge(pet.age)} • {pet.breed} • {pet.state}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs text-stone-600">
                      {pet.snippet || "Waiting for a family to notice them."}
                    </p>

                    <div className="mt-auto flex gap-2 pt-4">
                      <button
                        onClick={() => onInspectPet(pet)}
                        className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                      >
                        Story
                      </button>
                      <button
                        onClick={() =>
                          onSendTributeGift(
                            pet,
                            3,
                            `Twin Meal Gift from ${cleanPetName}`,
                            afterPct || beforePct,
                            cleanPetName
                          )
                        }
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-xs font-bold text-white hover:bg-orange-700"
                      >
                        <Heart className="h-3.5 w-3.5" />
                        Gift from {cleanPetName} ($3)
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
