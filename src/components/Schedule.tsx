import Link from "next/link";
import Image from "next/image";
import { getServerT } from "@/i18n";
import scheduleBg from "../../public/img/Schedule/Scheduleimg.jpg";

interface Course {
    dayKey: string;
    time: string;
    name: string;
    instructors: string;
    noteKey?: string;
    isNew: boolean;
    isDropIn: boolean;
    subtitle?: string;
    fillLabel?: string;
}

const ScheduleItem = ({ time, name, instructors, note, isNew = false, isDropIn = false, subtitle, fillLabel }: {
    time: string;
    name: string;
    instructors: string;
    note?: string;
    isNew?: boolean;
    isDropIn?: boolean;
    subtitle?: string;
    fillLabel?: string;
}) => (
    <div className="
        grid grid-cols-[minmax(0,6.25rem)_minmax(0,1fr)] items-start gap-x-2.5 bg-white/5 border-orange-500/30 p-3.5 rounded-xl text-left relative shadow-lg backdrop-blur-sm border sm:block sm:p-4 sm:text-center
        transition-colors duration-300
        hover:bg-orange-500/15 hover:border-orange-500/60 hover:shadow-orange-500/20
    ">
        {isNew && (
            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-20 shadow-md">
                NY
            </span>
        )}

        {isDropIn && (
            <span className="absolute -top-2 -left-2 bg-orange-600 text-fuego-on-accent text-[10px] font-bold px-2 py-0.5 rounded-full z-20 shadow-md">
                DROP-IN
            </span>
        )}

        {fillLabel && !isNew && (
            <span className="absolute -top-2 -right-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-20 shadow-md">
                {fillLabel}
            </span>
        )}

        <p className="mt-0.5 text-xs font-semibold tabular-nums text-gray-300 sm:mb-1 sm:mt-0 sm:text-sm sm:font-light sm:text-gray-400">{time}</p>
        <div className="min-w-0">
            <h4 className="break-words text-base font-bold text-orange-500 sm:mt-2 sm:text-lg">{name}</h4>
            {subtitle && (
                <p className="mb-1 text-xs font-medium text-orange-300/80 sm:-mt-1 sm:text-sm">{subtitle}</p>
            )}
            {instructors ? (
                <p className="text-xs text-gray-300 sm:text-sm">{instructors}</p>
            ) : null}
            {note && (
                <p className="mt-2 text-xs italic leading-snug text-orange-200/70 sm:leading-tight">{note}</p>
            )}
        </div>
    </div>
);

interface ScheduleSectionProps {
    lang: string;
}

export default async function ScheduleSection({ lang }: ScheduleSectionProps) {
    const t = await getServerT(lang, "scheduleTranslation");

    const coursesRaw = t("courses", { returnObjects: true });
    const courses: Course[] = Array.isArray(coursesRaw) ? coursesRaw : [];
    const dayKeys: string[] = ["dayMonday", "dayTuesday", "dayWednesday", "dayThursday", "daySunday"];

    return (
        <section
            id="schedule"
            className="fuego-section-layered relative py-12 sm:py-24 text-white"
        >
            <div className="absolute inset-0 overflow-hidden">
                <Image
                    src={scheduleBg}
                    alt={t("scheduleImageAlt", { defaultValue: "Bakgrundsbild av dansande par" })}
                    fill
                    sizes="100vw"
                    priority={false}
                    className="object-cover opacity-10 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]"
                    placeholder="blur"
                />
            </div>

            <div className="container mx-auto max-w-7xl px-4 text-center relative z-10">
                <p className="text-xs sm:text-sm text-orange-400 mb-3 font-semibold tracking-[0.2em] uppercase">
                    {t("schedulePreamble")}
                </p>

                <h2 data-fuego-reveal className="fuego-title-section mb-5 text-white sm:mb-8 drop-shadow-lg">
                    {t("scheduleTitle")}
                </h2>

                <div data-fuego-reveal className="mb-8 sm:mb-12">
                    <Link href={`/${lang}/openhouse`} className="fuego-button fuego-button-outline fuego-button-large">
                        {t("openHouseInfo")}
                    </Link>
                </div>

                <div className="mx-auto max-w-7xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 sm:gap-6 lg:gap-4 xl:gap-6">
                        {dayKeys.map((dayKey) => (
                            <div key={dayKey} data-fuego-reveal className="fuego-reveal-peer min-w-0 space-y-2.5 sm:space-y-4">
                                <h3 className="text-xl sm:text-2xl font-bold text-orange-500 mb-3 sm:mb-6 pb-2 border-b-2 border-orange-500/30">
                                    {t(dayKey)}
                                </h3>

                                {courses
                                    .filter((course) => course.dayKey === dayKey)
                                    .map((course, index) => (
                                        <ScheduleItem
                                            key={index}
                                            time={course.time}
                                            name={course.name}
                                            subtitle={course.subtitle}
                                            instructors={course.instructors}
                                            note={course.noteKey ? t(course.noteKey) : undefined}
                                            isNew={course.isNew}
                                            isDropIn={course.isDropIn}
                                            fillLabel={course.fillLabel}
                                        />
                                    ))}
                            </div>
                        ))}
                    </div>
                </div>

                <p className="text-xl sm:text-2xl italic font-serif text-gray-300 mt-9 sm:mt-16 mb-3">
                    {t("scheduleFooter1")}
                </p>
                <p className="text-base sm:text-lg font-light text-gray-400 mb-7 sm:mb-12">
                    {t("scheduleFooter2")}
                </p>

                <div className="text-center">
                    <Link
                        href={`/${lang}/courses`}
                        className="
                            fuego-button fuego-button-primary fuego-button-large w-full sm:w-auto
                        "
                    >
                        {t("scheduleCta")}
                    </Link>
                </div>
            </div>
        </section>
    );
}
