"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";

const AVAILABLE_MODELS = [
  { value: "meta-llama/llama-3.3-70b-instruct", label: "Llama 3.3 70B" },
  { value: "openai/gpt-4o", label: "ChatGPT (GPT-4o)" },
  { value: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
  { value: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash" },
];

export default function Settings() {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedModel, setSelectedModel] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    fetch(`/api/settings?email=${encodeURIComponent(user)}`)
      .then((res) => res.json())
      .then((data) => {
        setSelectedModel(data.preferredModel || AVAILABLE_MODELS[0].value);
        setLoading(false);
      });
  }, [user]);
async function handleSave() {
  if (!user) return;
  setSaving(true);
  setMessage("");

  try {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user, model: selectedModel }),
    });

    if (!res.ok) throw new Error("Erreur");

    setMessage("Préférence enregistrée ✅ Redirection...");
    setTimeout(() => {
      router.push("/dashboard");
    }, 1000);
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
          Connecte-toi pour accéder aux paramètres.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-center mb-2">Paramètres</h1>
      <p className="text-gray-500 mb-8 text-center">Choix du modèle IA</p>

      {loading ? (
        <p className="text-gray-400">Chargement...</p>
      ) : (
        <div className="w-full max-w-sm flex flex-col gap-4">
          <label className="text-sm font-medium">Modèle préféré</label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="border rounded px-4 py-2"
          >
            {AVAILABLE_MODELS.map((model) => (
              <option key={model.value} value={model.value}>
                {model.label}
              </option>
            ))}
          </select>

          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-black text-white rounded px-4 py-2 hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>

          {message && <p className="text-center text-sm text-gray-600">{message}</p>}
        </div>
      )}
    </div>
  );
}