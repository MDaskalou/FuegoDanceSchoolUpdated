"use client";

import React, { useState, useEffect, useId } from 'react';
import { useTranslation } from "react-i18next";
import { FaChevronDown, FaPlus, FaMinus } from 'react-icons/fa';

interface Question { q: string; a: string; }
interface Category { id: string; title: string; questions: Question[]; }

interface FAQPageClientProps {
    params: {
        lang: string;
    };
}

const AccordionItem: React.FC<{ question: Question }> = ({ question }) => {
    const [isOpen, setIsOpen] = useState(false);
    const answerId = useId();

    return (
        <div className={`
            border-b border-white/5 last:border-0 
            transition-colors duration-300
            ${isOpen ? 'bg-white/5' : 'hover:bg-white/[0.02]'}
        `}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-controls={answerId}
                className="flex justify-between items-center w-full text-left p-5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 group"
                aria-expanded={isOpen}
            >
                <span className={`
                    text-base font-medium transition-colors duration-300 pr-4
                    ${isOpen ? 'text-orange-500' : 'text-gray-200 group-hover:text-white'}
                `}>
                    {question.q}
                </span>

                <div className={`
                    flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full border border-white/10
                    transition-all duration-300
                    ${isOpen ? 'bg-orange-500 border-orange-500 rotate-180' : 'group-hover:border-orange-500'}
                `}>
                    {isOpen ? (
                        <FaMinus className="text-fuego-on-accent w-3 h-3" />
                    ) : (
                        <FaPlus className="text-orange-500 w-3 h-3 group-hover:text-orange-300" />
                    )}
                </div>
            </button>

            <div
                id={answerId}
                hidden={!isOpen}
            >
                <div className="px-5 pb-6 pt-0 text-sm sm:text-base text-gray-400 leading-relaxed">
                    {question.a}
                </div>
            </div>
        </div>
    );
};

const AccordionCategory: React.FC<{ category: Category; defaultOpen?: boolean }> = ({ category, defaultOpen = false }) => {
    const [isCategoryOpen, setIsCategoryOpen] = useState(defaultOpen);

    return (
        <div className="w-full mb-6 rounded-2xl bg-[#262626] border border-white/5 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-orange-500/20">
            <button
                type="button"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="w-full p-6 flex justify-between items-center text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 group bg-gradient-to-r from-[#262626] to-[#2a2a2a]"
                aria-controls={`faq-panel-${category.id}`}
                aria-expanded={isCategoryOpen}
            >
                <span className="text-xl sm:text-2xl font-bold text-white tracking-wide group-hover:text-orange-500 transition-colors">
                    {category.title}
                </span>

                <FaChevronDown
                    className={`
                        w-5 h-5 text-orange-500 transition-transform duration-500
                        ${isCategoryOpen ? 'rotate-180' : 'rotate-0 group-hover:translate-y-1'}
                    `}
                />
            </button>

            <div
                id={`faq-panel-${category.id}`}
                hidden={!isCategoryOpen}
            >
                <div className="bg-[#1f1f1f] border-t border-white/5">
                    {category.questions.map((q, qIndex) => (
                        <AccordionItem key={qIndex} question={q} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default function FAQPageClient({ params }: FAQPageClientProps) {
    const { t, ready, i18n } = useTranslation("faqTranslation");
    const [isHydrated, setIsHydrated] = useState(false);

    useEffect(() => {
        // Vänta tills både translations och hydration är klara
        if (ready && i18n.language === params.lang) {
            setIsHydrated(true);
        }
    }, [ready, i18n.language, params.lang]);

    // Visa ingenting under den första millisekunden - förhindrar flash
    if (!isHydrated) {
        return (
            <div className="pt-24 pb-16 min-h-screen bg-transparent" style={{ opacity: 0 }}>
                {/* Gömd skeleton - renderas men visas inte */}
            </div>
        );
    }

    const categories: Category[] = t("categories", { returnObjects: true }) as Category[] || [];

    return (
        <div className="pt-24 pb-16 bg-transparent min-h-screen text-white" style={{
            animation: 'fadeIn 0.3s ease-in'
        }}>
            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>

            <div className="container mx-auto max-w-3xl px-4">
                <div className="text-center mb-12 pt-8">
                    <h1 className="fuego-title-page mb-4">
                        {t('faqPageTitle', { defaultValue: 'Vanliga frågor' })}
                    </h1>
                    <div className="w-24 h-1 bg-orange-500 mx-auto rounded-full"></div>
                </div>

                <div className="space-y-2">
                    {Array.isArray(categories) && categories.map((category, index) => (
                        <AccordionCategory
                            key={category.title}
                            category={{ ...category, id: category.title.replace(/\s/g, "") }}
                            defaultOpen={index === 0}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}