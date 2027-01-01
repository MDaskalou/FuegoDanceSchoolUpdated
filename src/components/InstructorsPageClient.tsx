"use client";

import React, { useState, useEffect } from 'react';
import { useTranslation } from "react-i18next";
import InstructorCard, { Instructor } from './InstructorCard';

export interface InstructorsPageClientProps {
    params: { lang: string };
}

export default function InstructorsPageClient({ params }: InstructorsPageClientProps) {
    const { t } = useTranslation("instructorTranslation");
    const [isMounted, setIsMounted] = useState(false);

    // Använd params för att undvika ESLint-varningar och säkerställa uppdatering
    useEffect(() => {
        setIsMounted(true);
        if (process.env.NODE_ENV === 'development') {
            // console.log("Instructors page loaded for lang:", params.lang);
        }
    }, [params]);

    // Hämta datan som en array av objekt
    const instructors = t('instructorsData', { returnObjects: true }) as Instructor[];

    // Säkerställ att det är en array
    const allInstructors = Array.isArray(instructors) ? instructors : [];

    // Filtrera baserat på roll
    const mainInstructors = allInstructors.filter(i => i.role === 'main');
    const helperInstructors = allInstructors.filter(i => i.role === 'helper');

    // Förhindra hydration mismatch
    if (!isMounted) {
        return <div className="py-20 bg-fuego-surface-base min-h-screen"></div>;
    }

    return (
        <section className="py-20 bg-fuego-surface-base min-h-screen">
            <div className="container mx-auto px-4">

                {/* --- HUVUDINSTRUKTÖRER --- */}
                <div className="text-center mb-7 sm:mb-12">
                    <h2 className="fuego-title-page mb-4 text-white">
                        {t('instructorsTitle', { defaultValue: 'Möt våra huvudinstruktörer' })}
                    </h2>
                    <div className="w-24 h-1 bg-orange-500 mx-auto rounded-full"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 mb-12 sm:mb-24">
                    {mainInstructors.map((instructor, index) => (
                        <InstructorCard
                            key={instructor.id}
                            instructor={instructor}
                            index={index}
                        />
                    ))}
                </div>


                {/* --- HJÄLPINSTRUKTÖRER --- */}
                <div className="text-center mb-7 sm:mb-12">
                    <h2 className="fuego-title-section mb-4 text-white">
                        {t('helperInstructorsTitle', { defaultValue: 'Våra hjälpinsruktörer & assistansdansare' })}
                    </h2>
                    <div className="w-24 h-1 bg-orange-500/50 mx-auto rounded-full"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {helperInstructors.map((instructor, index) => (
                        <InstructorCard
                            key={instructor.id}
                            instructor={instructor}
                            index={index}
                        />
                    ))}
                </div>

            </div>
        </section>
    );
}