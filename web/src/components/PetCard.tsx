"use client";

import React from "react";
import { Bookmark, Heart, MapPin, PawPrint, ShieldCheck } from "lucide-react";
import type { PetRecord } from "@/types/pet";

interface PetCardProps {
  pet: PetRecord;
  isSaved?: boolean;
  onToggleSave?: (petId: string) => void;
  onInspect: (pet: PetRecord) => void;
  onQuickSponsor: (pet: PetRecord) => void;
}

export function formatAge(months: number): string {
  if (months < 1) return "Tiny baby";
  if (months < 12) return `${months} mo${months > 1 ? "s" : ""}`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m > 0 ? `${y}y ${m}m` : `${y} yr${y > 1 ? "s" : ""}`;
}

interface CuriosityMeta {
  badge: string;
  badgeStyle: string;
  hook: string;
}

export function getCuriosityMeta(pet: PetRecord): CuriosityMeta {
  const s = (pet.snippet || "").toLowerCase();
  const rem = Math.max(0, pet.goal_usd - pet.raised_usd);

  if (pet.integrity === "review") {
    return {
      badge: "🔍 Shelter Check",
      badgeStyle: "bg-[#f3ece8] text-[#6b5149]",
      hook: "Pausing gifts while shelter checks details",
    };
  }
  if (s.includes("drain")) {
    return {
      badge: "🐾 Drain Rescue",
      badgeStyle: "bg-[#fff1d6] text-[#9a5b13]",
      hook: "Found in a drain — now dreaming of a cozy sofa!",
    };
  }
  if (s.includes("accident") || s.includes("injured")) {
    return {
      badge: "🩹 Brave Cutie",
      badgeStyle: "bg-[#ffe4ec] text-[#b43b5a]",
      hook: "Healed up strong — ready for gentle cuddles",
    };
  }
  if (s.includes("abandoned") || s.includes("dumped")) {
    return {
      badge: "💕 Needs Extra Love",
      badgeStyle: "bg-[#ffe8dc] text-[#b8472a]",
      hook: "Left behind once, still wagging for a best friend",
    };
  }
  if (s.includes("command") || s.includes("shake") || s.includes("obey")) {
    return {
      badge: "🌟 Knows Tricks!",
      badgeStyle: "bg-[#e3f7f3] text-[#147d64]",
      hook: "Already knows tricks — how is nobody adopting them?",
    };
  }
  if (pet.up_comb >= 0.08) {
    return {
      badge: `✨ +${Math.round(pet.up_comb * 100)}% Spotlight`,
      badgeStyle: "bg-[#efe8ff] text-[#6441a5]",
      hook: "Shy on camera — one cute photo boost helps tons!",
    };
  }
  if (pet.raised_usd > 0 && rem > 0 && rem <= 3) {
    return {
      badge: `💛 $${rem} to Goal!`,
      badgeStyle: "bg-[#e3f7f3] text-[#147d64]",
      hook: `So close! Just $${rem} away from ${pet.missing[0] || "care"}`,
    };
  }
  if (pet.rescuer_pets >= 15) {
    return {
      badge: `🏡 Big Foster (${pet.rescuer_pets})`,
      badgeStyle: "bg-[#fff1d6] text-[#8d5210]",
      hook: `Sharing a busy home with ${pet.rescuer_pets - 1} furry friends`,
    };
  }
  if (pet.p_inv >= 0.45) {
    return {
      badge: "🕰️ Waiting 100+ Days",
      badgeStyle: "bg-[#ffe8dc] text-[#b8472a]",
      hook: "Waiting quietly for months — peek why!",
    };
  }
  return {
    badge: pet.type === 1 ? "🐶 Good Boy/Girl" : "🐱 Sweet Kitty",
    badgeStyle: "bg-[#fff5eb] text-[#7c4d3e]",
    hook: pet.reasons[0] || "Hoping to meet their forever human soon",
  };
}

