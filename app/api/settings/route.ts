import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

// Récupère le modèle préféré de l'utilisateur
export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get("email");
    if (!email) {
      return NextResponse.json({ error: "Email requis" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
    }

    return NextResponse.json({ preferredModel: user.preferredModel });
  } catch (error) {
    console.error("Erreur GET settings:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

// Met à jour le modèle préféré de l'utilisateur
export async function POST(req: NextRequest) {
  try {
    const { email, model } = await req.json();
    if (!email || !model) {
      return NextResponse.json({ error: "Email et modèle requis" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { email },
      data: { preferredModel: model },
    });

    return NextResponse.json({ preferredModel: user.preferredModel });
  } catch (error) {
    console.error("Erreur POST settings:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}