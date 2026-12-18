"use client";

import React from "react";
import { Award, Bookmark, Heart, Home, LogOut, PlusCircle, X } from "lucide-react";
import type { DonationRecord, PetRecord, UserProfile } from "@/types/pet";

interface AccountModalProps {
  user: UserProfile;
  donations: DonationRecord[];
  savedPets: PetRecord[];
  customPets: PetRecord[];
  onClose: () => void;
  onSelectPet: (pet: PetRecord) => void;
  onOpenPostPet: () => void;
  onSignOut: () => void;
}

export function AccountModal({
  user,
  donations,
  savedPets,
  customPets,
  onClose,
  onSelectPet,
  onOpenPostPet,
  onSignOut,
}: AccountModalProps) {
  const totalGiven = donations.reduce((s, d) => s + d.amountUsd, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/55 p-4 backdrop-blur-xs">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* User Header */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-lg font-extrabold text-white">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-extrabold text-stone-900">{user.name}</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                {user.role === "rescuer" ? (
                  <>
                    <Home className="h-3 w-3" /> Shelter / Rescuer
                  </>
                ) : (
                  <>
                    <Award className="h-3 w-3" /> Guardian Angel
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-stone-500">
              {user.email}
              {user.petName ? ` • Pet: ${user.petName}` : ""}
            </p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-amber-50/80 p-3">
            <div className="text-lg font-extrabold text-stone-900">${totalGiven}</div>
            <div className="text-[11px] text-stone-500">Sponsored</div>
          </div>
          <div className="rounded-2xl bg-amber-50/80 p-3">
            <div className="text-lg font-extrabold text-stone-900">{savedPets.length}</div>
            <div className="text-[11px] text-stone-500">Saved Pets</div>
          </div>
          <div className="rounded-2xl bg-amber-50/80 p-3">
            <div className="text-lg font-extrabold text-stone-900">{customPets.length}</div>
            <div className="text-[11px] text-stone-500">Listings Posted</div>
          </div>
        </div>

        {/* Quick Rescuer Action */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3.5">
          <div className="text-xs">
            <div className="font-bold text-stone-900">Helping a stray find a home?</div>
            <div className="text-stone-500">Post a pet profile to test live care-goal matching.</div>
          </div>
          <button
            onClick={() => {
              onClose();
              onOpenPostPet();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-700"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Post a Pet
          </button>
        </div>

        {/* Saved Favorites */}
        <div className="mt-5">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
            <Bookmark className="h-3.5 w-3.5 text-orange-500" /> Saved Pets ({savedPets.length})
          </h4>
          {savedPets.length === 0 ? (
            <p className="mt-2 text-xs text-stone-400">
              Tap the bookmark icon on any pet card to save them here.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {savedPets.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => {
                    onClose();
                    onSelectPet(sp);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 hover:border-orange-400"
                >
                  {sp.thumb && (
                    <img
                      src={sp.customImageUrl || `/pet-images/${sp.id}.jpg`}
                      alt={sp.name}
                      className="h-6 w-6 rounded-md object-cover"
                    />
                  )}
                  <span>{sp.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recent Sponsorships */}
        <div className="mt-5">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
            <Heart className="h-3.5 w-3.5 text-emerald-600" /> Your Recent Sponsorships ({donations.length})
          </h4>
          {donations.length === 0 ? (
            <p className="mt-2 text-xs text-stone-400">No gifts sent yet in this browser session.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-xs">
              {donations.slice(0, 5).map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between rounded-xl border border-stone-100 bg-stone-50 px-3 py-2"
                >
                  <div>
                    <span className="font-bold text-stone-900">{d.petName}</span>
                    <span className="text-stone-500"> • {d.packageName}</span>
                  </div>
                  <span className="font-extrabold text-emerald-700">${d.amountUsd}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-stone-100 pt-4">
          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
