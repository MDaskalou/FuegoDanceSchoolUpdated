"use client";

import { useState } from "react";
import Image from "next/image";
import MarqueeMotion from "@/components/MarqueeMotion";

export interface PartnerOffer {
    name: string;
    category: string;
    offer: string;
    code?: string;
    href?: string;
    logo?: string;
    logoSurface?: "dark" | "light";
    showName?: boolean;
}

interface PartnersCarouselProps {
    partners: PartnerOffer[];
    labels: {
        copy: string;
        copied: string;
        visit: string;
        code: string;
        previous: string;
        next: string;
        goTo: string;
    };
}

function PartnerCard({
    partner,
    labels,
    isCopy = false,
}: {
    partner: PartnerOffer;
    labels: PartnersCarouselProps["labels"];
    isCopy?: boolean;
}) {
    const [copied, setCopied] = useState(false);

    const copyCode = async () => {
        if (!partner.code) return;

        try {
            await navigator.clipboard.writeText(partner.code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
        } catch {
            setCopied(false);
        }
    };

    const logo = partner.logo ? (
        <div className={`relative mb-5 h-36 overflow-hidden rounded-xl ${partner.logoSurface === "light" ? "bg-white" : "bg-black"}`}>
            <Image
                src={partner.logo}
                alt={partner.name}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 80vw, 320px"
            />
        </div>
    ) : null;

    return (
        <article className="flex h-full flex-col rounded-[1.5rem] border border-white/10 bg-[#1c1c1c] p-6">
            {logo}
            <p className="w-fit rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-orange-300">
                {partner.category}
            </p>
            {(!partner.logo || partner.showName) && (
                <h3 className="fuego-title-card mt-4">{partner.name}</h3>
            )}
            <p className={`${partner.logo ? "mt-4" : "mt-2"} flex-1 text-sm leading-relaxed text-gray-400`}>{partner.offer}</p>

            {partner.code && (
                <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-dashed border-orange-500/40 bg-orange-500/10 px-4 py-3">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">
                            {labels.code}
                        </p>
                        <p className="mt-1 truncate text-base font-semibold tracking-[0.18em] text-white">
                            {partner.code}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={copyCode}
                        tabIndex={isCopy ? -1 : undefined}
                        className="fuego-button fuego-button-secondary fuego-button-compact shrink-0 px-3"
                    >
                        {copied ? labels.copied : labels.copy}
                    </button>
                </div>
            )}

            {partner.href && (
                <a
                    href={partner.href}
                    tabIndex={isCopy ? -1 : undefined}
                    target={partner.href.startsWith("http") ? "_blank" : undefined}
                    rel={partner.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="mt-4 text-sm font-semibold text-orange-400 transition-colors hover:text-orange-300"
                >
                    {labels.visit}
                </a>
            )}
        </article>
    );
}

export default function PartnersCarousel({ partners, labels }: PartnersCarouselProps) {
    const loop = partners.length > 1 ? [...partners, ...partners] : partners;
    const duration = Math.max(partners.length, 1) * 12;

    return (
        <MarqueeMotion className="fuego-marquee group mt-10 snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-4 sm:overflow-hidden sm:pb-0">
            <div
                className="fuego-marquee-track flex w-max items-stretch sm:animate-scroll motion-reduce:animate-none group-hover:[animation-play-state:paused]"
                style={partners.length > 1 ? { animationDuration: `${duration}s` } : undefined}
            >
                {loop.map((partner, index) => (
                    <div
                        key={`${partner.name}-${index}`}
                        data-fuego-marquee-copy={index >= partners.length ? "" : undefined}
                        aria-hidden={index >= partners.length ? true : undefined}
                        className={`w-[280px] shrink-0 snap-start pr-8 sm:w-[340px] sm:pr-14 ${index >= partners.length ? "hidden sm:block" : ""}`}
                    >
                        <PartnerCard partner={partner} labels={labels} isCopy={index >= partners.length} />
                    </div>
                ))}
            </div>
        </MarqueeMotion>
    );
}
