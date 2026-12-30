"use client";

import { applyConsent, CONSENT_OPEN_EVENT, CONSENT_STORAGE_KEY } from "@/lib/consent";

export default function CookiePreferencesButton() {
  const reopen = () => {
    applyConsent("denied");
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {}
    window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
  };

  return (
    <div className="bg-surface pb-14 sm:pb-16 lg:pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
        <button
          type="button"
          onClick={reopen}
          className="rounded-full border border-primary/30 px-5 py-2.5 text-sm font-medium text-primary hover:bg-primary hover:text-white transition-colors"
        >
          Cambiar mis preferencias de cookies
        </button>
      </div>
    </div>
  );
}
