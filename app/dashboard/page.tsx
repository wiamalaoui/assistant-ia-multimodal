"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import jsPDF from "jspdf";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: Message[];
};

export default function Dashboard() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [length, setLength] = useState("moyenne");
  const [language, setLanguage] = useState("français");
  const [creativity, setCreativity] = useState(0.7);
  const [attachedFile, setAttachedFile] = useState<{ name: string; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  const activeConversation = conversations.find((c) => c.id === activeId);

  // Charge les conversations au démarrage
  useEffect(() => {
    if (!user) return;

    fetch(`/api/conversations?email=${encodeURIComponent(user)}`)
      .then(async (res) => {
        if (!res.ok) {
          console.error("Erreur chargement conversations, status:", res.status);
          return { conversations: [] };
        }
        return res.json();
      })
      .then((data) => {
        setConversations(data.conversations || []);
        if (data.conversations?.length > 0) {
          setActiveId(data.conversations[0].id);
        }
      })
      .catch((err) => {
        console.error("Erreur fetch conversations:", err);
      });
  }, [user]);

  async function createConversation() {
    if (!user) return;
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user }),
    });
    const data = await res.json();
    setConversations((prev) => [data.conversation, ...prev]);
    setActiveId(data.conversation.id);
  }

  async function deleteConversation(id: string) {
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    setConversations((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      if (id === activeId && updated.length > 0) {
        setActiveId(updated[0].id);
      } else if (id === activeId) {
        setActiveId(null);
      }
      return updated;
    });
  }

  function copyMessage(id: string, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erreur upload");
      }

      const data = await res.json();
      setAttachedFile({ name: data.fileName, text: data.text });
    } catch (err) {
      setError("Impossible d'analyser ce document. Vérifie le format (PDF ou DOCX).");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removeAttachedFile() {
    setAttachedFile(null);
  }

  function exportTXT() {
    if (!activeConversation) return;
    const lines = activeConversation.messages.map(
      (m) => `${m.role === "user" ? "Moi" : "IA"} : ${m.content}`
    );
    const text = lines.join("\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeConversation.title || "conversation"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPDF() {
    if (!activeConversation) return;
    const doc = new jsPDF();
    const marginLeft = 10;
    let y = 15;

    doc.setFontSize(14);
    doc.text(activeConversation.title || "Conversation", marginLeft, y);
    y += 10;
    doc.setFontSize(11);

    activeConversation.messages.forEach((m) => {
      const prefix = m.role === "user" ? "Moi : " : "IA : ";
      const lines = doc.splitTextToSize(prefix + m.content, 180);
      lines.forEach((line: string) => {
        if (y > 280) {
          doc.addPage();
          y = 15;
        }
        doc.text(line, marginLeft, y);
        y += 7;
      });
      y += 3;
    });

    doc.save(`${activeConversation.title || "conversation"}.pdf`);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !activeId) return;

    const displayContent = attachedFile
      ? `${input}\n\n📎 ${attachedFile.name}`
      : input;

    const fullContentForAI = attachedFile
      ? `${input}\n\n[Document joint : ${attachedFile.name}]\n${attachedFile.text}`
      : input;

    setInput("");
    setLoading(true);
    setError("");

    const tempUserMessage: Message = {
      id: "temp-" + Date.now(),
      role: "user",
      content: displayContent,
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeId ? { ...c, messages: [...c.messages, tempUserMessage] } : c
      )
    );

    try {
      const res = await fetch(`/api/conversations/${activeId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: fullContentForAI,
          length,
          language,
          creativity,
        }),
      });

      if (!res.ok) throw new Error("Erreur");

      const data = await res.json();
      setAttachedFile(null);

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeId
            ? {
                ...c,
                title: c.messages.length === 0 ? displayContent.slice(0, 30) : c.title,
                messages: [
                  ...c.messages.filter((m) => m.id !== tempUserMessage.id),
                  data.userMessage,
                  data.aiMessage,
                ],
              }
            : c
        )
      );
    } catch {
      setError("Une erreur est survenue. Réessaie dans quelques instants.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-73px)]">
      <div className="w-64 border-r bg-gray-50 flex flex-col p-3 hidden sm:flex">
        <button
          onClick={createConversation}
          className="bg-black text-white rounded px-3 py-2 mb-3 text-sm hover:bg-gray-800"
        >
          + Nouvelle conversation
        </button>

        {activeConversation && (
          <div className="flex flex-col gap-2 mb-4 text-xs border-b pb-4">
            <select
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="border rounded px-2 py-1 w-full"
            >
              <option value="courte">Réponse courte</option>
              <option value="moyenne">Réponse moyenne</option>
              <option value="longue">Réponse longue</option>
            </select>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="border rounded px-2 py-1 w-full"
            >
              <option value="français">Français</option>
              <option value="anglais">Anglais</option>
              <option value="arabe">Arabe</option>
            </select>

            <label className="flex items-center gap-1">
              Créativité
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={creativity}
                onChange={(e) => setCreativity(parseFloat(e.target.value))}
                className="flex-1"
              />
            </label>
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-1">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer text-sm ${
                conv.id === activeId ? "bg-gray-200" : "hover:bg-gray-100"
              }`}
              onClick={() => setActiveId(conv.id)}
            >
              <span className="truncate">{conv.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conv.id);
                }}
                className="text-gray-400 hover:text-red-500 ml-2"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {activeConversation && (
          <div className="flex flex-col gap-2 mt-3 pt-3 border-t">
            <button onClick={exportTXT} className="border rounded px-2 py-1 text-xs hover:bg-gray-100">
              Export TXT
            </button>
            <button onClick={exportPDF} className="border rounded px-2 py-1 text-xs hover:bg-gray-100">
              Export PDF
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 px-4">
        <div className="flex-1 overflow-y-auto py-6 space-y-4 max-w-2xl w-full mx-auto">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <p className="text-gray-400 text-center mt-10">
              Pose ta première question à l'IA 👇
            </p>
          ) : (
            activeConversation.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className="flex flex-col gap-1 max-w-[80%]">
                  <div
                    className={`px-4 py-2 rounded-lg ${
                      msg.role === "user" ? "bg-black text-white" : "bg-gray-100 text-black"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <button
                    onClick={() => copyMessage(msg.id, msg.content)}
                    className="text-xs text-gray-400 hover:text-gray-600 self-start"
                  >
                    {copiedId === msg.id ? "Copié ✅" : "Copier"}
                  </button>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-2 rounded-lg bg-gray-100 text-gray-400">
                L'IA réfléchit...
              </div>
            </div>
          )}

          {error && <p className="text-red-500 text-center text-sm">{error}</p>}
        </div>

        <div className="max-w-2xl w-full mx-auto pb-4">
          {attachedFile && (
            <div className="flex items-center justify-between bg-gray-100 rounded px-3 py-2 mb-2 text-sm">
              <span className="truncate">📎 {attachedFile.name}</span>
              <button
                onClick={removeAttachedFile}
                className="text-gray-400 hover:text-red-500 ml-2"
              >
                ✕
              </button>
            </div>
          )}
          <form onSubmit={handleSend} className="flex gap-2">
            <label className="flex items-center justify-center border rounded px-3 py-2 cursor-pointer hover:bg-gray-100">
              📎
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileUpload}
                className="hidden"
                disabled={loading || !activeId || uploading}
              />
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                uploading
                  ? "Analyse du document..."
                  : activeId
                  ? "Écris ton message..."
                  : "Crée une conversation d'abord"
              }
              className="flex-1 border rounded px-4 py-2"
              disabled={loading || !activeId || uploading}
            />
            <button
              type="submit"
              disabled={loading || !activeId || uploading}
              className="bg-black text-white rounded px-4 py-2 hover:bg-gray-800 disabled:opacity-50"
            >
              Envoyer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}