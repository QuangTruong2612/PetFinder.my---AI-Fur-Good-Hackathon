"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import type { PetRecord } from "@/types/pet";
import { formatAge } from "./PetCard";

interface PetDetailModalProps {
  pet: PetRecord;
  onClose: () => void;
  onSponsor: (pet: PetRecord, amountUsd: number, packageName: string, projectedAfterPct: number) => void;
}

export function PetDetailModal({ pet, onClose, onSponsor }: PetDetailModalProps) {
  const [simPhotoBoost, setSimPhotoBoost] = useState(pet.photos < 4);
  const [simMedBoost, setSimMedBoost] = useState(pet.vac !== 1 || pet.dew !== 1);

  const basePct = Math.round(pet.p_30d * 100);
  const addPhotoPp = simPhotoBoost ? pet.up_photo * 100 : 0;
  const addMedPp = simMedBoost ? pet.up_med * 100 : 0;
  const rawCombPp = simPhotoBoost && simMedBoost ? pet.up_comb * 100 : addPhotoPp + addMedPp;
  const projectedPct = Math.min(96, Math.round(basePct + rawCombPp));
  const deltaPp = Math.max(0, projectedPct - basePct);

  // Readiness checklist progress (never shows depressing "17% -> 17%")
  const checks = [
    { label: "Vaccinated", ok: pet.vac === 1 },
    { label: "Dewormed", ok: pet.dew === 1 },
    { label: "Spayed / Neutered (4m+)", ok: pet.age < 4 || pet.ster === 1 },
    { label: `Clear photo gallery (${pet.photos} uploaded)`, ok: pet.photos >= 3 },
  ];
  const readyBase = checks.filter((c) => c.ok).length;
  const readyAfter = Math.min(
    4,
    readyBase + (simPhotoBoost && pet.photos < 3 ? 1 : 0) + (simMedBoost && (pet.vac !== 1 || pet.dew !== 1) ? 1 : 0)
  );
  const readyBasePct = Math.round((readyBase / 4) * 100);
  const readyAfterPct = Math.max(readyBasePct, Math.round((readyAfter / 4) * 100));
  const showAdoptionOddsJump = deltaPp >= 2;

  const remainingUsd = Math.max(3, pet.goal_usd - pet.raised_usd);
  const isReview = pet.integrity === "review";

  const microPackages = [
    {
      name: "Finish Full Care Goal",
      amount: remainingUsd,
      tag: pet.missing.slice(0, 2).join(" + ") || "Complete readiness",
    },
    { name: "1 Week of Warm Meals", amount: 3, tag: "Keeps them fed while waiting" },
    { name: "Photo & Profile Spotlight", amount: 2, tag: "Helps adopters notice them" },
    { name: "Vaccine & Deworming Kit", amount: 6, tag: "Gets them adoption-ready" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#43302b]/45 p-4 backdrop-blur-xs">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[32px] border-4 border-[#fff3e6] bg-white shadow-2xl">
        <button
          onClick={onClose}
          className="sticky float-right right-4 top-4 z-10 m-4 rounded-full bg-white/95 p-2 text-stone-500 shadow hover:bg-stone-100 hover:text-stone-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-6 p-6 md:grid-cols-12">
          {/* Left Column */}
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-amber-50">
              {pet.thumb ? (
                <img
                  src={pet.customImageUrl || `/pet-images/${pet.id}.jpg`}
                  alt={pet.name}
                  className="h-64 w-full object-cover"
                />
              ) : (
                <div className="flex h-64 w-full flex-col items-center justify-center text-amber-800">
                  <Sparkles className="mb-2 h-8 w-8" />
                  <span className="text-sm font-bold">{pet.name}</span>
                  <span className="text-xs">Profile #{pet.id}</span>
                </div>
              )}
            </div>

            <div className="mt-4 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <Users className="h-4 w-4 text-orange-600" />
                About {pet.name}&apos;s Rescuer
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                {pet.rescuer_pets >= 10
                  ? `This rescuer is caring for ${pet.rescuer_pets} animals at the same time in ${pet.state}. Even a small gift directly eases their food and vet bills.`
                  : pet.rescuer_pets === 1
                  ? `An independent rescuer in ${pet.state} trying to find a loving home for ${pet.name}.`
                  : `Local rescuer caring for ${pet.rescuer_pets} pets in ${pet.state}.`}
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50/80 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-stone-700">
                <Stethoscope className="h-4 w-4 text-teal-600" />
                Care Checklist ({readyBase}/4 ready)
              </div>
              <ul className="space-y-1.5 text-xs">
                {checks.map((item) => (
                  <li key={item.label} className="flex items-center justify-between">
                    <span className="text-stone-600">{item.label}</span>
                    {item.ok ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Done
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <AlertCircle className="h-3.5 w-3.5" /> Needed
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column */}
          <div className="md:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-bold text-[#43302b]">
                {pet.name} {pet.type === 1 ? "🐶" : "🐱"}
              </h2>
              {pet.integrity === "verified" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified Listing
                </span>
              )}
            </div>

            <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
              <span>{pet.type === 1 ? "Dog" : "Cat"}</span> • <span>{pet.breed}</span> •{" "}
              <span>{pet.color}</span> • <span>{formatAge(pet.age)}</span> •{" "}
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="h-3 w-3" /> {pet.state}
              </span>
            </p>

            <p className="mt-3.5 rounded-2xl bg-stone-50 p-3.5 text-xs leading-relaxed text-stone-700">
              &ldquo;{pet.snippet || "Gentle friend waiting patiently at the shelter for a loving home."}&rdquo;
            </p>

            <div className="mt-4">
              <h4 className="text-xs font-bold text-stone-700">
                Why {pet.name} is still waiting
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {pet.reasons.map((r) => (
                  <span
                    key={r}
                    className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Impact Box (never shows flat 17% -> 17%) */}
            <div className="mt-5 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                  {showAdoptionOddsJump
                    ? `How your support boosts ${pet.name}'s 30-day odds`
                    : `How your support unlocks ${pet.name}'s readiness`}
                </span>
                <span className="shrink-0 text-sm font-extrabold text-emerald-700">
                  {showAdoptionOddsJump
                    ? `${basePct}% → ${projectedPct}% (+${deltaPp}%)`
                    : `${readyBase}/4 → ${readyAfter}/4 Ready`}
                </span>
              </div>

              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                {showAdoptionOddsJump ? (
                  <div className="flex h-full">
                    <div
                      className="bg-stone-400 transition-all duration-300"
                      style={{ width: `${basePct}%` }}
                    />
                    <div
                      className="bg-emerald-500 transition-all duration-300"
                      style={{ width: `${deltaPp}%` }}
                    />
                  </div>
                ) : (
                  <div className="flex h-full">
                    <div
                      className="bg-stone-400 transition-all duration-300"
                      style={{ width: `${readyBasePct}%` }}
                    />
                    <div
                      className="bg-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.max(0, readyAfterPct - readyBasePct)}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={simPhotoBoost}
                    onChange={(e) => setSimPhotoBoost(e.target.checked)}
                    className="rounded border-emerald-400 text-emerald-600"
                  />
                  <Camera className="h-3.5 w-3.5 text-emerald-700" />
                  Clearer photos &amp; spotlight
                  {pet.up_photo >= 0.01 && ` (+${(pet.up_photo * 100).toFixed(1)}%)`}
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={simMedBoost}
                    onChange={(e) => setSimMedBoost(e.target.checked)}
                    className="rounded border-emerald-400 text-emerald-600"
                  />
                  <Stethoscope className="h-3.5 w-3.5 text-emerald-700" />
                  Vaccination &amp; deworming
                  {pet.up_med >= 0.01 && ` (+${(pet.up_med * 100).toFixed(1)}%)`}
                </label>
              </div>
            </div>

            {/* Clean Micro-Packages */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900">
                  Can&apos;t adopt today? Sponsor {pet.name}&apos;s wait
                </h4>
                <span className="text-[11px] font-medium text-stone-500">
                  One-time gift • Test mode
                </span>
              </div>

              {isReview ? (
                <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">
                  This listing is awaiting manual shelter verification before accepting sponsorships.
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {microPackages.map((pkg) => (
                    <button
                      key={pkg.name}
                      onClick={() => onSponsor(pet, pkg.amount, pkg.name, projectedPct)}
                      className="flex min-h-[64px] items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 text-left transition hover:border-orange-400 hover:bg-amber-50/40"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-stone-900">{pkg.name}</div>
                        <div className="truncate text-[11px] text-stone-500">{pkg.tag}</div>
                      </div>
                      <span className="plush-btn inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#ff7a59] px-3 py-1.5 text-xs font-extrabold text-white">
                        <Heart className="h-3 w-3 fill-white" />${pkg.amount}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
