"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Rec = (typeof window extends { SpeechRecognition: infer T } ? T : any) & {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
};

function getSpeechRecognition(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  return (
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition ||
    null
  );
}

export default function Home() {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);

  // Texto confirmado (final) y texto “en vivo” (interim)
  const [finalText, setFinalText] = useState("");
  const [liveText, setLiveText] = useState("");

  const recRef = useRef<Rec | null>(null);
  const shouldListenRef = useRef(false);

  const fullText = useMemo(
    () => (finalText + (liveText ? (finalText ? " " : "") + liveText : "")).trim(),
    [finalText, liveText]
  );

  useEffect(() => {
    const SR = getSpeechRecognition();
    if (!SR) {
      setSupported(false);
      return;
    }

    const rec = new SR();
    rec.lang = "es-AR";
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (event: Event) => {
      let interim = "";
      let newlyFinal = "";

      // recorremos resultados desde resultIndex para eficiencia
      const speechEvent = event as any;
      for (let i = speechEvent.resultIndex; i < speechEvent.results.length; i++) {
        const res = speechEvent.results[i];
        const txt = res[0]?.transcript?.trim() ?? "";
        if (!txt) continue;

        if (res.isFinal) newlyFinal += (newlyFinal ? " " : "") + txt;
        else interim += (interim ? " " : "") + txt;
      }

      if (newlyFinal) {
        setFinalText((prev) => (prev ? prev + " " + newlyFinal : newlyFinal));
      }
      setLiveText(interim);
    };

    rec.onerror = (e: any) => {
      // errores comunes: "not-allowed" (mic), "no-speech" (silencio), "aborted"
      console.warn("SpeechRecognition error:", e?.error || e);
      // si el usuario quería seguir escuchando, intentamos reanudar
      if (shouldListenRef.current) {
        try {
          rec.stop();
        } catch {}
      }
    };

    rec.onend = () => {
      // cuando se corta solo, si seguimos en modo listening, lo reiniciamos
      if (shouldListenRef.current) {
        try {
          rec.start();
        } catch {
          // a veces start tira error si se llama demasiado rápido
          setTimeout(() => {
            try {
              rec.start();
            } catch {}
          }, 250);
        }
      } else {
        setListening(false);
        setLiveText("");
      }
    };

    recRef.current = rec;

    return () => {
      shouldListenRef.current = false;
      try {
        rec.stop();
      } catch {}
      recRef.current = null;
    };
  }, []);

  const start = () => {
    if (!recRef.current) return;
    shouldListenRef.current = true;
    setListening(true);
    try {
      recRef.current.start();
    } catch {
      // si ya estaba arrancado, ignoramos
    }
  };

  const stop = () => {
    shouldListenRef.current = false;
    try {
      recRef.current?.stop();
    } catch {}
    setListening(false);
    setLiveText("");
  };

  const clear = () => {
    setFinalText("");
    setLiveText("");
  };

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
          {liveText ? (
            <span style={{ opacity: 0.55 }}>
              {(finalText ? " " : "") + liveText}
            </span>
          ) : null}
          {!finalText && !liveText ? (
            <span style={{ opacity: 0.5 }}>Empezá a hablar…</span>
          ) : null}
        </div>

        <textarea
          value={fullText}
          onChange={(e) => {
            // si el usuario edita, lo tomamos como final
            setFinalText(e.target.value);
            setLiveText("");
          }}
          placeholder="(Opcional) editar acá…"
          style={{ width: "100%", height: 160, marginTop: 12, padding: 12 }}
        />
      </div>
    </main>
  );
}