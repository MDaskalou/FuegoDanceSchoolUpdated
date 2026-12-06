import { CONSENT_CONFIG, installConsentRuntime, parseConsent } from "./consent.mjs";

// Local-only setup: no Google request until the consent gate explicitly starts GTM.
export const CONSENT_MODE_BOOTSTRAP = `(${installConsentRuntime.toString()})(window, ${JSON.stringify(CONSENT_CONFIG)}, ${parseConsent.toString()});`;

export function buildConsentBootstrap(measurementId) {
    const config = { ...CONSENT_CONFIG, measurementId };
    return `(${installConsentRuntime.toString()})(window, ${JSON.stringify(config)}, ${parseConsent.toString()});`;
}
