import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
  model: "openai/gpt-4o",
  messages: [{ role: "user", content: message }],
  max_tokens: 1000,
}),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erreur OpenRouter:", errorText);
      return NextResponse.json(
        { error: "Erreur lors de l'appel à l'IA" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content ?? "Pas de réponse.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Erreur serveur:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue" },
      { status: 500 }
    );
  }
}