export const CONSENT_CONFIG = {
    key: "fuegoConsentV2", version: 2, policy: "2026-12-statistics",
    choiceLifetimeMs: 180 * 86400000,
    cookieLifetimeSeconds: 60 * 86400,
    measurementId: "G-50ZS3FYVBM",
};

export function parseConsent(raw, now = Date.now(), config = CONSENT_CONFIG) {
    try {
        const value = JSON.parse(raw || "null");
        if (!value || value.version !== config.version || value.policy !== config.policy ||
            typeof value.analytics !== "boolean" || !Number.isFinite(value.savedAt) ||
            !Number.isFinite(value.expiresAt) || value.savedAt > now ||
            value.expiresAt <= now || value.expiresAt <= value.savedAt ||
            value.expiresAt - value.savedAt > config.choiceLifetimeMs) return null;
        return value;
    } catch { return null; }
}

// Self-contained: this exact function also runs before hydration.
export function installConsentRuntime(win, config, parse) {
    if (win.fuegoConsent) return;
    const doc = win.document;
    let active = false;
    let started = false;
    let expiryTimer;
    let record = null;
    let blockedInMemory = false;
    const denialKey = config.key + "Denied";
    const optOutKey = "ga-disable-" + config.measurementId;
    const signal = () => win.dispatchEvent(new win.Event("fuego-consent-change"));
    win.dataLayer = win.dataLayer || [];
    win.gtag = win.gtag || function () { win.dataLayer.push(arguments); };

    function state(analytics) {
        return { analytics_storage: analytics ? "granted" : "denied",
            ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
            personalization_storage: "denied", functionality_storage: "granted", security_storage: "granted" };
    }
    function read() {
        if (blockedInMemory) return null;
        try {
            if (win.sessionStorage.getItem(denialKey) === "1") return null;
            return parse(win.localStorage.getItem(config.key), Date.now(), config);
        } catch { return null; }
    }
    function clearCookies() {
        const names = doc.cookie.split(";").map(part => part.trim().split("=")[0]).filter(name => /^_ga(?:_|$)/.test(name));
        const host = win.location.hostname;
        const domains = [""];
        const labels = host.split(".");
        for (let i = 0; i < labels.length - 1; i++) {
            const domain = labels.slice(i).join("."); domains.push(domain, "." + domain);
        }
        if (host === "localhost") domains.push(host);
        const paths = new Set(["/"]);
        let path = "";
        for (const segment of win.location.pathname.split("/").filter(Boolean)) {
            path += "/" + segment; paths.add(path); paths.add(path + "/");
        }
        for (const name of names) for (const domain of domains) for (const cookiePath of paths) {
            doc.cookie = name + "=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=" + cookiePath +
                (domain ? "; domain=" + domain : "") + "; SameSite=Lax";
        }
    }
    function stop(reload) {
        // Denied alone permits cookieless pings. Opt out before any further commands.
        win[optOutKey] = true;
        active = false;
        win.clearTimeout(expiryTimer);
        clearCookies();
        if (reload && started) win.location.reload();
    }
    function apply() {
        const wasActive = active;
        record = read();
        if (!record?.analytics) { stop(wasActive); return; }
        win.clearTimeout(expiryTimer);
        expiryTimer = win.setTimeout(() => refresh(), Math.min(record.expiresAt - Date.now(), 2147483647));
        if (!active) {
            active = true;
            win[optOutKey] = false;
            win.gtag("consent", "update", state(true));
        }
    }
    function refresh() { apply(); }
    function save(analytics) {
        const wasActive = active;
        if (!analytics) { win[optOutKey] = true; active = false; clearCookies(); }
        const now = Date.now();
        const next = { version: config.version, policy: config.policy, analytics,
            savedAt: now, expiresAt: now + config.choiceLifetimeMs };
        try {
            win.localStorage.setItem(config.key, JSON.stringify(next));
            if (win.localStorage.getItem(config.key) !== JSON.stringify(next)) throw new Error("storage");
            win.sessionStorage.removeItem(denialKey);
            win.localStorage.removeItem("cookieConsent");
            win.localStorage.removeItem("cookiePreferences");
            blockedInMemory = false;
        } catch {
            blockedInMemory = true;
            let guarded = false;
            try { win.localStorage.removeItem(config.key); guarded = win.localStorage.getItem(config.key) === null; } catch {}
            try { win.sessionStorage.setItem(denialKey, "1"); guarded = true; } catch {}
            record = null;
            stop(false);
            signal();
            // Never reload into an old approval if both stores are inaccessible.
            if (wasActive && guarded) win.location.reload();
            return false;
        }
        record = next;
        if (!analytics) { stop(wasActive); signal(); }
        else { apply(); signal(); }
        return true;
    }
    function start(gtmId, enabled = true) {
        refresh();
        if (!enabled || !active || started || !/^GTM-[A-Z0-9]+$/.test(gtmId)) return;
        started = true;
        // Drop interactions queued before permission rather than replaying them.
        win.dataLayer = win.dataLayer.filter(entry => entry && entry[0] === "consent");
        win.gtag("set", { cookie_expires: config.cookieLifetimeSeconds, cookie_update: false,
            allow_google_signals: false, allow_ad_personalization_signals: false });
        win.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        const script = doc.createElement("script");
        script.id = "fuego-gtm"; script.async = true;
        script.src = "https://www.googletagmanager.com/gtm.js?id=" + gtmId;
        doc.head.appendChild(script);
    }
    win[optOutKey] = true;
    win.gtag("consent", "default", state(false));
    win.fuegoConsent = { read: () => record, allowed: () => active && read()?.analytics === true,
        save, refresh, start };
    win.addEventListener("storage", event => {
        if (event.key === config.key || event.key === null) { refresh(); signal(); }
    });
    win.addEventListener("pageshow", () => { refresh(); signal(); });
    doc.addEventListener("visibilitychange", () => { refresh(); signal(); });
    apply();
}
