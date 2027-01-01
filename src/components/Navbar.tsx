"use client";

import React, { startTransition, useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useParams } from "next/navigation";
import WhatsAppButton from "@/components/WhatsAppButton";

const focusStyle = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400";

export const Navbar: React.FC = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [optimisticLang, setOptimisticLang] = useState<string | null>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    const { t, i18n } = useTranslation("navbarTranslation");
    const params = useParams();
    const router = useRouter();
    const pathname = usePathname() ?? "/";
    const currentLang = params?.lang ? (Array.isArray(params.lang) ? params.lang[0] : params.lang) : "sv";
    const visibleLang = optimisticLang ?? currentLang;
    const currentPath = pathname.replace(/\/+$/, "");
    const isHome = currentPath === "" || currentPath === `/${currentLang}`;
    const compact = isScrolled || !isHome;
    const solid = compact || isMenuOpen;

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 24);
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        setOptimisticLang(null);
    }, [currentLang]);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!isMenuOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const desktop = window.matchMedia("(min-width: 1280px)");
        const handleResize = () => {
            if (desktop.matches) setIsMenuOpen(false);
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
                menuButtonRef.current?.focus();
            }
        };
        desktop.addEventListener("change", handleResize);
        document.addEventListener("keydown", handleKeyDown);
        handleResize();
        return () => {
            document.body.style.overflow = previousOverflow;
            desktop.removeEventListener("change", handleResize);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isMenuOpen]);

    const handleLanguageChange = () => {
        const newLang = visibleLang === "sv" ? "en" : "sv";
        const segments = pathname.split("/");
        if (segments[1] === currentLang) segments[1] = newLang;
        setOptimisticLang(newLang);
        i18n.changeLanguage(newLang);
        startTransition(() => {
            router.replace(segments.join("/") || `/${newLang}`, { scroll: false });
        });
        setIsMenuOpen(false);
    };

    const navLinks = [
        { name: t("nav.schedule"), href: "/#schedule" },
        { name: t("nav.openHouse"), href: "/openhouse" },
        { name: t("nav.prices"), href: "/#prices" },
        { name: t("nav.giftCard"), href: "/gift-card" },
        { name: t("nav.events"), href: "/#events" },
        { name: t("nav.instructors"), href: "/instructors" },
        { name: t("nav.faq"), href: "/FAQpage" },
    ];
    const isActive = (href: string) => !href.includes("#") && currentPath === `/${currentLang}${href}`;
    const bookingHref = `/${visibleLang}/courses`;
    const bookingStyle = `fuego-button fuego-button-primary fuego-button-compact px-5 text-[15px]`;

    return (
        <>
            {isMenuOpen && (
                <button
                    type="button"
                    tabIndex={-1}
                    aria-label={t("closeMenu")}
                    onClick={() => setIsMenuOpen(false)}
                    className="fixed inset-0 z-[4999] bg-black/60 backdrop-blur-sm xl:hidden"
                />
            )}
            <header
                className={`fixed inset-x-0 top-0 z-[5000] border-b transition-[background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none ${solid
                    ? "border-white/10 bg-[#151515]/95 shadow-[0_8px_28px_rgba(0,0,0,0.22)] backdrop-blur-lg"
                    : "border-transparent bg-black/20 backdrop-blur-[2px]"
                }`}
            >
                <div className={`mx-auto flex max-w-[1536px] items-center justify-between gap-2 px-3 transition-[height] duration-300 motion-reduce:transition-none sm:gap-6 sm:px-7 lg:px-9 ${compact ? "h-16 xl:h-[72px]" : "h-16 sm:h-[76px] xl:h-[88px]"}`}>
                    <Link
                        href={`/${visibleLang}`}
                        onClick={() => setIsMenuOpen(false)}
                        aria-label={`Fuego Dance School – ${t("nav.home")}`}
                        className={`flex shrink-0 items-center gap-1.5 rounded-lg sm:gap-2.5 ${focusStyle}`}
                    >
                        <span className="relative h-9 w-9 shrink-0 overflow-hidden sm:h-12 sm:w-12">
                            <Image
                                src="/img/Navbar/FuegoLogoimg.png"
                                alt=""
                                width={96}
                                height={120}
                                sizes="(max-width: 639px) 72px, 96px"
                                priority
                                className="absolute left-1/2 top-1/2 h-[90px] w-[72px] max-w-none -translate-x-1/2 -translate-y-1/2 object-contain sm:h-[120px] sm:w-24"
                            />
                        </span>
                        <span className="flex flex-col leading-none">
                            <span className="font-playfair text-[21px] font-bold uppercase tracking-tight text-orange-500 sm:text-[25px]">Fuego</span>
                            <span className="mt-1 whitespace-nowrap font-playfair text-[10px] italic tracking-[0.18em] text-orange-300 sm:text-[11px]">Dance School</span>
                        </span>
                    </Link>

                    <nav aria-label={t("mainNavigation")} className="hidden min-w-0 items-center justify-center gap-5 xl:flex 2xl:gap-7">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={`/${visibleLang}${link.href}`}
                                aria-current={isActive(link.href) ? "page" : undefined}
                                className={`group relative whitespace-nowrap rounded-sm py-2 text-[15px] font-semibold tracking-[0.02em] 2xl:text-base transition-colors hover:text-orange-500 ${focusStyle} ${isActive(link.href) ? "text-orange-500" : "text-white/85"}`}
                            >
                                {link.name}
                                <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-px origin-left bg-orange-500 transition-transform duration-200 motion-reduce:transition-none ${isActive(link.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"}`} />
                            </Link>
                        ))}
                    </nav>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3 xl:gap-4">
                        <Link href={bookingHref} aria-current={isActive("/courses") ? "page" : undefined} className={`${bookingStyle} hidden whitespace-nowrap xl:inline-flex`}>
                            {t("bookCourse")} <ArrowRight aria-hidden="true" size={16} />
                        </Link>
                        <Link href={bookingHref} aria-label={t("bookCourse")} aria-current={isActive("/courses") ? "page" : undefined} onClick={() => setIsMenuOpen(false)} className="fuego-button fuego-button-primary fuego-button-compact whitespace-nowrap px-3 xl:hidden">
                            <span className="sm:hidden">{t("bookShort")}</span><span className="hidden sm:inline">{t("bookCourse")}</span>
                        </Link>
                        <WhatsAppButton placement="mobile-header" />
                        <button
                            type="button"
                            onClick={handleLanguageChange}
                            aria-label={t("switchLanguage")}
                            className={`fuego-icon-button fuego-button-secondary hidden text-sm tracking-wider sm:inline-flex`}
                        >
                            {visibleLang === "sv" ? "EN" : "SV"}
                        </button>
                        <button
                            ref={menuButtonRef}
                            type="button"
                            aria-label={isMenuOpen ? t("closeMenu") : t("openMenu")}
                            aria-expanded={isMenuOpen}
                            aria-controls="mobile-site-navigation"
                            onClick={() => setIsMenuOpen((open) => !open)}
                            className={`fuego-icon-button fuego-button-secondary xl:hidden`}
                        >
                            {isMenuOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
                        </button>
                    </div>
                </div>

                <nav
                    id="mobile-site-navigation"
                    aria-label={t("mobileNavigation")}
                    aria-hidden={!isMenuOpen}
                    className={`absolute inset-x-0 top-full overflow-y-auto overscroll-contain border-b border-white/10 bg-[#151515] shadow-2xl transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none xl:hidden ${compact ? "max-h-[calc(100dvh-64px)]" : "max-h-[calc(100dvh-64px)] sm:max-h-[calc(100dvh-76px)]"} ${isMenuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 pointer-events-none opacity-0"}`}
                >
                    <div className="mx-auto max-w-lg px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 sm:pt-5">
                        <Link href={bookingHref} aria-current={isActive("/courses") ? "page" : undefined} onClick={() => setIsMenuOpen(false)} className={`${bookingStyle} mb-4 hidden w-full justify-between px-5 py-3 sm:inline-flex`}>
                            {t("bookCourse")} <ArrowRight aria-hidden="true" size={18} />
                        </Link>
                        <div className="divide-y divide-white/10">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={`/${visibleLang}${link.href}`}
                                    onClick={() => setIsMenuOpen(false)}
                                    aria-current={isActive(link.href) ? "page" : undefined}
                                    className={`group flex min-h-12 items-center justify-between gap-4 py-3 text-base font-semibold sm:py-3.5 sm:text-lg transition-colors hover:text-orange-500 ${focusStyle} ${isActive(link.href) ? "text-orange-500" : "text-white/90"}`}
                                >
                                    {link.name}
                                    <ArrowRight aria-hidden="true" size={16} className="shrink-0 text-white/35 transition-colors group-hover:text-orange-500" />
                                </Link>
                            ))}
                        </div>
                        <div className="mt-4 min-[360px]:hidden">
                            <WhatsAppButton placement="mobile-menu" />
                        </div>
                        <button type="button" onClick={handleLanguageChange} className="fuego-button fuego-button-secondary mt-4 w-full sm:hidden">
                            {t("switchLanguage")}
                        </button>
                    </div>
                </nav>
            </header>
        </>
    );
};

export default Navbar;
