"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Eye, Heart, Loader2, Search, Sparkles } from "lucide-react";
import { loadPrecomputedPets } from "@/lib/dataLoader";
import { storage } from "@/lib/storage";
import type { DonationRecord, PetRecord, UserProfile } from "@/types/pet";
import { Navbar, type TabKey } from "@/components/Navbar";
import { formatAge, getCuriosityMeta, PetCard } from "@/components/PetCard";
import { PetDetailModal } from "@/components/PetDetailModal";
import { CheckoutModal } from "@/components/CheckoutModal";
import { PetTwinView } from "@/components/PetTwinView";
import { LiveLabView } from "@/components/LiveLabView";
import { ImpactView } from "@/components/ImpactView";
import { AuthModal } from "@/components/AuthModal";
import { AccountModal } from "@/components/AccountModal";
import { PostPetModal } from "@/components/PostPetModal";
import { CuteMascotDuo, CutePawLogo } from "@/components/CuteIllustration";

type FilterMode =
  | "discover"
  | "almost"
  | "invisible"
  | "overloaded"
  | "uplift"
  | "saved"
  | "all"
  | "review";

interface PendingCheckout {
  pet: PetRecord;
  amountUsd: number;
  packageName: string;
  projectedAfterPct: number;
  tributePetName?: string;
}

function curiosityScore(p: PetRecord): number {
  const s = (p.snippet || "").toLowerCase();
  let score = p.p_inv * 0.4 + p.up_comb * 1.4;
  if (s.includes("drain") || s.includes("accident") || s.includes("injured")) score += 0.6;
  if (s.includes("abandoned") || s.includes("dumped") || s.includes("command")) score += 0.45;
  if (p.pawp >= 45) score += 0.2;
  if (p.raised_usd > 0 && p.goal_usd - p.raised_usd <= 3) score += 0.15;
  return score;
}

