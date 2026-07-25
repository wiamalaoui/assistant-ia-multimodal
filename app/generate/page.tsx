"use client";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const ACTIONS = [
  { value: "titre", label: "Générer un titre" },
  { value: "description", label: "Générer une description" },
  { value: "hashtags", label: "Générer des hashtags" },
  { value: "resume", label: "Résumer" },
  { value: "reformulation", label: "Reformuler" },
  { value: "traduction", label: "Traduire" },
];

const TONES = [
  { value: "neutre", label: "Neutre" },
  { value: "professionnel", label: "Professionnel" },
  { value: "marketing", label: "Marketing" },
  { value: "humoristique", label: "Humoristique" },
];

export default function Generate() {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [action, setAction] = useState("resume");
  const [tone, setTone] = useState("neutre");
  const [targetLanguage, setTargetLanguage] = useState("anglais");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    if (!user || !text.trim()) return;
    setLoading(true);
    setError("");
    setResult("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user,
          text,
          action,
          tone,
          targetLanguage: action === "traduction" ? targetLanguage : undefined,
        }),
      });

      if (!res.ok) throw new Error("Erreur");

      const data = await res.json();
      setResult(data.result);
    } catch {
      setError("Une erreur est survenue. Réessaie dans quelques instants.");
    } finally {
      setLoading(false);
    }
  }

  function copyResult() {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <p className="text-gray-500 text-center">
          Connecte-toi pour accéder à cet outil.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-center mb-2">
        Génération de contenu
      </h1>
      <p className="text-gray-500 mb-8 text-center">
        Colle ton texte, choisis une action, laisse l'IA faire le reste
      </p>

      <div className="w-full max-w-2xl flex flex-col gap-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Colle ou écris ton texte ici..."
          rows={8}
          className="border rounded px-4 py-2 w-full"
        />

        <div className="flex flex-wrap gap-3">
          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="border rounded px-3 py-2"
          >
            {ACTIONS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>

          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="border rounded px-3 py-2"
          >
            {TONES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          {action === "traduction" && (
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="anglais">Anglais</option>
              <option value="français">Français</option>
              <option value="espagnol">Espagnol</option>
              <option value="arabe">Arabe</option>
            </select>
          )}
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !text.trim()}
          className="bg-black text-white rounded px-4 py-2 hover:bg-gray-800 disabled:opacity-50 w-fit"
        >
          {loading ? "Génération..." : "Générer"}
        </button>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {result && (
          <div className="border rounded p-4 bg-gray-50 flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500">Résultat</span>
              <button
                onClick={copyResult}
                className="text-xs text-gray-500 hover:text-black"
              >
                {copied ? "Copié ✅" : "Copier"}
              </button>
            </div>
            <p className="whitespace-pre-wrap">{result}</p>
          </div>
        )}
      </div>
    </div>
  );
}