const bannerPathPrefix = "/v0/b/courseportal-fb83a.firebasestorage.app/o/banners%2F";

// Only the identified Coursely Firebase banner directory may use the image proxy.
export const courselyBannerPattern = {
    protocol: "https",
    hostname: "firebasestorage.googleapis.com",
    port: "",
    pathname: `${bannerPathPrefix}*`,
};

/** @param {string | null} value */
export function isOptimizableCourselyBanner(value) {
    if (!value) return false;
    try {
        const url = new URL(value);
        const file = url.pathname.slice(bannerPathPrefix.length);
        return url.protocol === "https:"
            && url.hostname === courselyBannerPattern.hostname
            && url.port === ""
            && !url.username && !url.password
            && url.pathname.startsWith(bannerPathPrefix)
            && file.length > 0 && !file.includes("/");
    } catch {
        return false;
    }
}
