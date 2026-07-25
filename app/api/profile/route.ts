import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

// Récupère les infos du profil (+ nombre de conversations)
export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get("email");
    if (!email) {
      return NextResponse.json({ error: "Email requis" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { _count: { select: { conversations: true } } },
    });

    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
    }

    return NextResponse.json({
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      conversationCount: user._count.conversations,
    });
  } catch (error) {
    console.error("Erreur GET profile:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

// Met à jour le nom d'affichage
export async function POST(req: NextRequest) {
  try {
    const { email, name } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email requis" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { email },
      data: { name },
    });

    return NextResponse.json({ name: user.name });
  } catch (error) {
    console.error("Erreur POST profile:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}