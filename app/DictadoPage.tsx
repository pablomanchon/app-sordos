"use client";

import { useSpeechToText } from "./hooks/useSpeechToText";


export default function DictadoPage() {
  const {
    supported,
    listening,
    finalText,
    interimText,
    fullText,
    start,
    stop,
    clear,
    setManualText,
  } = useSpeechToText();

  if (!supported) {
    return (
      <main style={{ padding: 24, maxWidth: 800 }}>
        <h1>Dictado en vivo</h1>
        <p>
          Tu navegador no soporta SpeechRecognition. Probá con <b>Chrome</b> o{" "}
          <b>Edge</b>.
        </p>
      </main>
    );
  }

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700 }}>Dictado en vivo</h1>
      <p style={{ opacity: 0.8, marginTop: 6 }}>
        Funciona en Chrome/Edge. Permite micrófono y empezá a hablar.
      </p>

      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
        {!listening ? (
          <button onClick={start}>🎙️ Empezar</button>
        ) : (
          <button onClick={stop}>⏹️ Parar</button>
        )}

        <button onClick={clear} disabled={!fullText}>
          🧹 Limpiar
        </button>

        <span style={{ marginLeft: "auto", opacity: 0.8 }}>
          Estado: {listening ? "Escuchando…" : "Detenido"}
        </span>
      </div>

      <div style={{ marginTop: 16 }}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
          Texto
        </label>

        <div
          style={{
            border: "1px solid #ccc",
            borderRadius: 12,
            padding: 14,
            minHeight: 220,
            lineHeight: 1.5,
            whiteSpace: "pre-wrap",
          }}
        >
          <span>{finalText}</span>
          {interimText ? (
            <span style={{ opacity: 0.55 }}>
              {(finalText ? " " : "") + interimText}
            </span>
          ) : null}

          {!finalText && !interimText ? (
            <span style={{ opacity: 0.5 }}>Empezá a hablar…</span>
          ) : null}
        </div>

        <textarea
          value={fullText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="(Opcional) editar acá…"
          style={{ width: "100%", height: 160, marginTop: 12, padding: 12 }}
        />
      </div>
    </main>
  );
}