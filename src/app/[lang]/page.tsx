import React, { Suspense } from "react";
import Hero from "@/components/Hero";
import SocialProofStrip from "@/components/SocialProofStrip";
import About from "@/components/About";
import ScheduleSection from "@/components/Schedule";
import PriceSection from "@/components/Price";
import FeatureSection from "@/components/FeatureSection";
import EventSection from "@/components/Event";
import TestimonialsSection from "@/components/TestimonialsSection";
import PartnersSection from "@/components/PartnersSection";
import InstagramFeed from "@/components/InstagramFeeds";
import HomeMotion from "@/components/HomeMotion";

export async function generateStaticParams() {
    return [
        { lang: "sv" },
        { lang: "en" },
    ];
}

export default async function Home({ params }: { params: { lang: string } }) {
    const { lang } = params;

    return (
        <>
            <HomeMotion />
            <Hero />
            <SocialProofStrip lang={lang} />
            <ScheduleSection lang={lang} />
            <PriceSection lang={lang} />
            <About lang={lang} />
            <TestimonialsSection lang={lang} />
            <FeatureSection />
            <EventSection showSeeAllButton lang={lang} />
            <PartnersSection lang={lang} />
            <Suspense fallback={null}>
                <InstagramFeed />
            </Suspense>
        </>
    );
}
