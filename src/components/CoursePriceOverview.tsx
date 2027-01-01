import { getServerT } from "@/i18n";

interface CoursePrice {
    count?: number;
    price: number;
    saving?: number;
    labelKey?: string;
    noteKey?: string;
}

/** Use the same price and discount data as the homepage, not a second price list. */
export default async function CoursePriceOverview({ lang }: { lang: string }) {
    const t = await getServerT(lang, "priceTranslation");
    const coursesRaw = t("courses", { returnObjects: true });
    const courses: CoursePrice[] = Array.isArray(coursesRaw) ? coursesRaw : [];
    if (courses.length === 0) return null;

    const formatPrice = (value: number) => `${new Intl.NumberFormat(lang === "en" ? "en-GB" : "sv-SE").format(value)} ${lang === "en" ? "SEK" : "kr"}`;
    const courseLabel = (course: CoursePrice) => course.labelKey
        ? t(course.labelKey)
        : `${course.count} ${t(course.count === 1 ? "courseLabelSingular" : "courseLabelPlural")}`;
    const specialCourses = courses.filter((course) => course.noteKey);

    return (
        <section aria-labelledby="course-prices-title" className="mb-5 rounded-2xl border border-orange-500/25 bg-[#262626] p-3 shadow-lg sm:mb-8 sm:p-6">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="course-prices-title" className="fuego-title-subsection text-white">{t("priceTitle")}</h2>
                <p className="text-sm font-semibold text-orange-400">{t("discountMultiCourse")}</p>
            </div>

            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-6">
                {courses.map((course) => (
                    <div key={course.labelKey ?? course.count} className={`min-w-0 rounded-xl border p-2.5 sm:p-4 ${course.labelKey ? "border-orange-500/40 bg-orange-500/5" : "border-white/10 bg-[#1a1a1a]"}`}>
                        <dt className="mb-1 text-sm font-medium text-gray-300">{courseLabel(course)}</dt>
                        <dd className="break-words text-base font-bold tabular-nums text-white sm:whitespace-nowrap sm:text-xl">{formatPrice(course.price)}</dd>
                        {Boolean(course.saving && course.saving > 0) && (
                            <dd className="mt-1 text-xs font-medium text-emerald-300">{t("savingPrefix")} {formatPrice(course.saving!)}</dd>
                        )}
                    </div>
                ))}
            </dl>

            <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 font-semibold text-orange-300">{t("discountStudent")}</span>
                    <span className="rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 font-semibold text-orange-300">{t("discountCouple")}</span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-gray-200">3+ {t("courseLabelPlural")}: {t("bonusIncluded")}</span>
                </div>
                <div className="mt-3 space-y-1 text-xs leading-relaxed text-gray-400">
                    <p>{t("discountCombination")}</p>
                    {specialCourses.map((course) => (
                        <p key={course.noteKey}>{courseLabel(course)}: {t(course.noteKey!)}</p>
                    ))}
                </div>
            </div>
        </section>
    );
}
