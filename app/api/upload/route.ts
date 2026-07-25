
import { NextRequest, NextResponse } from "next/server";
// @ts-expect-error - pdf-parse n'a pas de types officiels bien reconnus
import pdf from "pdf-parse";
import mammoth from "mammoth";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Aucun fichier reçu" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let extractedText = "";

    if (file.type === "application/pdf") {
      const data = await pdf(buffer);
      extractedText = data.text;
    } else if (
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    } else {
      return NextResponse.json(
        { error: "Format non supporté. Utilise un PDF ou un DOCX." },
        { status: 400 }
      );
    }

    const trimmedText = extractedText.slice(0, 8000);

    return NextResponse.json({ text: trimmedText, fileName: file.name });
  } catch (error) {
    console.error("Erreur upload document:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'analyse du document" },
      { status: 500 }
    );
  }
}