function cleanSnippet(raw?: string): string {
  if (!raw) return "Sweet shelter friend waiting for treats, cuddles, and a loving family.";
  const trimmed = raw.replace(/\s+/g, " ").replace(/\.{2,}$/, "").trim();
  if (!trimmed) return "Sweet shelter friend waiting for treats, cuddles, and a loving family.";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function PetCard({
  pet,
  isSaved,
  onToggleSave,
  onInspect,
  onQuickSponsor,
}: PetCardProps) {
  const remainingUsd = Math.max(0, pet.goal_usd - pet.raised_usd);
  const progressPct =
    pet.goal_usd > 0 ? Math.min(100, Math.round((pet.raised_usd / pet.goal_usd) * 100)) : 100;
  const fullyFunded = remainingUsd === 0;
  const isReview = pet.integrity === "review";
  const meta = getCuriosityMeta(pet);

  return (
    <article className="plush-card group flex flex-col overflow-hidden rounded-[28px] border-2 border-[#faece2] bg-white transition duration-200 hover:-translate-y-1">
      {/* Cozy Polaroid Photo Frame */}
      <div className="p-2.5 pb-0">
        <div
          onClick={() => onInspect(pet)}
          className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[20px] bg-[#fff3e6]"
        >
          {pet.thumb ? (
            <img
              src={pet.customImageUrl || `/pet-images/${pet.id}.jpg`}
              alt={pet.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#fff3e6] to-[#ffe4ec] text-[#9a5b46]">
              <PawPrint className="mb-1.5 h-9 w-9 opacity-65" />
              <span className="font-display text-sm font-bold">{pet.name}</span>
              <span className="text-[11px] opacity-80">{pet.breed}</span>
            </div>
          )}

          {/* Pastel Sticker Badge */}
          <span
            className={`absolute left-2.5 top-2.5 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-xs ${meta.badgeStyle}`}
          >
            {meta.badge}
          </span>

          {/* Cute Bookmark Button */}
          {onToggleSave && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(pet.id);
              }}
              aria-label={isSaved ? "Remove from saved pets" : "Save pet"}
              className={`absolute right-2.5 top-2.5 rounded-full p-2 shadow-xs transition ${
                isSaved
                  ? "bg-[#ff6b8b] text-white"
                  : "bg-white/90 text-[#8a6a60] hover:bg-white hover:text-[#ff6b8b]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-white" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* Polaroid Body */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3
              onClick={() => onInspect(pet)}
              className="font-display cursor-pointer text-lg font-bold leading-tight text-[#43302b] transition group-hover:text-[#ff7a59]"
            >
              {pet.name}{" "}
              <span className="text-sm font-normal">
                {pet.type === 1 ? "🐶" : "🐱"}
              </span>
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] font-semibold text-[#9a7668]">
              <span>{formatAge(pet.age)}</span>
              <span>•</span>
              <span className="truncate max-w-[110px]">{pet.breed}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="h-3 w-3" /> {pet.state}
              </span>
            </p>
          </div>
          {pet.integrity === "verified" && (
            <span title="Verified shelter cutie" className="mt-1 text-[#2ec4b6]">
              <ShieldCheck className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* Curiosity Hook */}
        <p
          onClick={() => onInspect(pet)}
          className="mt-2.5 cursor-pointer rounded-xl bg-[#fff8f1] px-2.5 py-1.5 text-xs font-bold leading-snug text-[#6c463a] transition group-hover:bg-[#fff0e5]"
        >
          {meta.hook}
        </p>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#7e645b]">
          {cleanSnippet(pet.snippet)}
        </p>

        {/* Cute Pastel Progress */}
        <div className="mt-auto pt-3.5">
          {isReview ? (
            <div className="rounded-xl bg-[#f7f0ec] px-3 py-2 text-[11px] font-semibold text-[#7e645b]">
              Checking shelter info before opening gifts.
            </div>
          ) : (
            <>
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#6b5149]">
                  {fullyFunded ? (
                    <span className="text-[#147d64]">🎉 Goal ready!</span>
                  ) : (
                    <>
                      {pet.missing[0] || "Care treat"} •{" "}
                      <span className="text-[#e05b3c]">${remainingUsd} left</span>
                    </>
                  )}
                </span>
                <span className="text-[#b08f83]">
                  ${pet.raised_usd}/${pet.goal_usd}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#fcebe0]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    fullyFunded ? "bg-[#2ec4b6]" : "bg-gradient-to-r from-[#ff9f1c] to-[#ff6b8b]"
                  }`}
                  style={{ width: `${Math.max(10, progressPct)}%` }}
                />
              </div>
            </>
          )}

          {/* Plump Bouncy Buttons */}
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => onInspect(pet)}
              className="flex-1 rounded-2xl border-2 border-[#f5dfd0] bg-white px-3 py-2 text-xs font-extrabold text-[#6b5149] transition hover:border-[#ffbe98] hover:bg-[#fff8f1]"
            >
              Meet {pet.name.split(" ")[0]}
            </button>
            <button
              disabled={isReview}
              onClick={() => onQuickSponsor(pet)}
              className={`plush-btn inline-flex flex-1 items-center justify-center gap-1 rounded-2xl px-3 py-2 text-xs font-extrabold text-white ${
                isReview
                  ? "cursor-not-allowed bg-stone-300 shadow-none"
                  : fullyFunded
                  ? "bg-[#2ec4b6] hover:bg-[#25b0a3]"
                  : "bg-[#ff7a59] hover:bg-[#f26846]"
              }`}
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              {fullyFunded ? "Treat $3" : `Help $${remainingUsd}`}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
