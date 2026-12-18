"use client";

import React from "react";
import { Cpu, DollarSign, Heart, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import type { DonationRecord } from "@/types/pet";
import { CuteMascotDuo } from "./CuteIllustration";

interface ImpactViewProps {
  donations: DonationRecord[];
  totalRaised: number;
}

export function ImpactView({ donations, totalRaised }: ImpactViewProps) {
  return (
    <section className="mx-auto max-w-6xl space-y-6">
      {/* Kindness Wall Header */}
      <div className="plush-card rounded-[32px] border-2 border-[#ffe0cc] bg-gradient-to-br from-[#fff5eb] via-[#ffefe4] to-[#e6faf5]/50 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <CuteMascotDuo className="animate-float-slow hidden h-16 w-24 sm:block" />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#147d64] shadow-xs">
                <Sparkles className="h-3.5 w-3.5" /> 100% Transparent Shelter Impact
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#43302b] sm:text-3xl">
                Our Kindness Wall &amp; Unit Economics 💕
              </h2>
              <p className="mt-1 text-xs font-medium text-[#7e645b]">
                Every AI prediction runs privately in your browser so nearly every dollar goes straight to shelter care.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border-2 border-white bg-[#e6faf5] px-5 py-3 text-center shadow-xs">
            <div className="font-display text-2xl font-bold text-[#147d64]">${totalRaised}</div>
            <div className="text-[11px] font-bold text-[#147d64]/80">Sandbox Raised Today</div>
          </div>
        </div>
      </div>

      {/* 3 Pastel Cost & Validation Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="plush-card rounded-[28px] border-2 border-[#d3f3ec] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#147d64]">
            <Cpu className="h-4 w-4" /> AI Server Cost / 1k Users
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-[#43302b]">$0.00 / mo</div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#7e645b]">
            MobileNetV3 ONNX (4.74 MB) + LightGBM JS (553 KB) run locally inside each visitor&apos;s browser.
          </p>
        </div>

        <div className="plush-card rounded-[28px] border-2 border-[#ffe5cc] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#9a5b13]">
            <DollarSign className="h-4 w-4" /> Hosting vs Expected Gifts
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-[#43302b]">$0 – $1.50</div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#7e645b]">
            Static hosting on Cloudflare Pages/Vercel vs ~<strong>$100/mo</strong> expected micro-gifts (2.5% × $4) = <strong>~98.5% net to shelters</strong>.
          </p>
        </div>

        <div className="plush-card rounded-[28px] border-2 border-[#ffe4ec] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#b43b5a]">
            <ShieldCheck className="h-4 w-4" /> Verified Model Accuracy
          </div>
          <div className="font-display mt-2 text-xl font-bold text-[#43302b]">
            AUC 0.7655 • Twin 95.8% Sp@5
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#7e645b]">
            5-fold <code>RescuerID</code> GroupCV (0 leakage) • Platt Brier 0.1653 • 886 outlier listings filtered safely.
          </p>
        </div>
      </div>

      {/* Live Sandbox Kindness Ledger */}
      <div className="plush-card rounded-[32px] border-2 border-[#faece2] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#43302b]">
              Recent Care Gifts Sent 🐾
            </h3>
            <p className="text-xs font-medium text-[#9a7668]">
              Each gift is linked directly to a PetID and RescuerID.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e6faf5] px-4 py-1.5 text-xs font-extrabold text-[#147d64]">
            <Heart className="h-3.5 w-3.5 fill-[#2ec4b6] text-[#2ec4b6]" />
            {donations.length} {donations.length === 1 ? "gift" : "gifts"} recorded
          </div>
        </div>

        {donations.length === 0 ? (
          <div className="mt-4 rounded-3xl border-2 border-dashed border-[#f5dfd0] bg-[#fffaf5] p-8 text-center text-xs font-semibold text-[#9a7668]">
            No gifts sent yet in this session! Meet a waiting cutie or try Pet Twin to send your first care card 💕
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-[#faece2] text-[#9a7668]">
                  <th className="py-2 pr-3">Card ID</th>
                  <th className="py-2 pr-3">Pet &amp; Rescuer</th>
                  <th className="py-2 pr-3">Care Package</th>
                  <th className="py-2 pr-3">Readiness</th>
                  <th className="py-2 text-right">Gift</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#faece2]">
                {donations.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-[#7e645b]">{d.id}</td>
                    <td className="py-3 pr-3">
                      <span className="font-extrabold text-[#43302b]">{d.petName}</span>{" "}
                      <span className="text-[#b08f83]">({d.rescuerId})</span>
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#6b5149]">
                      {d.packageName}
                      {d.tributePetName && (
                        <span className="ml-1.5 rounded-full bg-[#ffe8dc] px-2 py-0.5 text-[10px] font-extrabold text-[#b8472a]">
                          From {d.tributePetName} 💕
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-bold text-[#147d64]">
                      <TrendingUp className="mr-1 inline h-3.5 w-3.5" />
                      {d.upliftBeforePct}% → {d.upliftAfterPct}%
                    </td>
                    <td className="py-3 text-right font-extrabold text-[#43302b]">
                      ${d.amountUsd}.00
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
