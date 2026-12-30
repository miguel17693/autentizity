/**
 * GA4 Consent Mode: analytics storage stays denied until the visitor accepts
 * the cookie banner. `CONSENT_INLINE_SCRIPT` runs in the public layout head so
 * the default is registered before any gtag command and the library is only
 * downloaded when "granted" was previously stored.
 */
export const GA_MEASUREMENT_ID = "G-W9RW65D64S";
export const CONSENT_STORAGE_KEY = "autentizity-cookie-consent";
export const CONSENT_OPEN_EVENT = "autentizity:consent-open";
export const GA_SCRIPT_SRC = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

export type ConsentChoice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function resolveConsent(stored: string | null): ConsentChoice {
  return stored === "granted" ? "granted" : "denied";
}

function ensureGtag(): void {
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      // gtag.js reads the arguments objects pushed into dataLayer
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
}

function loadGtagLibrary(): void {
  if (document.querySelector(`script[src="${GA_SCRIPT_SRC}"]`)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = GA_SCRIPT_SRC;
  document.head.appendChild(script);
}

export function loadAnalytics(): void {
  if (typeof window === "undefined") return;
  ensureGtag();
  loadGtagLibrary();
  window.gtag?.("js", new Date());
  window.gtag?.("config", GA_MEASUREMENT_ID);
}

function removeAnalyticsCookies(): void {
  document.cookie
    .split(";")
    .map((cookie) => cookie.trim().split("=")[0])
    .filter((name) => name === "_ga" || name.startsWith("_ga_") || name === "_gid")
    .forEach((name) => {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.autentizity.org`;
    });
}

export function applyConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {}
  ensureGtag();
  window.gtag?.("consent", "update", { analytics_storage: choice });
  if (choice === "granted") loadAnalytics();
  else removeAnalyticsCookies();
}

export const CONSENT_INLINE_SCRIPT = `(function(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied"});var choice=null;try{choice=localStorage.getItem(${JSON.stringify(
  CONSENT_STORAGE_KEY
)})}catch(e){}if(choice==="granted"){window.gtag("consent","update",{analytics_storage:"granted"});if(!document.querySelector('script[src="${GA_SCRIPT_SRC}"]')){var s=document.createElement("script");s.async=true;s.src="${GA_SCRIPT_SRC}";document.head.appendChild(s)}window.gtag("js",new Date());window.gtag("config",${JSON.stringify(
  GA_MEASUREMENT_ID
)})}})();`;
