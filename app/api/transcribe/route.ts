import { NextResponse } from "next/server";

// Acá vas a enchufar el proveedor STT que elijas
async function transcribeWithProvider(file: File): Promise<string> {
  // TODO: Deepgram / Google / OpenAI
  throw new Error("Proveedor STT no configurado");
}

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return new NextResponse("Missing file", { status: 400 });
  }

  try {
    const text = await transcribeWithProvider(file);
    return NextResponse.json({ text });
  } catch (e: any) {
    return new NextResponse(e?.message ?? "Transcription error", { status: 500 });
  }
}