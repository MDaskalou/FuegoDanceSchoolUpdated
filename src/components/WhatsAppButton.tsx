"use client";

import { FaWhatsapp } from "react-icons/fa";
import { useTranslation } from "react-i18next";

/** School WhatsApp number (intl, no +). Override with NEXT_PUBLIC_WHATSAPP_NUMBER. */
const DEFAULT_WHATSAPP_NUMBER = "46739598665";

type Props = {
    /** Phone in international format without +, spaces, or leading 0, e.g. "46739598665" */
    phone?: string;
    /** Prefills the WhatsApp chat composer */
    message?: string;
    /** Accessible label / hover tooltip */
    label?: string;
    placement?: "floating" | "mobile-header" | "mobile-menu";
};

export default function WhatsAppButton({
    phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER,
    message,
    label,
    placement = "floating",
}: Props) {
    const { t } = useTranslation("footerTranslation");

    if (!phone) return null;

    const resolvedLabel = label ?? t("whatsappLabel", { defaultValue: "Chatta med oss" });
    const resolvedMessage =
        message ??
        t("whatsappMessage", {
            defaultValue: "Hej Fuego Dance School! Jag har en fråga om era kurser.",
        });

    const href = `https://wa.me/${phone}?text=${encodeURIComponent(resolvedMessage)}`;

    if (placement !== "floating") {
        const inHeader = placement === "mobile-header";
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp – ${resolvedLabel}`}
                className={inHeader
                    ? "hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#25D366]/35 bg-[#25D366]/10 text-[#25D366] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 min-[360px]:inline-flex sm:hidden"
                    : "flex min-h-12 items-center gap-3 rounded-xl border border-[#25D366]/35 bg-[#25D366]/10 px-4 py-3 font-semibold text-[#25D366] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 min-[360px]:hidden"}
            >
                <FaWhatsapp className="h-6 w-6 shrink-0" aria-hidden="true" />
                {!inHeader && <span>WhatsApp – {resolvedLabel}</span>}
            </a>
        );
    }

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={resolvedLabel}
            className="group fixed bottom-32 right-6 z-50 hidden items-center gap-2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-300 sm:flex"
        >
            <span className="pointer-events-none hidden rounded-full border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-sm font-medium text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline-block">
                {resolvedLabel}
            </span>

            <span className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-200 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]">
                <FaWhatsapp className="relative h-7 w-7 sm:h-8 sm:w-8" aria-hidden />
            </span>
        </a>
    );
}
