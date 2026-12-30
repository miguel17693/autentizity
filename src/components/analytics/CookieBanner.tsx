"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { applyConsent, CONSENT_OPEN_EVENT, CONSENT_STORAGE_KEY, type ConsentChoice } from "@/lib/consent";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    } catch {}
    setVisible(!stored);
    const reopen = () => setVisible(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!visible) return null;

  const pick = (choice: ConsentChoice) => {
    applyConsent(choice);
    setVisible(false);
  };

  return (
    <section
      role="region"
      aria-label="Aviso de cookies"
      className="fixed bottom-0 inset-x-0 z-[9998] border-t border-border bg-surface-alt/95 backdrop-blur-sm shadow-[0_-8px_24px_rgba(0,0,0,0.08)]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center gap-4">
        <p className="text-sm leading-relaxed text-text-body flex-1">
          Usamos cookies técnicas necesarias para que la web funcione y, solo si lo aceptas, cookies
          de análisis de Google Analytics para saber qué contenidos interesan y mejorar la web.{" "}
          <Link href="/cookies" className="underline underline-offset-2 hover:text-accent">
            Política de cookies
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2.5">
          <button
            type="button"
            onClick={() => pick("denied")}
            className="rounded-full border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5 transition-colors"
          >
            Rechazar
          </button>
          <button
            type="button"
            onClick={() => pick("granted")}
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-light transition-colors"
          >
            Aceptar analítica
          </button>
        </div>
      </div>
    </section>
  );
}
