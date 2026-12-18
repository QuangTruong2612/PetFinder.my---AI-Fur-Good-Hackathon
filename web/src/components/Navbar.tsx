"use client";

import React from "react";
import { Sparkles, Heart, FlaskConical, PlusCircle, User, PawPrint } from "lucide-react";
import type { UserProfile } from "@/types/pet";
import { CutePawLogo } from "./CuteIllustration";

export type TabKey = "browse" | "twin" | "impact" | "lab";

interface NavbarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  totalRaised: number;
  totalGifts: number;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
  onOpenPostPet: () => void;
}

export function Navbar({
  activeTab,
  onSelectTab,
  totalRaised,
  totalGifts,
  user,
  onOpenAuth,
  onOpenAccount,
  onOpenPostPet,
}: NavbarProps) {
  const mainNav: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "browse", label: "Adopt & Help", icon: <PawPrint className="h-4 w-4" /> },
    { key: "twin", label: "Pet Twin", icon: <Sparkles className="h-4 w-4" /> },
    { key: "impact", label: "Kindness Wall", icon: <Heart className="h-4 w-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#f5dfd0] bg-[#fffcf8]/95 backdrop-blur-md">
      <div className="bg-gradient-to-r from-[#ffe8dc] via-[#fff1d6] to-[#ffe4ec] px-4 py-1 text-center text-[11px] font-bold text-[#7c4d3e]">
        🐾 PetFinder.my Community Demo • Real shelter cuties in Malaysia • Play-mode sponsorships (no real card charged)
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Cute Brand */}
        <button
          onClick={() => onSelectTab("browse")}
          className="flex items-center gap-2.5 text-left transition hover:scale-[1.02]"
        >
          <CutePawLogo className="h-10 w-10 shadow-xs rounded-2xl" />
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-[#43302b]">
              SeenPaws
            </span>
            <p className="text-[11px] font-semibold text-[#9a7668]">little paws, big hearts</p>
          </div>
        </button>

        {/* Plump Pastel Navigation */}
        <nav className="flex flex-wrap items-center gap-1.5">
          {mainNav.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onSelectTab(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-[#ff7a59] text-white shadow-[0_3px_0_rgba(190,75,45,0.28)]"
                    : "text-[#6b5149] hover:bg-[#fff0e5] hover:text-[#43302b]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => onSelectTab("lab")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
              activeTab === "lab"
                ? "bg-[#43302b] text-white"
                : "text-[#9a7668] hover:bg-[#f7ece4] hover:text-[#43302b]"
            }`}
            title="Judge Playground: Test browser AI on new pet profiles"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Judge AI</span>
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-full bg-[#e6faf5] px-3 py-1.5 text-xs font-bold text-[#147d64] xl:flex">
            <Heart className="h-3.5 w-3.5 fill-[#2ec4b6] text-[#2ec4b6]" />
            <span>
              {totalGifts} {totalGifts === 1 ? "gift" : "gifts"}
            </span>
            {totalRaised > 0 && <span>• ${totalRaised}</span>}
          </div>

          <button
            onClick={onOpenPostPet}
            className="hidden items-center gap-1.5 rounded-full bg-[#fff1d6] px-3.5 py-2 text-xs font-extrabold text-[#9a5b13] transition hover:bg-[#ffe5b4] sm:inline-flex"
          >
            <PlusCircle className="h-3.5 w-3.5 text-[#ff7a59]" />
            <span>Post a Pet</span>
          </button>

          {user ? (
            <button
              onClick={onOpenAccount}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#f5dfd0] bg-white py-1 pl-1.5 pr-3 text-xs font-extrabold text-[#43302b] transition hover:border-[#ff7a59]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ff7a59] text-[11px] font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-[96px] truncate">{user.name}</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#43302b] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#5c433c]"
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
