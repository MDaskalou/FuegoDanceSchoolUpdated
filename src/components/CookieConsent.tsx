"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";

export const OPEN_COOKIE_SETTINGS_EVENT = "open-cookie-settings";

export type CookiePreferences = {
    analytics: boolean;
    marketing: boolean;
};

export type ConsentLevel = "all" | "necessary" | "custom";

const CONSENT_KEY = "cookieConsent";
const PREFERENCES_KEY = "cookiePreferences";

const defaultPreferences: CookiePreferences = {
    analytics: false,
    marketing: false,
};

export function openCookieSettings() {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

const readStoredPreferences = (): CookiePreferences => {
    try {
        const raw = localStorage.getItem(PREFERENCES_KEY);
        if (!raw) return { ...defaultPreferences };
        const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
        return {
            analytics: parsed.analytics === true,
            marketing: parsed.marketing === true,
        };
    } catch {
        return { ...defaultPreferences };
    }
};

const preferencesFromLevel = (level: string | null): CookiePreferences => {
    if (level === "all") return { analytics: true, marketing: true };
    if (level === "necessary") return { analytics: false, marketing: false };
    if (level === "custom") return readStoredPreferences();
    return { ...defaultPreferences };
};

const updateGtm = (
    adState: "granted" | "denied",
    analyticsState: "granted" | "denied"
) => {
    const gtag =
        window.gtag ||
        function (...args: unknown[]) {
            (window.dataLayer = window.dataLayer || []).push(args);
        };

    gtag("consent", "update", {
        ad_storage: adState,
        analytics_storage: analyticsState,
        ad_user_data: adState,
        ad_personalization: adState,
        personalization_storage: analyticsState,
        functionality_storage: "granted",
        security_storage: "granted",
    });

    const dataLayer = (window.dataLayer = window.dataLayer || []);
    dataLayer.push({ event: "consent_update" });
};

const applyPreferencesToGtm = (preferences: CookiePreferences) => {
    updateGtm(
        preferences.marketing ? "granted" : "denied",
        preferences.analytics ? "granted" : "denied"
    );
};

const persistConsent = (level: ConsentLevel, preferences: CookiePreferences) => {
    localStorage.setItem(CONSENT_KEY, level);
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
};

export default function CookieConsent() {
    const { t, i18n } = useTranslation("cookieTranslation");
    const [isVisible, setIsVisible] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const [preferences, setPreferences] = useState<CookiePreferences>(defaultPreferences);
    const dialogRef = useRef<HTMLDivElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);

    const restoreConsent = useCallback(() => {
        const consent = localStorage.getItem(CONSENT_KEY);
        if (consent !== "all" && consent !== "necessary" && consent !== "custom") {
            return false;
        }

        const nextPreferences = preferencesFromLevel(consent);
        setPreferences(nextPreferences);
        if (!window.__fuegoConsentBootstrapped) {
            applyPreferencesToGtm(nextPreferences);
        }
        return true;
    }, []);

    const openSettings = useCallback(() => {
        const consent = localStorage.getItem(CONSENT_KEY) as ConsentLevel | null;
        const nextPreferences = consent
            ? preferencesFromLevel(consent)
            : { ...defaultPreferences };
        setPreferences(nextPreferences);
        setShowDetails(true);
        setIsVisible(true);
    }, []);

    useEffect(() => {
        if (restoreConsent()) return;

        const timer = setTimeout(() => setIsVisible(true), 0);
        return () => clearTimeout(timer);
    }, [restoreConsent]);

    useEffect(() => {
        const handler = () => openSettings();
        window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handler);
        return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handler);
    }, [openSettings]);

    useEffect(() => {
        if (!isVisible) return;
        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const handleTab = (event: KeyboardEvent) => {
            if (event.key !== "Tab" || !dialogRef.current) return;
            const controls = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled])"))
                .filter((element) => element.getClientRects().length > 0);
            if (controls.length === 0) { event.preventDefault(); return; }
            const index = controls.indexOf(document.activeElement as HTMLElement);
            if (index === -1 || (event.shiftKey && index === 0) || (!event.shiftKey && index === controls.length - 1)) {
                event.preventDefault();
                controls[event.shiftKey ? controls.length - 1 : 0].focus();
            }
        };
        document.addEventListener("keydown", handleTab);
        return () => {
            document.removeEventListener("keydown", handleTab);
            if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
        };
    }, [isVisible]);

    useEffect(() => {
        if (isVisible) headingRef.current?.focus({ preventScroll: true });
    }, [isVisible, showDetails]);

    const togglePreference = (key: keyof CookiePreferences) => {
        setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleAcceptAll = () => {
        const next = { analytics: true, marketing: true };
        applyPreferencesToGtm(next);
        persistConsent("all", next);
        setPreferences(next);
        setIsVisible(false);
        setShowDetails(false);
    };

    const handleAcceptNecessary = () => {
        const next = { analytics: false, marketing: false };
        applyPreferencesToGtm(next);
        persistConsent("necessary", next);
        setPreferences(next);
        setIsVisible(false);
        setShowDetails(false);
    };

    const handleSaveCustom = () => {
        applyPreferencesToGtm(preferences);
        persistConsent("custom", preferences);
        setIsVisible(false);
        setShowDetails(false);
    };

    const lang = i18n.language?.startsWith("en") ? "en" : "sv";

    if (!isVisible) return null;

    return (
        <>
            <div className="fixed inset-0 z-[9998] bg-black/80 backdrop-blur-sm" />

            <div className="fixed inset-0 z-[9999] flex items-end justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-4">
                <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="cookie-consent-heading" className="relative max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-orange-500/30 bg-[#262626] p-4 shadow-2xl sm:rounded-3xl sm:p-10">
                    <div className="mb-4 text-center sm:mb-6">
                        <h2 ref={headingRef} id="cookie-consent-heading" tabIndex={-1} className="mb-2 text-2xl font-bold text-white sm:text-3xl">
                            {showDetails ? t("customizeTitle") : t("consentTitle")}
                        </h2>
                        <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-orange-500" />
                    </div>

                    {!showDetails ? (
                        <>
                            <div className="mb-5 space-y-3 text-sm leading-relaxed sm:mb-8 sm:space-y-4 text-gray-300 sm:text-base">
                                <p>{t("consentDescription1")}</p>
                                <p>{t("consentDescription2")}</p>
                                <p className="mt-2 text-xs italic text-gray-400">
                                    {t("consentDescription3")}
                                </p>
                            </div>

                            <div className="mb-5 text-center sm:mb-8 sm:text-left">
                                <Link
                                    href={`/${lang}/privacy-policy/`}
                                    className="text-sm text-orange-400 underline transition-colors hover:text-orange-300"
                                >
                                    {t("policyLink")}
                                </Link>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
                                <button
                                    onClick={handleAcceptNecessary}
                                    className="fuego-button fuego-button-secondary flex-1 text-sm"
                                >
                                    {t("acceptNecessary")}
                                </button>

                                <button
                                    onClick={() => setShowDetails(true)}
                                    className="fuego-button fuego-button-outline flex-1 text-sm"
                                >
                                    {t("customize")}
                                </button>

                                <button
                                    onClick={handleAcceptAll}
                                    className="fuego-button fuego-button-primary flex-1 text-sm"
                                >
                                    {t("acceptAll")}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between rounded-xl border border-gray-700 bg-white/5 p-4">
                                    <div>
                                        <h3 className="text-sm font-bold text-white">
                                            {t("necessaryTitle")}
                                        </h3>
                                        <p className="text-xs text-gray-400">
                                            {t("necessaryDescription")}
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked
                                        aria-label={t("necessaryTitle")}
                                        disabled
                                        className="h-5 w-5 shrink-0 cursor-not-allowed accent-gray-500"
                                    />
                                </div>

                                <div
                                    className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-600 bg-white/5 p-4 transition-colors hover:border-orange-500/50"
                                    onClick={() => togglePreference("analytics")}
                                >
                                    <div>
                                        <h3 className="text-sm font-bold text-white">
                                            {t("analyticsTitle")}
                                        </h3>
                                        <p className="text-xs text-gray-400">
                                            {t("analyticsDescription")}
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={preferences.analytics}
                                        onClick={(event) => event.stopPropagation()} onChange={() => togglePreference("analytics")} aria-label={t("analyticsTitle")}
                                        className="h-5 w-5 shrink-0 cursor-pointer accent-orange-500"
                                    />
                                </div>

                                <div
                                    className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-600 bg-white/5 p-4 transition-colors hover:border-orange-500/50"
                                    onClick={() => togglePreference("marketing")}
                                >
                                    <div>
                                        <h3 className="text-sm font-bold text-white">
                                            {t("marketingTitle")}
                                        </h3>
                                        <p className="text-xs text-gray-400">
                                            {t("marketingDescription")}
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={preferences.marketing}
                                        onClick={(event) => event.stopPropagation()} onChange={() => togglePreference("marketing")} aria-label={t("marketingTitle")}
                                        className="h-5 w-5 shrink-0 cursor-pointer accent-orange-500"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 pt-4 sm:flex-row">
                                <button
                                    onClick={() => setShowDetails(false)}
                                    className="px-6 py-3 text-sm font-semibold text-gray-400 transition-colors hover:text-white"
                                >
                                    {t("back")}
                                </button>
                                <button
                                    onClick={handleSaveCustom}
                                    className="fuego-button fuego-button-primary flex-1 text-sm"
                                >
                                    {t("savePreferences")}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
