"use client";

import { useEffect } from "react";

/**
 * Progressive enhancement for the home page: server-rendered content stays
 * visible without JavaScript, and each off-screen element animates just once.
 */
export default function HomeMotion() {
    useEffect(() => {
        const elements = Array.from(document.querySelectorAll<HTMLElement>("main [data-fuego-reveal]"));
        const reducedMotion = window.matchMedia("(max-width: 639px), (prefers-reduced-motion: reduce)");
        let observer: IntersectionObserver | undefined;

        const reset = () => {
            observer?.disconnect();
            elements.forEach((element) => element.removeAttribute("data-fuego-motion"));
        };

        const setup = () => {
            reset();
            if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

            observer = new IntersectionObserver((entries, currentObserver) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.setAttribute("data-fuego-motion", "revealed");
                        currentObserver.unobserve(entry.target);
                    }
                }
            }, { threshold: 0 });

            const pending = elements.filter((element) => element.getBoundingClientRect().top > window.innerHeight);
            for (const element of pending) {
                // Never hide content already in view, including restored scroll positions.
                element.setAttribute("data-fuego-motion", "pending");
                observer.observe(element);
            }
        };

        setup();
        reducedMotion.addEventListener("change", setup);

        return () => {
            reset();
            reducedMotion.removeEventListener("change", setup);
        };
    }, []);

    return null;
}
