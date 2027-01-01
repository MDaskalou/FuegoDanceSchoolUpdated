"use client";

import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import heroMainImage from "../../public/img/Hero/HeroMain.jpg";
import heroImage9 from "../../public/img/Hero/Heroimg9.jpg";
import heroImage11 from "../../public/img/Hero/Heroimg11.jpg";

// Lead with the photo of the dance class, then show the other existing photos.
const heroImages = [heroImage11, heroImage9, heroMainImage];

export const Hero = () => {
    const { t, i18n } = useTranslation("heroTranslation");
    const currentLang = (i18n.language || "sv").startsWith("en") ? "en" : "sv";
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [firstImageLoaded, setFirstImageLoaded] = useState(false);
    const [showSecondaryImages, setShowSecondaryImages] = useState(false);
    const [rotationAllowed, setRotationAllowed] = useState(false);
    const heroRef = useRef<HTMLElement>(null);
    const loadedImages = useRef(new Set<number>([0]));

    useEffect(() => {
        const hero = heroRef.current;
        if (!hero) return;
        const animate = window.matchMedia("(min-width: 640px) and (hover: hover) and (prefers-reduced-motion: no-preference)");
        const rect = hero.getBoundingClientRect();
        let inView = rect.bottom > 0 && rect.top < window.innerHeight;

        const updateAnimation = () => {
            const allowed = animate.matches && inView && !document.hidden && firstImageLoaded;
            setRotationAllowed(allowed);
            if (!animate.matches) {
                setShowSecondaryImages(false);
                setActiveImageIndex(0);
                loadedImages.current = new Set([0]);
            } else if (allowed) {
                // Only request the additional photos after the first image has loaded.
                setShowSecondaryImages(true);
            }
        };

        const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            updateAnimation();
        }) : undefined;
        observer?.observe(hero);
        updateAnimation();
        animate.addEventListener("change", updateAnimation);
        document.addEventListener("visibilitychange", updateAnimation);
        return () => {
            observer?.disconnect();
            animate.removeEventListener("change", updateAnimation);
            document.removeEventListener("visibilitychange", updateAnimation);
        };
    }, [firstImageLoaded]);

    useEffect(() => {
        if (!rotationAllowed || !showSecondaryImages) return;
        const interval = window.setInterval(() => {
            setActiveImageIndex((current) => {
                for (let offset = 1; offset < heroImages.length; offset++) {
                    const next = (current + offset) % heroImages.length;
                    if (loadedImages.current.has(next)) return next;
                }
                return current;
            });
        }, 8000);
        return () => window.clearInterval(interval);
    }, [rotationAllowed, showSecondaryImages]);

    const titleWords = String(t("heroTitle")).split(" ").filter(Boolean);

    return (
        <section
            id="heroreel"
            ref={heroRef}
            aria-labelledby="hero-title"
            className="relative isolate flex min-h-[68svh] w-full items-center justify-center overflow-hidden bg-black px-4 pb-8 pt-24 text-center text-white sm:min-h-[76svh] sm:px-8 sm:pb-14 sm:pt-[124px] lg:px-12 lg:text-left"
        >
            <div aria-hidden="true" className="absolute inset-0 -z-10">
                {heroImages.map((image, index) => (index === 0 || showSecondaryImages) && (
                    <Image
                        key={image.src}
                        src={image}
                        alt=""
                        fill
                        priority={index === 0}
                        loading={index === 0 ? undefined : "eager"}
                        onLoad={() => {
                            loadedImages.current.add(index);
                            if (index === 0) setFirstImageLoaded(true);
                        }}
                        sizes="100vw"
                        className={`object-cover object-[65%_center] sm:object-center transition-opacity duration-[1500ms] ease-in-out motion-reduce:transition-none ${
                            index === 0 ? "opacity-100" : `hidden sm:block motion-reduce:hidden ${index === activeImageIndex ? "opacity-100" : "opacity-0"}`
                        }`}
                    />
                ))}
                <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/80 lg:bg-gradient-to-r lg:from-black/90 lg:via-black/55 lg:to-black/10" />
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
            </div>

            <div className="fuego-hero-entry relative mx-auto flex w-full max-w-6xl flex-col items-center lg:items-start">
                <div className="mb-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:mb-6 lg:justify-start">
                    <p className="text-xs font-bold uppercase tracking-wider text-orange-100 sm:text-sm">
                        {t("heroDescription")}
                    </p>
                    <p className="inline-flex items-center gap-2 rounded-full border border-orange-200/40 bg-black/30 px-3 py-1.5 text-xs font-bold text-orange-200 backdrop-blur-sm">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange-300" />
                        {t("heroOpenHouse")}
                    </p>
                </div>

                <h1
                    id="hero-title"
                    className="fuego-title-display max-w-4xl text-balance max-sm:text-[clamp(2rem,8vw,2.4rem)] lg:max-w-[42rem] [text-shadow:_0_4px_24px_rgb(0_0_0_/_70%)]"
                >
                    {titleWords.map((word, i, arr) =>
                        i === arr.length - 1
                            ? <em key={i} className="italic"> {word}</em>
                            : <span key={i}>{i === 0 ? word : ` ${word}`}</span>
                    )}
                </h1>

                <p className="mt-3 font-serif text-lg font-normal italic text-orange-200 [text-shadow:_0_3px_16px_rgb(0_0_0_/_70%)] sm:mt-4 sm:text-2xl md:text-3xl">
                    {t("heroSubtitle")}
                </p>

                <p className="mt-3 max-w-md text-base leading-relaxed text-white/90 [text-shadow:_0_2px_8px_rgb(0_0_0_/_80%)] sm:mt-5 sm:text-lg">
                    {t("heroLevelDescription")}
                </p>

                <div className="mt-5 flex w-full flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row sm:gap-4 lg:justify-start">
                    <Link
                        href={`/${currentLang}/courses`}
                        className="fuego-button fuego-button-primary fuego-button-large w-full max-w-[19rem] max-sm:min-h-12 max-sm:px-4 max-sm:py-3 sm:w-auto sm:min-w-[15rem]"
                    >
                        {t("heroCtaButton")} <ArrowRight size={18} aria-hidden="true" className="shrink-0" />
                    </Link>

                    <Link
                        href={`/${currentLang}/openhouse`}
                        className="fuego-button fuego-button-secondary fuego-button-large w-full max-w-[19rem] max-sm:min-h-12 max-sm:px-4 max-sm:py-3 bg-black/25 backdrop-blur-sm sm:w-auto sm:min-w-[15rem]"
                    >
                        {t("heroCtaSecondary1")}
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default Hero;
