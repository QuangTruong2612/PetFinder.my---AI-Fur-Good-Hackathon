"use client";

import React, { useState } from "react";
import { Loader2, PlusCircle, Upload, X } from "lucide-react";
import { runLiveTabularInference } from "@/lib/tabularModel";
import type { LivePetFormInput, PetRecord, UserProfile } from "@/types/pet";

interface PostPetModalProps {
  user: UserProfile | null;
  onClose: () => void;
  onCreated: (pet: PetRecord) => void;
}

const STATE_OPTIONS = [
  { id: 41326, name: "Selangor" },
  { id: 41401, name: "Kuala Lumpur" },
  { id: 41327, name: "Pulau Pinang" },
  { id: 41336, name: "Johor" },
  { id: 41330, name: "Perak" },
];

const COLOR_NAMES: Record<number, string> = {
  1: "Black",
  2: "Brown",
  3: "Golden",
  4: "Yellow",
  5: "Cream",
  6: "Gray",
  7: "White",
};

function resizeToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxDim = 320;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image"));
    };
    img.src = url;
  });
}

export function PostPetModal({ user, onClose, onCreated }: PostPetModalProps) {
  const [name, setName] = useState("Biscuit");
  const [type, setType] = useState<1 | 2>(1);
  const [age, setAge] = useState(14);
  const [color1, setColor1] = useState(2);
  const [stateId, setStateId] = useState(41326);
  const [vac, setVac] = useState<1 | 2 | 3>(2);
  const [dew, setDew] = useState<1 | 2 | 3>(2);
  const [ster, setSter] = useState<1 | 2 | 3>(2);
  const [fee, setFee] = useState(0);
  const [rescuerPets, setRescuerPets] = useState(6);
  const [description, setDescription] = useState(
    "Gentle rescue found near a neighborhood cafe. Friendly with people and waiting for vaccines and a loving home."
  );
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeToDataUrl(file);
      setPhotoDataUrl(dataUrl);
    } catch {
      setError("Could not read selected image file.");
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a pet name.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const photoCount = photoDataUrl ? 1 : 0;
      const form: LivePetFormInput = {
        type,
        age,
        breed1: type === 1 ? 307 : 266,
        breed2: 0,
        gender: 1,
        color1,
        color2: 0,
        color3: 0,
        maturitySize: 2,
        furLength: 1,
        vaccinated: vac,
        dewormed: dew,
        sterilized: ster,
        health: 1,
        quantity: 1,
        fee,
        state: stateId,
        photoAmt: photoCount,
        videoAmt: 0,
        name: name.trim(),
        description: description.trim(),
        rescuerPetCount: rescuerPets,
      };

      const ai = await runLiveTabularInference(form);

      const missing: string[] = [];
      let goalUsd = 0;
      if (vac !== 1) {
        missing.push("Vaccination");
        goalUsd += 4;
      }
      if (dew !== 1) {
        missing.push("Deworming");
        goalUsd += 2;
      }
      if (age >= 4 && ster !== 1) {
        missing.push("Sterilization");
        goalUsd += 6;
      }
      if (photoCount < 3) {
        missing.push("Photo Visibility Boost");
        goalUsd += 2;
      }
      if (goalUsd === 0) {
        missing.push("Weekly Food Pack");
        goalUsd = 3;
      }

      const reasons: string[] = [];
      if (photoCount <= 1) reasons.push(`Low photo count (${photoCount} photo)`);
      if (age >= 4) reasons.push(`Mature age (${age} months)`);
      if (vac !== 1) reasons.push("Not yet vaccinated");
      if (reasons.length === 0) reasons.push("Newly posted community listing");

      const stateObj = STATE_OPTIONS.find((s) => s.id === stateId);
      const newPet: PetRecord = {
        id: `custom-${Date.now().toString(36)}`,
        name: name.trim(),
        type,
        age,
        breed: type === 1 ? "Mixed Breed" : "Domestic Short Hair",
        color: COLOR_NAMES[color1] || "Brown",
        state: stateObj?.name || "Selangor",
        vac,
        dew,
        ster,
        health: 1,
        qty: 1,
        fee,
        photos: photoCount,
        has_img: Boolean(photoDataUrl),
        thumb: Boolean(photoDataUrl),
        customImageUrl: photoDataUrl || undefined,
        pawp: 42.0,
        rescuer_id: user?.shelterName || user?.name || "Community",
        rescuer_pets: rescuerPets,
        speed: 4,
        p_inv: Number(ai.pInvisible.toFixed(4)),
        p_30d: Number(ai.pAdopted30d.toFixed(4)),
        up_photo: Number((ai.upliftPhotoPp / 100).toFixed(4)),
        up_med: Number((ai.upliftMedPp / 100).toFixed(4)),
        up_comb: Number((ai.upliftCombinedPp / 100).toFixed(4)),
        reasons,
        missing,
        goal_usd: goalUsd,
        raised_usd: 0,
        integrity: ai.integrityFlag,
        snippet: description.trim().slice(0, 180),
      };
      onCreated(newPet);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed creating listing");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/55 p-4 backdrop-blur-xs">
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-xl font-extrabold text-stone-900">Post a Pet for Adoption</h3>
        <p className="mt-0.5 text-xs text-stone-500">
          Added immediately to your local feed with automatic care-goal calculation.
        </p>

        <form onSubmit={handlePublish} className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <label className="block">
            <span className="font-bold text-stone-700">Pet Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Species</span>
            <select
              value={type}
              onChange={(e) => setType(Number(e.target.value) as 1 | 2)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            >
              <option value={1}>Dog</option>
              <option value={2}>Cat</option>
            </select>
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Age (months)</span>
            <input
              type="number"
              min={0}
              max={240}
              value={age}
              onChange={(e) => setAge(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Coat Color</span>
            <select
              value={color1}
              onChange={(e) => setColor1(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            >
              {Object.entries(COLOR_NAMES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Location (State)</span>
            <select
              value={stateId}
              onChange={(e) => setStateId(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            >
              {STATE_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Vaccinated?</span>
            <select
              value={vac}
              onChange={(e) => setVac(Number(e.target.value) as 1 | 2 | 3)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            >
              <option value={1}>Yes</option>
              <option value={2}>No</option>
              <option value={3}>Not Sure</option>
            </select>
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Dewormed?</span>
            <select
              value={dew}
              onChange={(e) => setDew(Number(e.target.value) as 1 | 2 | 3)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            >
              <option value={1}>Yes</option>
              <option value={2}>No</option>
              <option value={3}>Not Sure</option>
            </select>
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Sterilized?</span>
            <select
              value={ster}
              onChange={(e) => setSter(Number(e.target.value) as 1 | 2 | 3)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            >
              <option value={1}>Yes</option>
              <option value={2}>No</option>
              <option value={3}>Not Sure</option>
            </select>
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Adoption Fee (RM)</span>
            <input
              type="number"
              min={0}
              max={2000}
              value={fee}
              onChange={(e) => setFee(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Pets in Your Care</span>
            <input
              type="number"
              min={1}
              max={500}
              value={rescuerPets}
              onChange={(e) => setRescuerPets(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            />
          </label>

          <div className="col-span-2">
            <span className="block font-bold text-stone-700">Photo (Optional)</span>
            <div className="mt-1 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 font-semibold text-stone-700 hover:bg-stone-100">
                <Upload className="h-3.5 w-3.5" /> Choose Photo
                <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
              </label>
              {photoDataUrl && (
                <img
                  src={photoDataUrl}
                  alt="Preview"
                  className="h-10 w-10 rounded-lg object-cover border border-stone-200"
                />
              )}
            </div>
          </div>

          <label className="col-span-2 block">
            <span className="font-bold text-stone-700">Pet&apos;s Story</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2"
            />
          </label>

          {error && (
            <div className="col-span-2 rounded-xl bg-rose-50 px-3 py-2 text-rose-700">{error}</div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="col-span-2 inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-600 py-2.5 text-sm font-extrabold text-white hover:bg-orange-700"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
            Publish Listing
          </button>
        </form>
      </div>
    </div>
  );
}
