"use client";

import { useTranslation } from "react-i18next";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import heroMainImage from "../../public/img/Hero/HeroMain.jpg";
import heroImage9 from "../../public/img/Hero/Heroimg9.jpg";
import heroImage11 from "../../public/img/Hero/Heroimg11.jpg";

const heroImages = [heroMainImage, heroImage9, heroImage11];

export const Hero = () => {
    const { t, i18n } = useTranslation("heroTranslation");
    const currentLang = (i18n.language || "sv").startsWith("en") ? "en" : "sv";
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    useEffect(() => {
        // Keep the first photo stable on phones and when reduced motion is preferred.
        const animate = window.matchMedia("(min-width: 640px) and (prefers-reduced-motion: no-preference)");
        let interval: number | undefined;

        const updateAnimation = () => {
            window.clearInterval(interval);
            if (animate.matches) {
                interval = window.setInterval(() => {
                    setActiveImageIndex((current) => (current + 1) % heroImages.length);
                }, 8000);
            } else {
                setActiveImageIndex(0);
            }
        };

        updateAnimation();
        animate.addEventListener("change", updateAnimation);
        return () => {
            window.clearInterval(interval);
            animate.removeEventListener("change", updateAnimation);
        };
    }, []);

    const titleWords = String(t("heroTitle")).split(" ").filter(Boolean);

    return (
        <section
            id="heroreel"
            aria-labelledby="hero-title"
            className="relative isolate flex min-h-[72svh] w-full items-center justify-center overflow-hidden bg-black px-5 pb-10 pt-[116px] text-center text-white sm:min-h-[80svh] sm:px-8 sm:pb-14 sm:pt-[124px]"
        >
            <div aria-hidden="true" className="absolute inset-0 -z-10">
                {heroImages.map((image, index) => (
                    <Image
                        key={image.src}
                        src={image}
                        alt=""
                        fill
                        priority={index === 0}
                        sizes="100vw"
                        className={`object-cover object-center transition-opacity duration-[1500ms] ease-in-out motion-reduce:transition-none ${
                            index === 0 ? "opacity-100" : `hidden sm:block motion-reduce:hidden ${index === activeImageIndex ? "opacity-100" : "opacity-0"}`
                        }`}
                    />
                ))}
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/65" />
            </div>

            <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
                <p className="fuego-hero-entry mb-4 inline-flex items-center gap-2 rounded-full border border-orange-200/40 bg-black/30 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.17em] text-orange-200 backdrop-blur-sm sm:mb-6 sm:px-5 sm:text-xs">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange-300" />
                    {t("heroOpenHouse")}
                </p>

                <h1
                    id="hero-title"
                    data-fuego-step="1"
                    className="fuego-hero-entry max-w-4xl text-[2.4rem] font-bold leading-[1.08] tracking-wide [text-shadow:_0_4px_24px_rgb(0_0_0_/_70%)] sm:text-5xl md:text-6xl xl:text-7xl"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                    {titleWords.map((word, i, arr) =>
                        i === arr.length - 1
                            ? <em key={i} className="italic"> {word}</em>
                            : <span key={i}>{i === 0 ? word : ` ${word}`}</span>
                    )}
                </h1>

                <p data-fuego-step="2" className="fuego-hero-entry mt-3 text-lg font-light italic text-orange-200 [text-shadow:_0_3px_16px_rgb(0_0_0_/_70%)] sm:mt-4 sm:text-2xl md:text-3xl">
                    {t("heroSubtitle")}
                </p>

                <div data-fuego-step="3" className="fuego-hero-entry mt-6 sm:mt-8">
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-orange-100 [text-shadow:_0_2px_8px_rgb(0_0_0_/_80%)] sm:text-sm sm:tracking-[0.18em]">
                        {t("heroDescription")}
                    </p>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/90 [text-shadow:_0_2px_8px_rgb(0_0_0_/_80%)] sm:max-w-none sm:text-base">
                        {t("heroLevelDescription")}
                    </p>
                </div>

                <div data-fuego-step="4" className="fuego-hero-entry mt-6 flex w-full flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row sm:gap-4">
                    <Link
                        href={`/${currentLang}/courses`}
                        className="fuego-action inline-flex min-h-12 w-full max-w-[19rem] items-center justify-center rounded-full bg-[#bd4618] px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-xl hover:bg-[#a93b13] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-300 sm:w-auto sm:min-w-[15rem] sm:px-8 sm:py-4"
                    >
                        {t("heroCtaButton")}
                    </Link>

                    <Link
                        href={`/${currentLang}/openhouse`}
                        className="fuego-action inline-flex min-h-12 w-full max-w-[19rem] items-center justify-center rounded-full border border-white/60 bg-black/25 px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-sm hover:border-orange-200 hover:bg-black/50 hover:text-orange-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-300 sm:w-auto sm:min-w-[15rem] sm:px-8 sm:py-4"
                    >
                        {t("heroCtaSecondary1")}
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default Hero;
