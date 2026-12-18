"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertOctagon,
  CheckCircle2,
  Copy,
  CreditCard,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { evaluateBotGuard, type BotCheckResult } from "@/lib/botGuard";
import type { DonationRecord, PetRecord } from "@/types/pet";

interface CheckoutModalProps {
  pet: PetRecord;
  amountUsd: number;
  packageName: string;
  projectedAfterPct: number;
  tributePetName?: string;
  onClose: () => void;
  onComplete: (record: DonationRecord) => void;
}

export function CheckoutModal({
  pet,
  amountUsd,
  packageName,
  projectedAfterPct,
  tributePetName,
  onClose,
  onComplete,
}: CheckoutModalProps) {
  const openedAtRef = useRef<number>(Date.now());
  const [pointerMoves, setPointerMoves] = useState(0);
  const [honeypot, setHoneypot] = useState("");
  const [turnstilePassed, setTurnstilePassed] = useState(false);
  const [botResult, setBotResult] = useState<BotCheckResult | null>(null);
  const [completedRecord, setCompletedRecord] = useState<DonationRecord | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    openedAtRef.current = Date.now();
  }, []);

  const beforePct = Math.round(pet.p_30d * 100);
  const afterPct = Math.max(beforePct, projectedAfterPct);

  const handleConfirm = (simulateBot = false) => {
    const res = evaluateBotGuard({
      honeypotValue: honeypot,
      turnstilePassed,
      dwellMs: Date.now() - openedAtRef.current,
      pointerMoves,
      simulateBotAttack: simulateBot,
    });
    setBotResult(res);
    if (!res.allowed) return;

    const record: DonationRecord = {
      id: `SP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      petId: pet.id,
      petName: pet.name,
      rescuerId: pet.rescuer_id,
      amountUsd,
      packageName,
      tributePetName,
      upliftBeforePct: beforePct,
      upliftAfterPct: afterPct,
      timestamp: new Date().toLocaleTimeString(),
      botScore: res.riskScore,
    };
    setCompletedRecord(record);
    onComplete(record);
  };

  const shareMessage = tributePetName
    ? `${tributePetName} just sent a $${amountUsd} "${packageName}" gift to their shelter twin ${pet.name} via SeenPaws!`
    : `I just sponsored $${amountUsd} (${packageName}) for ${pet.name} on SeenPaws so they can stay healthy until their forever family finds them!`;

  return (
    <div
      onMouseMove={() => setPointerMoves((n) => Math.min(999, n + 1))}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#43302b]/45 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-[32px] border-4 border-[#fff3e6] bg-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-5 w-5" />
        </button>

        {!completedRecord ? (
          <div className="p-6">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <Lock className="h-3.5 w-3.5" /> Test-Mode Sponsorship
            </div>
            <h3 className="font-display mt-1 text-2xl font-bold text-[#43302b]">
              Send a hug to {pet.name} (${amountUsd}) 🐾
            </h3>
            <p className="mt-0.5 text-xs text-stone-500">
              {packageName}
              {tributePetName ? ` • From ${tributePetName}` : ""}
            </p>

            {/* Hidden Honeypot */}
            <div className="sr-only" aria-hidden="true">
              <label>
                Leave empty
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </div>

            {/* Transparent Allocation */}
            <div className="mt-4 rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-stone-600">Supporting</span>
                <span className="font-bold text-stone-900">{pet.name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-600">Rescuer ID</span>
                <span className="font-mono text-stone-700">{pet.rescuer_id}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-600">Platform / AI fee</span>
                <span className="font-semibold text-emerald-700">$0.00</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-amber-200/70 pt-2 text-sm font-extrabold text-stone-900">
                <span>100% to {pet.name}&apos;s care</span>
                <span>${amountUsd}.00</span>
              </div>
            </div>

            {/* Test Card */}
            <div className="mt-3.5 flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-stone-700">
                <CreditCard className="h-4 w-4 text-stone-400" />
                Demo Wallet •••• 4242
              </span>
              <span className="rounded-md bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                NO REAL CHARGE
              </span>
            </div>

            {/* Human Verification */}
            <div className="mt-3.5 rounded-2xl border border-stone-200 p-3.5">
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={turnstilePassed}
                    onChange={(e) => setTurnstilePassed(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 text-orange-600"
                  />
                  <span>I&apos;m human (anti-spam check)</span>
                </label>
                <ShieldCheck className="h-4 w-4 text-teal-600" />
              </div>
              <div className="mt-2 flex items-center justify-end text-[11px]">
                <button
                  type="button"
                  onClick={() => handleConfirm(true)}
                  className="text-stone-400 underline hover:text-rose-600"
                >
                  Demo: test automated bot block
                </button>
              </div>
            </div>

            {botResult && !botResult.allowed && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>{botResult.reason}</div>
              </div>
            )}

            <button
              onClick={() => handleConfirm(false)}
              className="plush-btn mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#ff7a59] py-3 text-sm font-extrabold text-white hover:bg-[#f26846]"
            >
              <Heart className="h-4 w-4 fill-white" />
              Send ${amountUsd} Care Gift 💕
            </button>
          </div>
        ) : (
          /* Warm Glow Polaroid Keepsake Postcard */
          <div className="bg-gradient-to-b from-[#fff5eb] via-[#fffaf5] to-white p-6 text-center">
            <div className="mx-auto mb-3 flex items-center justify-center gap-3">
              {pet.thumb ? (
                <div className="relative -rotate-2 rounded-2xl border-4 border-white bg-white p-1 shadow-md">
                  <img
                    src={pet.customImageUrl || `/pet-images/${pet.id}.jpg`}
                    alt={pet.name}
                    className="h-20 w-20 rounded-xl object-cover"
                  />
                  <span className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#2ec4b6] text-white shadow">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                </div>
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2ec4b6] text-white shadow-md">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
              )}
            </div>

            <div className="inline-flex items-center gap-1 rounded-full bg-[#ffe8dc] px-3 py-1 text-xs font-extrabold text-[#b8472a]">
              <Sparkles className="h-3.5 w-3.5" /> Official Guardian Card • {completedRecord.id}
            </div>
            <h3 className="font-display mt-2 text-2xl font-bold text-[#43302b]">
              {tributePetName
                ? `${tributePetName} just sent love to ${pet.name}! 💕`
                : `Thank you for cheering on ${pet.name}! 💕`}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#7e645b]">
              Your ${amountUsd} gift is now tucked safely into {pet.name}&apos;s care jar.
            </p>

            <div className="mt-4 rounded-2xl border-2 border-[#d3f3ec] bg-white p-4 text-left shadow-xs">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#147d64]">
                <span className="inline-flex items-center gap-1">
                  <TrendingUp className="h-4 w-4" /> Adoption readiness updated
                </span>
                <span>
                  {beforePct}% → {afterPct}%
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#e6faf5]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2ec4b6] to-[#147d64] transition-all duration-700"
                  style={{ width: `${afterPct}%` }}
                />
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(shareMessage);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#f5dfd0] bg-white px-3 py-2.5 text-xs font-extrabold text-[#6b5149] hover:bg-[#fff8f1]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copied Card! ✨" : "Copy Share Card"}
              </button>
              <button
                onClick={onClose}
                className="plush-btn flex-1 rounded-2xl bg-[#43302b] px-3 py-2.5 text-xs font-extrabold text-white hover:bg-[#5c433c]"
              >
                Back to Cuties 🐾
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