export default function HomePage() {
  const [basePets, setBasePets] = useState<PetRecord[]>([]);
  const [customPets, setCustomPets] = useState<PetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("browse");
  const [filterMode, setFilterMode] = useState<FilterMode>("discover");
  const [speciesFilter, setSpeciesFilter] = useState<"all" | "1" | "2">("all");
  const [onlyIllustrated, setOnlyIllustrated] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(24);

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [revealedWhy, setRevealedWhy] = useState(false);
  const [twinSampleIdx, setTwinSampleIdx] = useState<number | null>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);

  const [selectedPet, setSelectedPet] = useState<PetRecord | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState<PendingCheckout | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showPostPet, setShowPostPet] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2400);
  };

  useEffect(() => {
    setUser(storage.getUser());
    setDonations(storage.getDonations());
    setSavedIds(storage.getSavedIds());
    setCustomPets(storage.getCustomPets());

    loadPrecomputedPets()
      .then((data) => {
        setBasePets(data);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : "Failed loading pet listings");
        setLoading(false);
      });
  }, []);

  const pets = useMemo(() => [...customPets, ...basePets], [customPets, basePets]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const toggleSave = (petId: string) => {
    const already = savedIds.includes(petId);
    setSavedIds((prev) => {
      const next = already ? prev.filter((id) => id !== petId) : [petId, ...prev];
      storage.setSavedIds(next);
      return next;
    });
    showToast(already ? "Removed from Saved pets" : "Saved to your favorites 💕");
  };

  const spotlightPool = useMemo(() => {
    return basePets
      .filter(
        (p) =>
          p.thumb &&
          p.integrity === "verified" &&
          p.pawp >= 42 &&
          p.snippet.length >= 60
      )
      .sort((a, b) => curiosityScore(b) - curiosityScore(a))
      .slice(0, 12);
  }, [basePets]);

  const activeSpotlight = spotlightPool[spotlightIdx % Math.max(1, spotlightPool.length)];

  const filteredPets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = pets.filter((p) => {
      const isCustom = p.id.startsWith("custom-");
      if (filterMode === "saved") return savedSet.has(p.id);
      if (!isCustom && onlyIllustrated && !p.thumb) return false;
      if (speciesFilter !== "all" && String(p.type) !== speciesFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.breed} ${p.color} ${p.state} ${p.snippet} ${p.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterMode === "review") return p.integrity === "review";
      if (p.integrity !== "verified") return false;
      if (isCustom) return true;
      if (filterMode === "almost") return p.raised_usd > 0 && p.goal_usd - p.raised_usd > 0;
      if (filterMode === "invisible") return p.p_inv >= 0.42;
      if (filterMode === "overloaded") return p.rescuer_pets >= 10;
      if (filterMode === "uplift") return p.up_comb >= 0.03;
      return true;
    });

    return list.sort((a, b) => {
      const aCustom = a.id.startsWith("custom-") ? 1 : 0;
      const bCustom = b.id.startsWith("custom-") ? 1 : 0;
      if (aCustom !== bCustom) return bCustom - aCustom;
      if (filterMode === "discover") return curiosityScore(b) - curiosityScore(a);
      if (filterMode === "almost") return a.goal_usd - a.raised_usd - (b.goal_usd - b.raised_usd);
      if (filterMode === "uplift") return b.up_comb - a.up_comb;
      if (filterMode === "overloaded") return b.rescuer_pets - a.rescuer_pets;
      return b.p_inv - a.p_inv;
    });
  }, [pets, savedSet, onlyIllustrated, speciesFilter, searchQuery, filterMode]);

  const handleDonationComplete = (record: DonationRecord) => {
    setDonations((prev) => {
      const next = [record, ...prev];
      storage.setDonations(next);
      return next;
    });
    const applyUpdate = (list: PetRecord[]) =>
      list.map((p) =>
        p.id === record.petId
          ? {
              ...p,
              raised_usd: Math.min(p.goal_usd, p.raised_usd + record.amountUsd),
              p_30d: Math.max(p.p_30d, record.upliftAfterPct / 100),
            }
          : p
      );
    setBasePets(applyUpdate);
    setCustomPets((prev) => {
      const next = applyUpdate(prev);
      storage.setCustomPets(next);
      return next;
    });
  };

  const handlePetCreated = (newPet: PetRecord) => {
    setCustomPets((prev) => {
      const next = [newPet, ...prev];
      storage.setCustomPets(next);
      return next;
    });
    setShowPostPet(false);
    setActiveTab("browse");
    setFilterMode("discover");
    setSelectedPet(newPet);
  };

  const totalRaised = useMemo(
    () => donations.reduce((acc, d) => acc + d.amountUsd, 0),
    [donations]
  );

  const savedPetsList = useMemo(
    () => pets.filter((p) => savedSet.has(p.id)),
    [pets, savedSet]
  );

  const spotlightMeta = activeSpotlight ? getCuriosityMeta(activeSpotlight) : null;

  return (
    <div className="min-h-screen">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalRaised={totalRaised}
        totalGifts={donations.length}
        user={user}
        onOpenAuth={() => setShowAuth(true)}
        onOpenAccount={() => setShowAccount(true)}
        onOpenPostPet={() => setShowPostPet(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-[#7e645b]">
            <Loader2 className="h-9 w-9 animate-spin text-[#ff7a59]" />
            <p className="font-display mt-3 text-base font-semibold">
              Waking up the shelter cuties... 🐾
            </p>
          </div>
        ) : loadError ? (
          <div className="rounded-3xl border-2 border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
            {loadError}
          </div>
        ) : (
          <>
            {activeTab === "browse" && (
              <div className="space-y-6">
                {/* Adorable Cozy Hero with Mascots & Polaroid Mystery Card */}
                <div className="plush-card relative overflow-hidden rounded-[36px] border-2 border-[#ffe0cc] bg-gradient-to-br from-[#fff5eb] via-[#ffefe4] to-[#ffe6ee] p-6 sm:p-8">
                  <div className="grid items-center gap-8 lg:grid-cols-12">
                    {/* Left: Warm Mascots + Playful Headline */}
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-3">
                        <CuteMascotDuo className="animate-float-slow h-20 w-32 shrink-0" />
                        <div className="rounded-2xl border-2 border-[#ffd8be] bg-white px-3.5 py-2 text-xs font-bold text-[#6c463a] shadow-xs">
                          &ldquo;Hi friend! Want to peek at who&apos;s waiting today?&rdquo; 💕
                        </div>
                      </div>

                      <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#43302b] sm:text-5xl sm:leading-[1.12]">
                        Little paws, big hearts — help a cutie get noticed!
                      </h1>
                      <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-[#6b5149]">
                        Can&apos;t adopt right now? A tiny <strong>$2–$6 treat or vaccine</strong> keeps
                        overlooked pups &amp; kitties healthy, spotlights shy faces, and helps their
                        forever family find them faster.
                      </p>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          onClick={() => {
                            setFilterMode("discover");
                            document.getElementById("pet-catalog")?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="plush-btn inline-flex items-center gap-2 rounded-full bg-[#ff7a59] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#f26846]"
                        >
                          <Heart className="h-4 w-4 fill-white" />
                          Meet the Cuties
                        </button>
                        <button
                          onClick={() => setActiveTab("twin")}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#ffd8be] bg-white px-5 py-3 text-sm font-extrabold text-[#43302b] shadow-xs transition hover:border-[#ff9f1c] hover:bg-[#fffaf5]"
                        >
                          <Sparkles className="h-4 w-4 text-[#ff7a59]" />
                          Find Your Pet&apos;s Twin
                        </button>
                      </div>

                      {/* Playful 1-Click Pet Twin Strip */}
                      <div className="mt-5 inline-flex flex-wrap items-center gap-2.5 rounded-full border-2 border-white bg-white/80 px-4 py-1.5 text-xs shadow-xs">
                        <span className="font-extrabold text-[#6c463a]">
                          🐾 Curious? Tap a cutie to find their twin:
                        </span>
                        {[1, 2, 3].map((idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setTwinSampleIdx(idx);
                              setActiveTab("twin");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#f5dfd0] bg-[#fffaf5] py-0.5 pl-0.5 pr-2.5 font-bold text-[#43302b] transition hover:scale-105 hover:border-[#ff7a59]"
                          >
                            <img
                              src={`/samples/sample_pet_${idx}.jpg`}
                              alt={`Cutie ${idx}`}
                              className="h-6 w-6 rounded-full object-cover"
                            />
                            #{idx}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Right: Tilted Polaroid Mystery Spotlight */}
                    {activeSpotlight && spotlightMeta && (
                      <div className="lg:col-span-5">
                        <div className="relative mx-auto max-w-sm rotate-1 rounded-[28px] border-4 border-white bg-white p-3 shadow-xl transition hover:rotate-0">
                          {/* Cute Washi Tape */}
                          <div className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-sm bg-[#ffd6e0]/90 shadow-xs" />

                          <div className="relative h-52 overflow-hidden rounded-[20px] bg-[#fff3e6]">
                            <img
                              src={`/pet-images/${activeSpotlight.id}.jpg`}
                              alt={activeSpotlight.name}
                              className="h-full w-full object-cover"
                            />
                            <span
                              className={`absolute left-2.5 top-2.5 rounded-full px-3 py-1 text-[11px] font-extrabold shadow-xs ${spotlightMeta.badgeStyle}`}
                            >
                              {spotlightMeta.badge}
                            </span>
                          </div>

                          <div className="px-1.5 pb-1 pt-3">
                            <div className="flex items-center justify-between">
                              <h3 className="font-display text-xl font-bold text-[#43302b]">
                                {activeSpotlight.name} {activeSpotlight.type === 1 ? "🐶" : "🐱"}
                              </h3>
                              <span className="rounded-full bg-[#fff3e6] px-2.5 py-0.5 text-[11px] font-bold text-[#9a5b46]">
                                {formatAge(activeSpotlight.age)} • {activeSpotlight.state}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-bold text-[#6c463a]">
                              {spotlightMeta.hook}
                            </p>

                            {!revealedWhy ? (
                              <button
                                onClick={() => setRevealedWhy(true)}
                                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#ffbe98] bg-[#fff6ef] py-2 text-xs font-extrabold text-[#c85538] transition hover:bg-[#ffebdc]"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                Peek {activeSpotlight.name}&apos;s secret!
                              </button>
                            ) : (
                              <div className="mt-2.5 rounded-2xl bg-[#e6faf5] p-2.5 text-xs text-[#147d64]">
                                <div className="font-extrabold">
                                  ✨ {activeSpotlight.reasons[0] || "Needs a photo spotlight"}
                                </div>
                                <div className="mt-0.5 text-[11px] font-semibold">
                                  {activeSpotlight.up_comb >= 0.03
                                    ? `A $${Math.max(2, activeSpotlight.goal_usd - activeSpotlight.raised_usd)} boost raises 30-day home odds by +${Math.round(activeSpotlight.up_comb * 100)}%!`
                                    : `Unlocking ${activeSpotlight.missing[0] || "Care"} gets them ready!`}
                                </div>
                              </div>
                            )}

                            <div className="mt-3 flex gap-2">
                              <button
                                onClick={() => setSelectedPet(activeSpotlight)}
                                className="plush-btn flex-1 rounded-2xl bg-[#ff7a59] px-3 py-2 text-xs font-extrabold text-white hover:bg-[#f26846]"
                              >
                                Say Hi to {activeSpotlight.name.split(" ")[0]} 💕
                              </button>
                              <button
                                onClick={() => {
                                  setSpotlightIdx((i) => i + 1);
                                  setRevealedWhy(false);
                                }}
                                className="inline-flex items-center gap-1 rounded-2xl border-2 border-[#f5dfd0] px-3 py-2 text-xs font-extrabold text-[#6b5149] hover:bg-[#fff6ef]"
                              >
                                Next <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cute 3-Step Visual Story Ribbon */}
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      emoji: "👀",
                      title: "1. Peek a hidden cutie",
                      desc: "Discover senior pets, drain rescues, & shy faces waiting 100+ days.",
                      bg: "bg-[#fff4ea] border-[#ffe0cc]",
                    },
                    {
                      emoji: "🧩",
                      title: "2. Spot the missing piece",
                      desc: "See the exact $2–$6 vaccine, food pack, or photo boost they need.",
                      bg: "bg-[#e6faf5] border-[#ccefe6]",
                    },
                    {
                      emoji: "💕",
                      title: "3. Cheer them home",
                      desc: "Unlock their readiness bar & collect a keepsake Guardian Card.",
                      bg: "bg-[#ffeef3] border-[#ffd6e3]",
                    },
                  ].map((step) => (
                    <div
                      key={step.title}
                      className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 ${step.bg}`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-xl shadow-xs">
                        {step.emoji}
                      </span>
                      <div>
                        <div className="font-display text-sm font-bold text-[#43302b]">
                          {step.title}
                        </div>
                        <div className="text-[11px] font-semibold text-[#7e645b]">{step.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cozy Pastel Filter Strip */}
                <div
                  id="pet-catalog"
                  className="plush-card flex flex-col gap-3 rounded-[28px] border-2 border-[#faece2] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { key: "discover", label: "✨ Picked for You" },
                          { key: "almost", label: "💛 Almost Funded" },
                          { key: "invisible", label: "🕰️ Waiting Longest" },
                          { key: "uplift", label: "📸 Needs Spotlight" },
                          { key: "overloaded", label: "🏡 Busy Foster Homes" },
                          { key: "all", label: "🐾 All Cuties" },
                          { key: "saved", label: `🔖 Saved (${savedIds.length})` },
                          { key: "review", label: "🔍 Checking" },
                        ] as { key: FilterMode; label: string }[]
                      ).map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => {
                            setFilterMode(tab.key);
                            setVisibleLimit(24);
                          }}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                            filterMode === tab.key
                              ? "bg-[#43302b] text-white"
                              : "bg-[#fff4ea] text-[#6b5149] hover:bg-[#ffe7d4]"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#7e645b]">
                      <input
                        type="checkbox"
                        checked={onlyIllustrated}
                        onChange={(e) => setOnlyIllustrated(e.target.checked)}
                        className="rounded border-[#e6c4b0] text-[#ff7a59]"
                      />
                      With photos only
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative min-w-[220px] flex-1">
                      <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#b08f83]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search cute names, stories (drain, shy, tabby), or state..."
                        className="w-full rounded-full border-2 border-[#f5dfd0] bg-[#fffaf5] py-2 pl-10 pr-4 text-xs font-semibold text-[#43302b] focus:border-[#ff7a59] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <select
                      value={speciesFilter}
                      onChange={(e) => setSpeciesFilter(e.target.value as "all" | "1" | "2")}
                      className="rounded-full border-2 border-[#f5dfd0] bg-[#fffaf5] px-4 py-2 text-xs font-bold text-[#6b5149]"
                    >
                      <option value="all">🐶 Dogs &amp; 🐱 Cats</option>
                      <option value="1">🐶 Puppies &amp; Dogs</option>
                      <option value="2">🐱 Kittens &amp; Cats</option>
                    </select>
                    <span className="rounded-full bg-[#fff4ea] px-3 py-1.5 text-xs font-extrabold text-[#9a5b46]">
                      {filteredPets.length.toLocaleString()} friends
                    </span>
                  </div>
                </div>

                {/* Pet Grid or Cute Empty State */}
                {filteredPets.length === 0 ? (
                  <div className="plush-card flex flex-col items-center justify-center rounded-[32px] border-2 border-[#faece2] bg-white px-6 py-14 text-center">
                    <CuteMascotDuo className="animate-float-slow h-24 w-36" />
                    <h3 className="font-display mt-3 text-xl font-bold text-[#43302b]">
                      {filterMode === "saved"
                        ? "No saved cuties yet!"
                        : "No matching pets found"}
                    </h3>
                    <p className="mt-1 max-w-md text-xs font-semibold text-[#8a6a60]">
                      {filterMode === "saved"
                        ? "Tap the little bookmark icon on any pet card you'd love to keep an eye on 💕"
                        : "Try clearing your search or switching back to Picked for You."}
                    </p>
                    <button
                      onClick={() => {
                        setFilterMode("discover");
                        setSearchQuery("");
                        setSpeciesFilter("all");
                      }}
                      className="plush-btn mt-4 rounded-full bg-[#ff7a59] px-5 py-2 text-xs font-extrabold text-white"
                    >
                      Back to Picked for You 🐾
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredPets.slice(0, visibleLimit).map((pet) => (
                      <PetCard
                        key={pet.id}
                        pet={pet}
                        isSaved={savedSet.has(pet.id)}
                        onToggleSave={toggleSave}
                        onInspect={setSelectedPet}
                        onQuickSponsor={(p) => {
                          const rem = Math.max(3, p.goal_usd - p.raised_usd);
                          const afterPct = Math.min(96, Math.round((p.p_30d + p.up_comb) * 100));
                          setPendingCheckout({
                            pet: p,
                            amountUsd: rem,
                            packageName:
                              p.goal_usd - p.raised_usd > 0
                                ? `Finish Care Goal (${p.missing[0] || "Care"})`
                                : "1 Week of Warm Meals",
                            projectedAfterPct: afterPct,
                          });
                        }}
                      />
                    ))}
                  </div>
                )}

                {visibleLimit < filteredPets.length && (
                  <div className="flex justify-center pt-2">
                    <button
                      onClick={() => setVisibleLimit((n) => n + 24)}
                      className="rounded-full border-2 border-[#f5dfd0] bg-white px-7 py-2.5 text-sm font-extrabold text-[#43302b] shadow-xs transition hover:border-[#ff7a59] hover:bg-[#fff8f1]"
                    >
                      Meet More Cuties ({filteredPets.length - visibleLimit} waiting) 🐾
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "twin" && (
              <PetTwinView
                pets={pets}
                defaultPetName={user?.petName}
                initialSampleIdx={twinSampleIdx}
                onInspectPet={setSelectedPet}
                onSendTributeGift={(pet, amountUsd, packageName, projectedAfterPct, tributePetName) =>
                  setPendingCheckout({
                    pet,
                    amountUsd,
                    packageName,
                    projectedAfterPct,
                    tributePetName,
                  })
                }
              />
            )}

            {activeTab === "lab" && <LiveLabView />}

            {activeTab === "impact" && (
              <ImpactView donations={donations} totalRaised={totalRaised} />
            )}
          </>
        )}
      </main>

      {selectedPet && (
        <PetDetailModal
          pet={selectedPet}
          onClose={() => setSelectedPet(null)}
          onSponsor={(pet, amountUsd, packageName, projectedAfterPct) => {
            setSelectedPet(null);
            setPendingCheckout({ pet, amountUsd, packageName, projectedAfterPct });
          }}
        />
      )}

      {pendingCheckout && (
        <CheckoutModal
          pet={pendingCheckout.pet}
          amountUsd={pendingCheckout.amountUsd}
          packageName={pendingCheckout.packageName}
          projectedAfterPct={pendingCheckout.projectedAfterPct}
          tributePetName={pendingCheckout.tributePetName}
          onClose={() => setPendingCheckout(null)}
          onComplete={handleDonationComplete}
        />
      )}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={(u) => {
            setUser(u);
            setShowAuth(false);
          }}
        />
      )}

      {showAccount && user && (
        <AccountModal
          user={user}
          donations={donations}
          savedPets={savedPetsList}
          customPets={customPets}
          onClose={() => setShowAccount(false)}
          onSelectPet={(p) => setSelectedPet(p)}
          onOpenPostPet={() => setShowPostPet(true)}
          onSignOut={() => {
            storage.setUser(null);
            setUser(null);
            setShowAccount(false);
          }}
        />
      )}

      {showPostPet && (
        <PostPetModal
          user={user}
          onClose={() => setShowPostPet(false)}
          onCreated={handlePetCreated}
        />
      )}

      {/* Cozy Footer */}
      <footer className="mt-14 border-t-2 border-[#faece2] bg-white/80 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-3">
            <CutePawLogo className="h-9 w-9 rounded-xl" />
            <div>
              <div className="font-display text-base font-bold text-[#43302b]">SeenPaws</div>
              <div className="text-xs font-semibold text-[#9a7668]">
                Built for PetFinder.my — AI Fur Good Hackathon • Open Source (MIT)
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-[#7e645b]">
            <button onClick={() => setActiveTab("browse")} className="hover:text-[#ff7a59]">
              Adopt &amp; Help
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab("twin")} className="hover:text-[#ff7a59]">
              Pet Twin
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab("impact")} className="hover:text-[#ff7a59]">
              Kindness Wall
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab("lab")} className="hover:text-[#ff7a59]">
              Judge AI Lab
            </button>
          </div>
        </div>
      </footer>

      {/* Cute Floating Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full border-2 border-[#ffd8be] bg-[#43302b] px-4 py-2 text-xs font-extrabold text-white shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
