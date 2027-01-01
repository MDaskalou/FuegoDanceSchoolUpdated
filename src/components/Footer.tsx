"use client";

import React, { FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import Image from 'next/image';
import { FaMapMarkerAlt, FaEnvelope, FaInstagram, FaFacebook, FaPhone } from 'react-icons/fa';
import { openCookieSettings } from '@/components/CookieConsent';

export const Footer = () => {
    const { t, i18n } = useTranslation("footerTranslation");
    const currentLang = (i18n.language || "sv").startsWith("en") ? "en" : "sv";
    const currentYear = new Date().getFullYear();
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

    const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setStatus("loading");

        try {
            const response = await fetch("/api/newsletter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email,
                    language: currentLang,
                    source: "footer",
                }),
            });

            if (!response.ok) {
                throw new Error("Newsletter signup failed");
            }

            setEmail("");
            setStatus("success");
        } catch {
            setStatus("error");
        }
    };

    // Uppdaterade länkar för att matcha din sajtstruktur
    const quickLinks: { href: string; label: string; external?: boolean }[] = [
        { href: `/`, label: t('nav.home', { defaultValue: 'Hem' }) },
        { href: `/#schedule`, label: t('nav.schedule', { defaultValue: 'Schema' }) }, // Antar ankarlänk på startsidan
        { href: `/courses`, label: t('nav.courses', { defaultValue: 'Kurser' }) },
        { href: `/#prices`, label: t('nav.prices', { defaultValue: 'Priser' }) }, // Antar ankarlänk på startsidan
        {
            href: `/gift-card`,
            label: t('nav.giftCard', { defaultValue: currentLang === "en" ? "Gift card" : "Presentkort" }),
        },
        { href: `/instructors`, label: t('nav.instructors', { defaultValue: 'Instruktörer' }) },
        { href: `/FAQpage`, label: t('nav.faq', { defaultValue: 'FAQ' }) },
    ];

    return (
        <footer className="bg-fuego-surface-deep text-gray-400 border-t border-white/10 pt-10 pb-8 sm:pt-16">
            <div className="container mx-auto max-w-7xl px-4">

                <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.8fr)_minmax(0,1.15fr)_minmax(0,1.3fr)] lg:gap-8 lg:pb-12">

                    {/* Kolumn 1: Logotyp & Intro */}
                    <div className="space-y-4">
                        <Link href={`/${currentLang}`} className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400">
                            <Image src="/icon.png" alt="" width={42} height={42} className="shrink-0 rounded-lg" />
                            <span className="font-serif text-xl font-bold leading-tight text-white">{t('footerTitle', { defaultValue: 'Fuego Dance School' })}</span>
                        </Link>
                        <p className="text-sm">
                            {t('footerMotto', { defaultValue: 'Din plats för Bachata, gemenskap och utveckling.' })}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                            {/* Sociala medier */}
                            <a href="https://www.instagram.com/fuegodanceschool/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="fuego-icon-button fuego-button-secondary">
                                <FaInstagram className="h-5 w-5" />
                            </a>
                            <a href="https://www.facebook.com/fuegodschool" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="fuego-icon-button fuego-button-secondary">
                                <FaFacebook className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    {/* Kolumn 2: Snabbnavigering */}
                    <nav aria-label={t("navLinksTitle")} className="min-w-0">
                        <h2 className="mb-4 text-base font-bold text-white">
                            {t('navLinksTitle', { defaultValue: 'Snabbnavigering' })}
                        </h2>
                        <ul className="grid grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-1">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    {link.external ? (
                                        <a
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex min-h-8 items-center rounded-sm text-sm transition-colors hover:text-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400"
                                        >
                                            {link.label}
                                        </a>
                                    ) : (
                                        <Link
                                            href={link.href.startsWith('/#') || link.href === '/' ? `/${currentLang}${link.href === '/' ? '' : link.href}` : `/${currentLang}${link.href}`}
                                            className="inline-flex min-h-8 items-center rounded-sm text-sm transition-colors hover:text-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400"
                                        >
                                            {link.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Kolumn 3: Kontaktinformation */}
                    <div className="min-w-0">
                        <h2 className="mb-4 text-base font-bold text-white">
                            {t('contactInfoTitle', { defaultValue: 'Kontakt & Studio' })}
                        </h2>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start">
                                <FaMapMarkerAlt className="w-4 h-4 mr-3 flex-shrink-0 text-orange-500" />
                                <div>
                                    {t('address', { defaultValue: 'Doktor Westrings Gata 14D' })}<br/>
                                    {t('city', { defaultValue: '413 24 Göteborg' })}
                                </div>
                            </li>
                            <li className="flex items-center">
                                <FaEnvelope className="w-4 h-4 mr-3 flex-shrink-0 text-orange-500" />
                                <a href="mailto:info@fuegodanceschool.se" className="min-w-0 break-all rounded-sm transition-colors hover:text-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400">
                                    {t('email', { defaultValue: 'info@fuegodanceschool.se' })}
                                </a>
                            </li>
                            <li className="flex items-center">
                                <FaPhone className="w-4 h-4 mr-3 flex-shrink-0 text-orange-500" />
                                <a href="tel:+46739598665" className="rounded-sm transition-colors hover:text-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400">
                                    {t('phone', { defaultValue: '+46 73 959 86 65' })}
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Kolumn 4: Bli en del av familjen (CTA) */}
                    <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                        <h2 className="mb-3 text-base font-bold text-white">
                            {t('familyCtaTitle', { defaultValue: 'Bli en del av familjen' })}
                        </h2>
                        <p className="text-sm">
                            {t('familyCtaText', { defaultValue: 'Prenumerera på vårt nyhetsbrev för att få uppdateringar om nya kurser och sociala events.' })}
                        </p>
                        <form onSubmit={handleSubscribe} className="mt-4 space-y-3">
                            <label htmlFor="newsletter-email" className="sr-only">
                                {t('newsletterEmailLabel', { defaultValue: 'E-postadress' })}
                            </label>
                            <div className="flex flex-col gap-2">
                                <input
                                    id="newsletter-email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder={t('newsletterEmailPlaceholder', { defaultValue: 'Din e-postadress' })}
                                    autoComplete="email"
                                    className="min-h-11 w-full min-w-0 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-base text-white placeholder:text-gray-400 outline-none transition-colors focus:border-orange-500 sm:text-sm"
                                />
                                <button
                                    type="submit"
                                    disabled={status === "loading"}
                                    className="fuego-button fuego-button-primary fuego-button-compact w-full"
                                >
                                    {status === "loading"
                                        ? t('subscribeLoading', { defaultValue: 'Skickar...' })
                                        : t('subscribeButton', { defaultValue: 'Prenumerera' })}
                                </button>
                            </div>
                            <p className="text-xs text-gray-400">
                                {t('newsletterConsent', { defaultValue: 'Du kan avregistrera dig när som helst.' })}
                            </p>
                            {status === "success" && (
                                <p role="status" className="text-sm font-medium text-green-400">
                                    {t('subscribeSuccess', { defaultValue: 'Tack! Du är nu med på listan.' })}
                                </p>
                            )}
                            {status === "error" && (
                                <p role="alert" className="text-sm font-medium text-red-400">
                                    {t('subscribeError', { defaultValue: 'Något gick fel. Försök igen om en stund.' })}
                                </p>
                            )}
                        </form>
                    </div>

                </div>

                {/* Copyright + legal links */}
                <div className="flex flex-col items-center gap-3 pt-6 text-center text-sm text-gray-400 sm:text-left sm:flex-row sm:justify-between">
                    <p>
                        {t('copyright', { year: currentYear, defaultValue: `© ${currentYear} Fuego Dance School. All rights reserved.` })}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                        <Link
                            href={`/${currentLang}/privacy-policy/`}
                            className="inline-flex min-h-8 items-center rounded-sm transition-colors hover:text-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400"
                        >
                            {t('privacyPolicy', { defaultValue: 'Integritetspolicy' })}
                        </Link>
                        <button
                            type="button"
                            onClick={() => openCookieSettings()}
                            className="inline-flex min-h-8 items-center rounded-sm transition-colors hover:text-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400"
                        >
                            {t('cookieSettings', { defaultValue: 'Cookie-inställningar' })}
                        </button>
                    </div>
                </div>

            </div>
        </footer>
    );
};
