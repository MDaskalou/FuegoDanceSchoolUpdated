"use client";

import { useEffect, useState, type ReactNode } from "react";

const PAUSE_START = Date.parse("2026-12-10T00:00:00+01:00");

export default function ScheduleAvailability({ children, lang }: { children: ReactNode; lang: string }) {
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        const update = () => setPaused(Date.now() >= PAUSE_START);
        update();
        const timer = window.setInterval(update, 1000);
        return () => window.clearInterval(timer);
    }, []);

    if (!paused) return <>{children}</>;

    const isEnglish = lang.startsWith("en");
    return (
        <section id="schedule" className="relative bg-[#1a1a1a] px-4 py-16 text-center text-white sm:py-24">
            <div className="mx-auto max-w-3xl rounded-3xl border border-orange-500/30 bg-orange-500/5 px-6 py-12">
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-orange-400">
                    {isEnglish ? "Course schedule" : "Kursschema"}
                </p>
                <h2 className="font-serif text-3xl font-bold sm:text-5xl">
                    {isEnglish ? "We’re taking a short break" : "Nu tar vi en liten paus"}
                </h2>
                <p className="mt-6 text-lg text-gray-300 sm:text-xl">
                    {isEnglish ? "The new schedule is coming soon. Keep an eye out here!" : "Det nya schemat kommer snart. Håll utkik här!"}
                </p>
            </div>
        </section>
    );
}
