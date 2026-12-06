const FALLBACK_GTM_ID = "GTM-5MHP987L";

/** Public container ids only. Rejects anything that must not be interpolated into HTML. */
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/;

export function resolveGtmId(
    value: string | undefined = process.env.NEXT_PUBLIC_GTM_ID
): string {
    const trimmed = value?.trim() ?? "";
    return GTM_ID_PATTERN.test(trimmed) ? trimmed : FALLBACK_GTM_ID;
}

export const GTM_ID = resolveGtmId();

const configuredGa4Id = process.env.NEXT_PUBLIC_GA4_ID?.trim() ?? "";
const validConfiguredGa4Id = /^G-[A-Z0-9]+$/.test(configuredGa4Id);
export const GA4_ID = validConfiguredGa4Id ? configuredGa4Id : "G-50ZS3FYVBM";

// A custom container must declare its destination so withdrawal disables the right tag.
export const ANALYTICS_ENABLED = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "false" &&
    (GTM_ID === FALLBACK_GTM_ID || validConfiguredGa4Id);
