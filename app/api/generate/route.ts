import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

const ACTION_PROMPTS: Record<string, string> = {
  titre: "Génère un titre court et percutant pour ce texte. Réponds uniquement avec le titre, sans guillemets ni explication.",
  description: "Rédige une description claire et concise de ce texte, en 2-3 phrases maximum.",
  hashtags: "Génère une liste de 5 à 8 hashtags pertinents pour ce texte, séparés par des espaces. Réponds uniquement avec les hashtags.",
  resume: "Résume ce texte de façon claire et concise, en gardant les idées essentielles.",
  reformulation: "Reformule ce texte avec des mots différents, en gardant le même sens.",
  traduction: "Traduis ce texte.",
};

const TONE_INSTRUCTIONS: Record<string, string> = {
  neutre: "",
  professionnel: " Utilise un ton professionnel et formel.",
  marketing: " Utilise un ton marketing, accrocheur et persuasif.",
  humoristique: " Utilise un ton humoristique et léger.",
};

export async function POST(req: NextRequest) {
  try {
    const { email, text, action, tone, targetLanguage } = await req.json();

    if (!email || !text || !action) {
      return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
    }

    let instruction = ACTION_PROMPTS[action] || ACTION_PROMPTS.resume;
    if (action === "traduction" && targetLanguage) {
      instruction = `Traduis ce texte en ${targetLanguage}. Réponds uniquement avec la traduction.`;
    }
    instruction += TONE_INSTRUCTIONS[tone] || "";

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: user.preferredModel,
        messages: [
          { role: "system", content: instruction },
          { role: "user", content: text },
        ],
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erreur OpenRouter:", errorText);
      return NextResponse.json({ error: "Erreur IA" }, { status: 500 });
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content ?? "Pas de réponse.";

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Erreur POST generate:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}