"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

type ProfileData = {
  email: string;
  name: string | null;
  createdAt: string;
  conversationCount: number;
};

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    fetch(`/api/profile?email=${encodeURIComponent(user)}`)
      .then((res) => res.json())
      .then((data) => {
        setProfile(data);
        setName(data.name || "");
        setLoading(false);
      });
  }, [user]);

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    setMessage("");

    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user, name }),
      });

      if (!res.ok) throw new Error("Erreur");

      setMessage("Profil mis à jour ✅");
    } catch {
      setMessage("Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <p className="text-gray-500 text-center">
          Connecte-toi pour accéder à ton profil.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-center mb-8">Profil</h1>

      {loading ? (
        <p className="text-gray-400">Chargement...</p>
      ) : (
        <div className="w-full max-w-sm flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium block mb-1">Email</label>
            <input
              type="text"
              value={profile?.email || ""}
              disabled
              className="border rounded px-4 py-2 w-full bg-gray-100 text-gray-500"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Nom d'affichage</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ton nom"
              className="border rounded px-4 py-2 w-full"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-black text-white rounded px-4 py-2 hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>

          {message && <p className="text-center text-sm text-gray-600">{message}</p>}

          <div className="border-t pt-4 mt-2 text-sm text-gray-500 flex flex-col gap-1">
            <p>
              Membre depuis :{" "}
              {profile?.createdAt
                ? new Date(profile.createdAt).toLocaleDateString("fr-FR")
                : "—"}
            </p>
            <p>Conversations créées : {profile?.conversationCount ?? 0}</p>
          </div>
        </div>
      )}
    </div>
  );
}