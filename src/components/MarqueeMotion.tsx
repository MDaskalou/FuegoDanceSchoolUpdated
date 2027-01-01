"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** Pause the track only after its own React boundary has hydrated. */
export default function MarqueeMotion({
    children,
    className,
}: {
    children: ReactNode;
    className: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        let visible = !("IntersectionObserver" in window);
        const update = () => setPaused(!visible || document.hidden);
        const observer = "IntersectionObserver" in window
            ? new IntersectionObserver(([entry]) => {
                if (!entry) return;
                visible = entry.isIntersecting;
                update();
            })
            : undefined;

        update();
        observer?.observe(element);
        document.addEventListener("visibilitychange", update);

        return () => {
            observer?.disconnect();
            document.removeEventListener("visibilitychange", update);
        };
    }, []);

    return (
        <div ref={ref} className={className} data-fuego-marquee-paused={paused ? "" : undefined}>
            {children}
        </div>
    );
}
