import { FaGoogle, FaStar } from "react-icons/fa";
import { ArrowUpRight } from "lucide-react";
import { getServerT } from "@/i18n";
import { formatReviewRating, REVIEW_PLATFORMS } from "@/lib/reviews";

function RatingStars({ rating, trustpilot = false }: { rating: number; trustpilot?: boolean }) {
    return (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-0.5">
            {Array.from({ length: 5 }, (_, i) => {
                const filled = Math.max(0, Math.min(1, rating - i));
                return (
                    <span key={i} className="relative inline-flex h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4">
                        <FaStar className="h-full w-full text-white/[0.18]" />
                        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${filled * 100}%` }}>
                            <FaStar className={`h-3.5 w-3.5 max-w-none sm:h-4 sm:w-4 ${trustpilot ? "text-[#00B67A]" : "text-[#FACC15]"}`} />
                        </span>
                    </span>
                );
            })}
        </span>
    );
}

export default async function SocialProofStrip({ lang }: { lang: string }) {
    const t = await getServerT(lang, "testimonialsTranslation");

    return (
        <section id="reviews-overview" aria-labelledby="reviews-overview-title" className="border-y border-white/10 bg-fuego-surface-raised px-4 py-5 sm:py-7">
            <div data-fuego-reveal className="mx-auto max-w-3xl">
                <h2 id="reviews-overview-title" className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-gray-400 sm:mb-4">
                    {t("reviewsOverviewTitle")}
                </h2>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                    {Object.entries(REVIEW_PLATFORMS).map(([key, platform]) => {
                        const trustpilot = key === "trustpilot";
                        const score = formatReviewRating(platform.rating, lang);
                        const ratingLabel = t("reviewRatingAccessible", { score, platform: platform.name });

                        return (
                            <a
                                key={key}
                                href={platform.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${ratingLabel}. ${t("reviewReadMore")}`}
                                className={`fuego-action group flex min-w-0 flex-col items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-3.5 text-center hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-400 sm:flex-row sm:gap-4 sm:px-5 sm:py-4 sm:text-left ${trustpilot ? "hover:border-[#00B67A]/50" : "hover:border-[#4285F4]/50"}`}
                            >
                                <div className="flex min-w-0 flex-col items-center gap-1.5 sm:items-start">
                                    <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-white sm:justify-start sm:gap-2">
                                        {trustpilot ? (
                                            <FaStar aria-hidden="true" className="h-4 w-4 shrink-0 text-[#00B67A] sm:h-5 sm:w-5" />
                                        ) : (
                                            <FaGoogle aria-hidden="true" className="h-4 w-4 shrink-0 text-[#4285F4] sm:h-5 sm:w-5" />
                                        )}
                                        <span>{platform.name}</span>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
                                        <RatingStars rating={platform.rating} trustpilot={trustpilot} />
                                        <span className="whitespace-nowrap text-lg font-bold tabular-nums text-white">
                                            {score}<span className="text-xs font-medium text-gray-400"> / 5</span>
                                        </span>
                                    </div>
                                </div>
                                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-gray-400 transition-colors group-hover:text-white sm:text-xs">
                                    {t("reviewReadMore")} <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                                </span>
                            </a>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
