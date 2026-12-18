"use client";

import React, { useState } from "react";
import { FlaskConical, Loader2, ShieldAlert, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { runLiveTabularInference, type LiveTabularInference } from "@/lib/tabularModel";
import type { LivePetFormInput } from "@/types/pet";

const PRESETS: { label: string; form: LivePetFormInput }[] = [
  {
    label: "🐶 Senior Dog • 1 Photo",
    form: {
      type: 1,
      age: 48,
      breed1: 307,
      breed2: 0,
      gender: 1,
      color1: 1,
      color2: 2,
      color3: 0,
      maturitySize: 3,
      furLength: 1,
      vaccinated: 2,
      dewormed: 2,
      sterilized: 2,
      health: 1,
      quantity: 1,
      fee: 0,
      state: 41326,
      photoAmt: 1,
      videoAmt: 0,
      name: "Kopi",
      description: "Found near roadside, gentle senior dog waiting for a family.",
      rescuerPetCount: 1,
    },
  },
  {
    label: "🐱 Kitten • 5 Photos",
    form: {
      type: 2,
      age: 3,
      breed1: 266,
      breed2: 0,
      gender: 2,
      color1: 5,
      color2: 7,
      color3: 0,
      maturitySize: 1,
      furLength: 1,
      vaccinated: 1,
      dewormed: 1,
      sterilized: 2,
      health: 1,
      quantity: 1,
      fee: 0,
      state: 41401,
      photoAmt: 5,
      videoAmt: 0,
      name: "Nutmeg",
      description: "Playful vaccinated kitten rescued with siblings. Loves laps and toys!",
      rescuerPetCount: 18,
    },
  },
  {
    label: "⚠️ Spam Outlier Test",
    form: {
      type: 1,
      age: 24,
      breed1: 141,
      breed2: 0,
      gender: 1,
      color1: 2,
      color2: 0,
      color3: 0,
      maturitySize: 2,
      furLength: 2,
      vaccinated: 3,
      dewormed: 3,
      sterilized: 3,
      health: 1,
      quantity: 1,
      fee: 500,
      state: 41326,
      photoAmt: 0,
      videoAmt: 0,
      name: "",
      description: "Call me",
      rescuerPetCount: 1,
    },
  },
];

export function LiveLabView() {
  const [form, setForm] = useState<LivePetFormInput>(PRESETS[0].form);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<LiveTabularInference | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleRun = async (targetForm = form) => {
    setLoading(true);
    setErr(null);
    try {
      const res = await runLiveTabularInference(targetForm);
      setOutput(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed running LightGBM JS inference");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="plush-card rounded-[32px] border-2 border-[#faece2] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1d6] px-3 py-1 text-xs font-extrabold text-[#9a5b13]">
              <FlaskConical className="h-3.5 w-3.5" /> Judge Fresh-Input Playground (`m2cgen` LightGBM JS)
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#43302b]">
              Test Browser AI on Any New Pet Profile 🧪
            </h2>
            <p className="mt-1 text-xs font-medium text-[#7e645b]">
              Runs <code>lgbm_invisible.js</code> &amp; <code>lgbm_adopted30.js</code> locally in &lt;1ms with zero server calls.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  setForm(p.form);
                  handleRun(p.form);
                }}
                className="rounded-full border border-[#f5dfd0] bg-[#fff8f1] px-3.5 py-1.5 text-xs font-bold text-[#6c463a] transition hover:border-[#ff7a59]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-12">
          <div className="grid grid-cols-2 gap-3 text-xs md:col-span-7">
            <label className="block">
              <span className="font-bold text-[#6b5149]">Species</span>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: Number(e.target.value) as 1 | 2 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              >
                <option value={1}>🐶 Dog</option>
                <option value={2}>🐱 Cat</option>
              </select>
            </label>

            <label className="block">
              <span className="font-bold text-[#6b5149]">Age (months)</span>
              <input
                type="number"
                min={0}
                max={240}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) || 0 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              />
            </label>

            <label className="block">
              <span className="font-bold text-[#6b5149]">Photo Count (`PhotoAmt`)</span>
              <input
                type="number"
                min={0}
                max={30}
                value={form.photoAmt}
                onChange={(e) => setForm({ ...form, photoAmt: Number(e.target.value) || 0 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              />
            </label>

            <label className="block">
              <span className="font-bold text-[#6b5149]">Rescuer Total Pets</span>
              <input
                type="number"
                min={1}
                max={500}
                value={form.rescuerPetCount}
                onChange={(e) => setForm({ ...form, rescuerPetCount: Number(e.target.value) || 1 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              />
            </label>

            <label className="block">
              <span className="font-bold text-[#6b5149]">Vaccinated</span>
              <select
                value={form.vaccinated}
                onChange={(e) => setForm({ ...form, vaccinated: Number(e.target.value) as 1 | 2 | 3 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              >
                <option value={1}>Yes</option>
                <option value={2}>No</option>
                <option value={3}>Not Sure</option>
              </select>
            </label>

            <label className="block">
              <span className="font-bold text-[#6b5149]">Dewormed</span>
              <select
                value={form.dewormed}
                onChange={(e) => setForm({ ...form, dewormed: Number(e.target.value) as 1 | 2 | 3 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              >
                <option value={1}>Yes</option>
                <option value={2}>No</option>
                <option value={3}>Not Sure</option>
              </select>
            </label>

            <label className="block">
              <span className="font-bold text-[#6b5149]">Sterilized</span>
              <select
                value={form.sterilized}
                onChange={(e) => setForm({ ...form, sterilized: Number(e.target.value) as 1 | 2 | 3 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              >
                <option value={1}>Yes</option>
                <option value={2}>No</option>
                <option value={3}>Not Sure</option>
              </select>
            </label>

            <label className="block">
              <span className="font-bold text-[#6b5149]">Adoption Fee (RM)</span>
              <input
                type="number"
                min={0}
                max={2000}
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: Number(e.target.value) || 0 })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              />
            </label>

            <label className="col-span-2 block">
              <span className="font-bold text-[#6b5149]">Listing Description</span>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-xl border-2 border-[#f5dfd0] bg-[#fffcf9] px-3 py-2 font-semibold"
              />
            </label>

            <button
              onClick={() => handleRun()}
              disabled={loading}
              className="plush-btn col-span-2 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ff7a59] py-2.5 text-sm font-extrabold text-white hover:bg-[#f26846]"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Run Browser LightGBM Inference
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border-2 border-[#faece2] bg-[#fffaf5] p-5 md:col-span-5">
            {err && <div className="text-xs text-rose-600">{err}</div>}
            {!output ? (
              <div className="my-auto text-center text-xs font-semibold text-[#9a7668]">
                Click a preset or <strong>Run Browser LightGBM Inference</strong> to inspect live calibrated
                probabilities and counterfactual uplift.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-[#7e645b]">
                    Inference Result
                  </span>
                  <span className="rounded-full bg-[#e6faf5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#147d64]">
                    {output.inferenceMs} ms (Browser JS)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white p-3 shadow-xs">
                    <div className="text-[11px] font-bold text-[#9a7668]">Overlooked Risk</div>
                    <div className="font-display mt-0.5 text-2xl font-bold text-[#ff7a59]">
                      {(output.pInvisible * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white p-3 shadow-xs">
                    <div className="text-[11px] font-bold text-[#9a7668]">30-Day Home Odds</div>
                    <div className="font-display mt-0.5 text-2xl font-bold text-[#43302b]">
                      {(output.pAdopted30d * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#d3f3ec] bg-[#e6faf5]/70 p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-extrabold text-[#147d64]">
                    <TrendingUp className="h-4 w-4" />
                    What-If Uplift
                  </div>
                  <div className="mt-2 space-y-1 font-semibold text-[#147d64]">
                    <div>
                      • Photo Boost (4+): <strong>+{output.upliftPhotoPp.toFixed(1)} pp</strong>
                    </div>
                    <div>
                      • Medical Care: <strong>+{output.upliftMedPp.toFixed(1)} pp</strong>
                    </div>
                    <div>
                      • Combined Projected:{" "}
                      <strong>{(output.pAdopted30dCombined * 100).toFixed(1)}%</strong> (+
                      {output.upliftCombinedPp.toFixed(1)} pp)
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-start gap-2 rounded-2xl border-2 p-3 text-xs ${
                    output.integrityFlag === "verified"
                      ? "border-[#d3f3ec] bg-white text-[#147d64]"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {output.integrityFlag === "verified" ? (
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2ec4b6]" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <div>
                    <div className="font-extrabold">
                      Integrity Guard: {output.integrityFlag === "verified" ? "Verified" : "Flagged for Review"}
                    </div>
                    {output.integrityNotes.length > 0 && (
                      <div className="mt-0.5">{output.integrityNotes.join(" • ")}</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
