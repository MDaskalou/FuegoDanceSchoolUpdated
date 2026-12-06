"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";

export const OPEN_COOKIE_SETTINGS_EVENT = "open-cookie-settings";
export function openCookieSettings() {
    if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

export default function CookieConsent() {
    const { t, i18n } = useTranslation("cookieTranslation");
    const [visible, setVisible] = useState(false);
    const [details, setDetails] = useState(false);
    const [analytics, setAnalytics] = useState(false);
    const [error, setError] = useState(false);
    const dialog = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const sync = () => {
            const choice = window.fuegoConsent?.read();
            setAnalytics(choice?.analytics === true);
            if (!choice) setVisible(true);
        };
        const open = () => { sync(); setDetails(true); setError(false); setVisible(true); };
        sync();
        window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
        window.addEventListener("fuego-consent-change", sync);
        return () => {
            window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
            window.removeEventListener("fuego-consent-change", sync);
        };
    }, []);

    useEffect(() => {
        if (!visible) return;
        const previous = document.activeElement as HTMLElement | null;
        const oldOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.current?.focus();
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape" && window.fuegoConsent?.read()) {
                setVisible(false); return;
            }
            if (event.key !== "Tab") return;
            const controls = dialog.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input:not([disabled])");
            if (!controls?.length) return;
            const first = controls[0]; const last = controls[controls.length - 1];
            if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
                event.preventDefault(); last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) {
                event.preventDefault(); first.focus();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = oldOverflow;
            document.removeEventListener("keydown", onKey);
            if (previous?.isConnected) previous.focus();
        };
    }, [visible]);

    const save = (allow: boolean) => {
        if (!window.fuegoConsent?.save(allow)) { setError(true); return; }
        setVisible(false); setDetails(false); setError(false);
    };
    if (!visible) return null;
    const lang = i18n.language?.startsWith("en") ? "en" : "sv";
    const button = "flex-1 rounded-full border-2 border-orange-500 px-5 py-3 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
            <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="cookie-title" aria-describedby="cookie-description" tabIndex={-1}
                className="my-auto max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-orange-500/30 bg-[#262626] p-6 text-white shadow-2xl sm:p-10">
                <h2 id="cookie-title" className="mb-5 text-center text-2xl font-bold">{t(details ? "customizeTitle" : "consentTitle")}</h2>
                <div id="cookie-description" className="space-y-3 text-sm leading-relaxed text-gray-200">
                    <p>{t("consentDescription1")}</p>
                    <p>{t("consentDescription2")}</p>
                    <p>{t("consentDescription3")}</p>
                    <p>{t("choiceLifetime")}</p>
                </div>
                <Link href={`/${lang}/privacy-policy/`} onClick={() => setVisible(false)} className="my-5 inline-block text-sm text-orange-300 underline">{t("policyLink")}</Link>
                {details && (
                    <div className="mb-6 space-y-3">
                        <div className="rounded-xl border border-gray-600 p-4">
                            <h3 className="font-bold">{t("necessaryTitle")}</h3>
                            <p className="text-sm text-gray-300">{t("necessaryDescription")}</p>
                        </div>
                        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-500 p-4">
                            <span><span className="block font-bold">{t("analyticsTitle")}</span><span className="block text-sm text-gray-300">{t("analyticsDescription")}</span></span>
                            <input type="checkbox" checked={analytics} onChange={event => setAnalytics(event.target.checked)} className="h-5 w-5 shrink-0 accent-orange-500" />
                        </label>
                        <p className="text-sm text-gray-300">{t("withdrawNotice")}</p>
                    </div>
                )}
                {error && <p role="alert" className="mb-4 text-sm text-red-300">{t("storageError")}</p>}
                <div className="flex flex-col gap-3 sm:flex-row">
                    <button className={button} onClick={() => save(false)}>{t("acceptNecessary")}</button>
                    {details ? (
                        <button className={`${button} bg-orange-600`} onClick={() => save(analytics)}>{t("savePreferences")}</button>
                    ) : (
                        <>
                            <button className={button} onClick={() => setDetails(true)}>{t("customize")}</button>
                            <button className={`${button} bg-orange-600`} onClick={() => save(true)}>{t("acceptAll")}</button>
                        </>
                    )}
                </div>
                {window.fuegoConsent?.read() && <button className="mt-4 text-sm text-gray-200 underline" onClick={() => setVisible(false)}>{t("closeWithoutSaving")}</button>}
            </div>
        </div>
    );
}
