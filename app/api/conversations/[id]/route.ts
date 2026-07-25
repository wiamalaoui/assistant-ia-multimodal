import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { message, length, language, creativity } = await req.json();

    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation introuvable" }, { status: 404 });
    }

    const modelToUse = conversation.user.preferredModel;

    const userMessage = await prisma.message.create({
      data: { conversationId: id, role: "user", content: message },
    });

    const messageCount = await prisma.message.count({ where: { conversationId: id } });
    if (messageCount === 1) {
      await prisma.conversation.update({
        where: { id },
        data: { title: message.slice(0, 30) },
      });
    }

    // Construit une instruction système selon les paramètres choisis
    const lengthInstruction =
      length === "courte" ? "Réponds de façon brève et concise."
      : length === "longue" ? "Réponds de façon détaillée et complète."
      : "Réponds de façon moyennement détaillée.";

    const languageInstruction = `Réponds en ${language || "français"}.`;

    const systemPrompt = `${lengthInstruction} ${languageInstruction}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelToUse,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        temperature: creativity ?? 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erreur OpenRouter:", errorText);
      return NextResponse.json({ error: "Erreur IA" }, { status: 500 });
    }

    const data = await response.json();
    const replyContent = data.choices?.[0]?.message?.content ?? "Pas de réponse.";

    const aiMessage = await prisma.message.create({
      data: { conversationId: id, role: "assistant", content: replyContent },
    });

    return NextResponse.json({ userMessage, aiMessage });
  } catch (error) {
    console.error("Erreur POST message:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}