import Image from "next/image";
import { getServerT } from "@/i18n";
import { FaQuoteLeft, FaStar, FaGoogle, FaExternalLinkAlt } from "react-icons/fa";
import { formatReviewRating, REVIEW_PLATFORMS } from "@/lib/reviews";
import MarqueeMotion from "@/components/MarqueeMotion";

interface Testimonial {
    id: number;
    name: string;
    text: string;
    imageSrc: string;
    source?: "Google" | "Trustpilot";
}

interface TestimonialsSectionProps {
    lang: string;
}

export default async function TestimonialsSection({ lang }: TestimonialsSectionProps) {
    const t = await getServerT(lang, "testimonialsTranslation");

    const tData = t("testimonials", { returnObjects: true });
    const items = Array.isArray(tData) ? (tData as Testimonial[]) : [];
    const duplicatedItems = items.length > 0 ? [...items, ...items] : [];

    return (
        <section className="fuego-section-warm py-12 overflow-hidden sm:py-24">
            <div className="container mx-auto px-4 max-w-7xl">
                <div data-fuego-reveal className="text-center mb-9 sm:mb-20">
                    <h2 className="fuego-title-section mb-8 text-white">
                        {t("title", { defaultValue: "Vad våra elever säger" })}
                    </h2>

                    <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-6 text-base font-bold text-white">
                        <a
                            href={REVIEW_PLATFORMS.google.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                                group flex items-center gap-3 bg-[#262626] px-4 py-3 rounded-full sm:px-8 sm:py-4
                                border border-white/10 shadow-lg hover:shadow-orange-500/20 hover:border-orange-500/50
                                transition-all duration-300 transform hover:-translate-y-1
                            "
                        >
                            <div className="bg-white p-1.5 rounded-full">
                                <FaGoogle className="text-black text-lg" />
                            </div>
                            <div className="flex flex-col items-start leading-none gap-1">
                                <span className="text-xs text-gray-400 font-normal uppercase tracking-wider">{t("reviewGoogleLabel")}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-yellow-400 text-lg">{formatReviewRating(REVIEW_PLATFORMS.google.rating, lang)} / 5</span>
                                    <FaExternalLinkAlt className="text-gray-500 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                        </a>

                        <a
                            href={REVIEW_PLATFORMS.trustpilot.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                                group flex items-center gap-3 bg-[#262626] px-4 py-3 rounded-full sm:px-8 sm:py-4
                                border border-white/10 shadow-lg hover:shadow-green-500/20 hover:border-green-500/50
                                transition-all duration-300 transform hover:-translate-y-1
                            "
                        >
                            <FaStar className="text-green-500 text-3xl" />
                            <div className="flex flex-col items-start leading-none gap-1">
                                <span className="text-xs text-gray-400 font-normal uppercase tracking-wider">{t("reviewTrustpilotLabel")}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-white text-lg">{formatReviewRating(REVIEW_PLATFORMS.trustpilot.rating, lang)} / 5</span>
                                    <FaExternalLinkAlt className="text-gray-500 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                        </a>
                    </div>
                </div>

                {duplicatedItems.length > 0 && (
                    <MarqueeMotion className="fuego-marquee relative w-full">
                        <div className="fuego-marquee-track flex w-max animate-scroll hover:[animation-play-state:paused]">
                            {duplicatedItems.map((item, index) => (
                                <div key={`${item.id}-${index}`} data-fuego-marquee-copy={index >= items.length ? "" : undefined} aria-hidden={index >= items.length ? true : undefined} className="mx-1.5 h-full sm:mx-6">
                                    <div
                                        className="
                                            w-[calc(100vw-3.5rem)] sm:w-[90vw] md:w-[500px] bg-black p-5 sm:p-10 rounded-[2rem] shadow-2xl
                                            relative flex flex-col items-center text-center border border-white/5
                                            transition-all duration-300 hover:scale-[1.01] hover:border-orange-500/20 group h-full
                                        "
                                    >
                                        <FaQuoteLeft className="text-orange-500/20 text-3xl absolute top-4 left-4 sm:top-8 sm:left-8 sm:text-5xl transition-colors group-hover:text-orange-500/40" />

                                        <div className="absolute top-4 right-4 text-xl sm:top-8 sm:right-8 sm:text-2xl opacity-40 group-hover:opacity-80 transition-opacity">
                                            {item.source === "Trustpilot" ? (
                                                <FaStar className="text-green-500" title="Från Trustpilot" />
                                            ) : (
                                                <FaGoogle className="text-white" title="Från Google Reviews" />
                                            )}
                                        </div>

                                        <div className="relative w-20 h-20 mb-4 sm:w-28 sm:h-28 sm:mb-6 rounded-full border-2 border-orange-500 p-1 shadow-[0_0_20px_rgb(var(--fuego-orange-rgb)/0.2)]">
                                            <div className="relative w-full h-full rounded-full overflow-hidden bg-gray-800">
                                                <Image
                                                    src={item.imageSrc}
                                                    alt={item.name}
                                                    fill
                                                    sizes="(max-width: 639px) 80px, 112px"
                                                    className="object-cover"
                                                />
                                            </div>
                                        </div>

                                        <h3 className="fuego-title-card mb-4 text-white group-hover:text-orange-500 transition-colors">
                                            {item.name}
                                        </h3>

                                        <p className="text-gray-300 text-base leading-relaxed sm:text-lg italic opacity-90 font-light">
                                            &quot;{item.text}&quot;
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </MarqueeMotion>
                )}
            </div>
        </section>
    );
}
