"use client";

import React, { useState } from "react";
import { Heart, Home, PawPrint, ShieldCheck, UserCheck, X } from "lucide-react";
import { simpleHash, storage } from "@/lib/storage";
import type { UserProfile, UserRole } from "@/types/pet";

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

const DEMO_USERS: UserProfile[] = [
  {
    id: "demo-guardian",
    name: "Maya Lin",
    email: "maya@seenpaws.demo",
    role: "guardian",
    petName: "Mochi",
    joinedAt: new Date().toLocaleDateString(),
  },
  {
    id: "demo-rescuer",
    name: "Selangor Paws Rescue",
    email: "shelter@seenpaws.demo",
    role: "rescuer",
    shelterName: "Selangor Paws Rescue",
    joinedAt: new Date().toLocaleDateString(),
  },
];

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [role, setRole] = useState<UserRole>("guardian");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [extraName, setExtraName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const accounts = storage.getAccounts();
    if (mode === "signin") {
      const demo = DEMO_USERS.find((u) => u.email === cleanEmail);
      if (demo) {
        storage.setUser(demo);
        onSuccess(demo);
        return;
      }
      const found = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
      if (!found || found.passwordHash !== simpleHash(password)) {
        setError("Incorrect email or password. Try Create Account or use 1-Click Demo Sign In below.");
        return;
      }
      const { passwordHash: _omit, ...profile } = found;
      void _omit;
      storage.setUser(profile);
      onSuccess(profile);
      return;
    }

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      setError("An account with this email already exists. Please sign in.");
      return;
    }

    const newUser: UserProfile = {
      id: `u-${Math.random().toString(36).slice(2, 9)}`,
      name: name.trim(),
      email: cleanEmail,
      role,
      petName: role === "guardian" ? extraName.trim() || "Mochi" : undefined,
      shelterName: role === "rescuer" ? extraName.trim() || name.trim() : undefined,
      joinedAt: new Date().toLocaleDateString(),
    };
    storage.saveAccount({ ...newUser, passwordHash: simpleHash(password) });
    storage.setUser(newUser);
    onSuccess(newUser);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/55 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
            <PawPrint className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-stone-900">
              {mode === "signin" ? "Welcome back to SeenPaws" : "Join the SeenPaws Community"}
            </h3>
            <p className="text-[11px] text-stone-500">
              Save favorite pets, track your sponsorships, or post rescue listings
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-4 grid grid-cols-2 rounded-2xl bg-stone-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`rounded-xl py-2 transition ${
              mode === "signin" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded-xl py-2 transition ${
              mode === "register" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          {mode === "register" && (
            <>
              <div>
                <span className="block font-bold text-stone-700">I am joining as a</span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("guardian")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 font-semibold transition ${
                      role === "guardian"
                        ? "border-orange-500 bg-orange-50 text-orange-800"
                        : "border-stone-200 text-stone-600"
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5" /> Pet Lover
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("rescuer")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 font-semibold transition ${
                      role === "rescuer"
                        ? "border-orange-500 bg-orange-50 text-orange-800"
                        : "border-stone-200 text-stone-600"
                    }`}
                  >
                    <Home className="h-3.5 w-3.5" /> Rescuer / Shelter
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="font-bold text-stone-700">Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aisyah Tan"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 focus:border-orange-500 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="font-bold text-stone-700">
                  {role === "guardian" ? "Your Pet's Name (optional, for Pet Twin)" : "Shelter / Group Name"}
                </span>
                <input
                  type="text"
                  value={extraName}
                  onChange={(e) => setExtraName(e.target.value)}
                  placeholder={role === "guardian" ? "e.g. Mochi" : "e.g. Klang Valley Strays"}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 focus:border-orange-500 focus:outline-none"
                />
              </label>
            </>
          )}

          <label className="block">
            <span className="font-bold text-stone-700">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 focus:border-orange-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-700">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 focus:border-orange-500 focus:outline-none"
            />
          </label>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-2xl bg-orange-600 py-2.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-orange-700"
          >
            {mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        {/* 1-Click Demo Accounts */}
        <div className="mt-4 border-t border-stone-100 pt-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-500">
            <UserCheck className="h-3.5 w-3.5 text-teal-600" /> Quick 1-Click Demo Sign In
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {DEMO_USERS.map((du) => (
              <button
                key={du.id}
                type="button"
                onClick={() => {
                  storage.setUser(du);
                  onSuccess(du);
                }}
                className="rounded-xl border border-stone-200 bg-amber-50/60 px-2.5 py-2 text-left text-[11px] font-semibold text-stone-800 transition hover:border-orange-400"
              >
                <div className="truncate font-bold">{du.name}</div>
                <div className="text-[10px] text-stone-500">
                  {du.role === "guardian" ? `Guardian (${du.petName})` : "Shelter / Rescuer"}
                </div>
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-center gap-1 text-[10px] text-stone-400">
            <ShieldCheck className="h-3 w-3" /> Demo session saved locally in your browser (zero server database cost).
          </p>
        </div>
      </div>
    </div>
  );
}
