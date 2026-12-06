"use client";
import { useEffect } from "react";

export default function ConsentAnalytics({ gtmId, enabled }: { gtmId: string; enabled: boolean }) {
    useEffect(() => {
        const start = () => window.fuegoConsent?.start(gtmId, enabled);
        start();
        window.addEventListener("fuego-consent-change", start);
        return () => window.removeEventListener("fuego-consent-change", start);
    }, [gtmId, enabled]);
    return null;
}
