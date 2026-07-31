import { NextRequest, NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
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
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const result = await extractText(pdf, { mergePages: true });
  extractedText = result.text as string;

  if (extractedText.trim().length < 20) {
    return NextResponse.json(
      { error: "Ce PDF semble être un document scanné (image). L'extraction de texte n'est pas possible sans OCR." },
      { status: 400 }
    );
  }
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