"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mergeWithOverlap } from "../utils";

type Rec = any;

function getSpeechRecognition(): (new () => Rec) | null {
    if (typeof window === "undefined") return null;
    return (
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition ||
        null
    );
}

export function useSpeechToText() {
    const [supported, setSupported] = useState(true);
    const [listening, setListening] = useState(false);

    const [finalText, setFinalText] = useState("");
    const [interimText, setInterimText] = useState("");

    const recRef = useRef<Rec | null>(null);
    const shouldListenRef = useRef(false);

    const fullText = useMemo(() => {
        const a = finalText.trim();
        const b = interimText.trim();
        if (!a && !b) return "";
        if (a && b) return `${a} ${b}`.trim();
        return (a || b).trim();
    }, [finalText, interimText]);

    useEffect(() => {
        const SR = getSpeechRecognition();
        if (!SR) {
            setSupported(false);
            return;
        }

        const rec = new SR();
        rec.lang = "es-AR";
        rec.continuous = true;

        // Si querés evitar *casi todas* las repeticiones en móvil:
        // rec.interimResults = false;
        // Si querés texto “en vivo” (gris), dejalo true:
        rec.interimResults = true;

        rec.onstart = () => setListening(true);

        rec.onresult = (event: any) => {
            let interim = "";
            let newlyFinal = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const res = event.results[i];
                const txt = (res?.[0]?.transcript ?? "").trim();
                if (!txt) continue;

                if (res.isFinal) newlyFinal += (newlyFinal ? " " : "") + txt;
                else interim += (interim ? " " : "") + txt;
            }

            if (newlyFinal) {
                setFinalText((prev) => mergeWithOverlap(prev, newlyFinal));
            }
            setInterimText(interim);
        };

        rec.onerror = (e: any) => {
            // errores comunes: not-allowed, no-speech, aborted
            console.warn("SpeechRecognition error:", e?.error || e);
            if (shouldListenRef.current) {
                try {
                    rec.stop();
                } catch { }
            }
        };

        rec.onend = () => {
            // En móviles se corta mucho: lo reiniciamos si el usuario quería seguir
            if (shouldListenRef.current) {
                try {
                    rec.start();
                } catch {
                    setTimeout(() => {
                        try {
                            rec.start();
                        } catch { }
                    }, 250);
                }
            } else {
                setListening(false);
                setInterimText("");
            }
        };

        recRef.current = rec;

        return () => {
            shouldListenRef.current = false;
            try {
                rec.stop();
            } catch { }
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
        } catch { }
        setListening(false);
        setInterimText("");
    };

    const clear = () => {
        setFinalText("");
        setInterimText("");
    };

    // Para tu textarea: si el usuario edita, lo consideramos “final”
    const setManualText = (text: string) => {
        setFinalText(text);
        setInterimText("");
    };

    return {
        supported,
        listening,
        finalText,
        interimText,
        fullText,
        start,
        stop,
        clear,
        setManualText,
    };
}