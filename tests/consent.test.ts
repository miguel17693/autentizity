import { describe, expect, it } from "vitest";
import { CONSENT_INLINE_SCRIPT, CONSENT_STORAGE_KEY, GA_MEASUREMENT_ID, GA_SCRIPT_SRC, resolveConsent } from "@/lib/consent";

function runInline(stored: string | null) {
  const commands: unknown[][] = [];
  const appended: { src: string; async: boolean }[] = [];
  const window = {
    dataLayer: undefined as unknown[] | undefined,
    gtag: undefined as ((...args: unknown[]) => void) | undefined,
  };
  const document = {
    querySelector: () => null,
    createElement: () => ({ src: "", async: false }),
    head: { appendChild: (el: { src: string; async: boolean }) => void appended.push(el) },
  };
  const localStorage = { getItem: (key: string) => (key === CONSENT_STORAGE_KEY ? stored : null) };
  new Function("window", "document", "localStorage", CONSENT_INLINE_SCRIPT)(window, document, localStorage);
  for (const entry of window.dataLayer ?? []) {
    if (typeof entry === "object" && entry !== null) commands.push(Array.from(entry as ArrayLike<unknown>));
  }
  return { commands, appended };
}

describe("resolveConsent", () => {
  it("only grants with an explicit granted value", () => {
    expect(resolveConsent("granted")).toBe("granted");
    expect(resolveConsent("denied")).toBe("denied");
    expect(resolveConsent(null)).toBe("denied");
    expect(resolveConsent("otro")).toBe("denied");
  });
});

describe("CONSENT_INLINE_SCRIPT", () => {
  it("registers denied defaults and loads nothing without a stored decision", () => {
    const { commands, appended } = runInline(null);
    const defaults = commands.find((c) => c[0] === "consent" && c[1] === "default");
    expect(defaults?.[2]).toEqual({
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    });
    expect(appended).toEqual([]);
    expect(commands.some((c) => c[0] === "config")).toBe(false);
  });

  it("loads gtag and configures the property when consent was granted", () => {
    const { commands, appended } = runInline("granted");
    expect(appended).toHaveLength(1);
    expect(appended[0].src).toBe(GA_SCRIPT_SRC);
    expect(appended[0].async).toBe(true);
    expect(commands).toContainEqual(["consent", "update", { analytics_storage: "granted" }]);
    expect(commands).toContainEqual(["config", GA_MEASUREMENT_ID]);
  });

  it("stays inert when the stored decision is rejected", () => {
    const { commands, appended } = runInline("denied");
    expect(appended).toEqual([]);
    expect(commands.some((c) => c[0] === "update")).toBe(false);
    expect(commands.some((c) => c[0] === "config")).toBe(false);
  });
});
