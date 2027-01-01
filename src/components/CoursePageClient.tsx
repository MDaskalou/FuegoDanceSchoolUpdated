"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, CalendarDays, Clock, MapPin, Search, Users } from "lucide-react";
import CourselyWidget from "@/components/CourselyWidget";
import type { CourselyCourse } from "@/lib/coursely";

interface CoursesPageClientProps {
    params: { lang: string };
    priceOverview: ReactNode;
}

function formatDate(value: string, locale: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
    const date = new Date(value + "T00:00:00Z");
    if (!Number.isFinite(date.getTime())) return "";
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

function formatWeekday(weekday: number, locale: string) {
    return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, weekday)));
}

function formatPrice(course: CourselyCourse, locale: string) {
    if (course.price === null || !course.currency) return "";
    return new Intl.NumberFormat(locale, {
        style: "currency", currency: course.currency, maximumFractionDigits: 2, minimumFractionDigits: 0,
    }).format(course.price);
}

function CourseBanner({ url }: { url: string }) {
    const [imageFailed, setImageFailed] = useState(false);
    if (imageFailed) return null;

    return (
        <div className="aspect-[5/1] w-full shrink-0 overflow-hidden bg-white/5">
            {/* The public API can supply different HTTPS image hosts, so load in the browser rather than proxying through Next.js. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={() => setImageFailed(true)} />
        </div>
    );
}

function CourseCard({ course, locale }: { course: CourselyCourse; locale: string }) {
    const { t } = useTranslation("courselyWidgetTranslation");
    const [descriptionExpanded, setDescriptionExpanded] = useState(false);
    const description = course.description || "";
    const hasLongDescription = description.length > 180;
    const descriptionPreview = hasLongDescription && !descriptionExpanded
        ? (description.slice(0, 180).replace(/\s+\S*$/, "").trimEnd() || description.slice(0, 180)) + "…"
        : description;
    const start = formatDate(course.startDate, locale);
    const end = formatDate(course.endDate, locale);
    const dates = start && end && start !== end ? start + " – " + end : start || end;
    const location = [course.room, course.city].filter(Boolean).join(" · ");
    const price = formatPrice(course, locale);
    const waitlist = /wait(?:ing)?[\s_-]*list/.test(course.registrationStatus);
    const signupUrl = course.signupOpen === true ? course.signupUrl : null;
    const showLevel = Boolean(course.level) && /\b(?:foundations?|footwork)\b/i.test(course.name);

    return (
        <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#262626] shadow-lg transition-colors hover:border-orange-500/50">
            {course.bannerUrl && <CourseBanner key={course.bannerUrl} url={course.bannerUrl} />}
            <div className="flex flex-1 flex-col p-5 sm:p-6">
                {showLevel && (
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-gray-300">{course.level}</span>
                    </div>
                )}
                <h2 className="mb-1 break-words text-2xl font-bold font-serif text-white">{course.name}</h2>
                {course.periodName && <p className="mb-2 text-sm text-gray-400">{course.periodName}</p>}
                {description && (
                    <div className="mt-3 space-y-2">
                        <p className="whitespace-pre-line break-words text-sm leading-relaxed text-gray-300">{descriptionPreview}</p>
                        {hasLongDescription && (
                            <button type="button" aria-expanded={descriptionExpanded} onClick={() => setDescriptionExpanded((value) => !value)} className="text-sm font-semibold text-orange-400 underline underline-offset-4 hover:text-orange-300">
                                {t(descriptionExpanded ? "readLess" : "readMore")}
                            </button>
                        )}
                    </div>
                )}

                <div className="my-5 space-y-3 text-sm text-gray-300">
                    {dates && <p className="flex items-start gap-2.5"><CalendarDays size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" /><span>{dates}</span></p>}
                    {(course.weekdayTimes.length > 0 || course.startTime) && (
                        <div className="flex items-start gap-2.5">
                            <Clock size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" />
                            <div className="min-w-0 space-y-1">
                                {course.weekdayTimes.length > 0 ? course.weekdayTimes.map((time, index) => (
                                    <p key={time.weekday + "-" + time.startTime + "-" + index} className="first-letter:uppercase">{formatWeekday(time.weekday, locale)} · {time.startTime}–{time.endTime}</p>
                                )) : <p>{course.startTime}{course.endTime ? "–" + course.endTime : ""}</p>}
                            </div>
                        </div>
                    )}
                    {course.teachers && <p className="flex items-start gap-2.5"><Users size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" /><span className="break-words">{course.teachers}</span></p>}
                    {location && <p className="flex items-start gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" /><span>{location}</span></p>}
                </div>

                <div className="mt-auto space-y-4 border-t border-white/10 pt-4">
                    <p className="text-xl font-bold text-white">{price || <span className="text-sm font-normal text-gray-400">{t("priceUnavailable")}</span>}</p>
                    {typeof course.bookedPercentage === "number" && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 text-sm">
                                <span className="text-gray-300">{t("bookedPlaces")}</span>
                                <span className="font-bold tabular-nums text-orange-400">{new Intl.NumberFormat(locale, { style: "percent" }).format(course.bookedPercentage / 100)}</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label={t("bookedPlaces")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={course.bookedPercentage}>
                                <div className="h-full rounded-full bg-orange-500 transition-[width] duration-500 motion-reduce:transition-none" style={{ width: course.bookedPercentage + "%" }} />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                {signupUrl ? (
                    <a href={signupUrl} className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-orange-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400">
                        {t(waitlist ? "joinWaitlist" : "bookCourse")} <ArrowRight size={17} aria-hidden="true" />
                    </a>
                ) : (
                    <p className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-center text-sm text-gray-400">
                        {t(course.signupOpen === false ? "registrationClosed" : "bookingUnavailable")}
                    </p>
                )}
            </div>
        </article>
    );
}

export default function CoursesPageClient({ params, priceOverview }: CoursesPageClientProps) {
    const { t } = useTranslation("courselyWidgetTranslation");
    const locale = params.lang === "en" ? "en-GB" : "sv-SE";
    const [state, setState] = useState<"loading" | "ready" | "error">("loading");
    const [courses, setCourses] = useState<CourselyCourse[]>([]);
    const [search, setSearch] = useState("");
    const [level, setLevel] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        async function loadCourses() {
            try {
                const response = await fetch("/api/coursely/courses/", { cache: "no-store", signal: controller.signal });
                if (!response.ok) throw new Error("Could not load courses");
                const data = await response.json();
                if (!Array.isArray(data.courses)) throw new Error("Invalid courses response");
                if (controller.signal.aborted) return;
                setCourses(data.courses);
                setState("ready");
            } catch {
                if (!controller.signal.aborted) setState("error");
            }
        }
        void loadCourses();
        return () => controller.abort();
    }, []);

    const levels = useMemo(() => [...new Set(courses.map((course) => course.level).filter(Boolean))].sort(), [courses]);
    const visibleCourses = courses.filter((course) =>
        (!level || course.level === level) &&
        [course.name, course.teachers, course.level, course.style, course.periodName].join(" ").toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale))
    );

    return (
        <div className="min-h-screen bg-[#1a1a1a] pt-24 text-white">
            <section className="container mx-auto max-w-6xl px-4 pb-20 pt-6 sm:pt-12">
                <header className="mx-auto mb-10 max-w-2xl text-center">
                    <h1 className="mb-4 text-4xl font-bold font-serif text-orange-500 sm:text-5xl">{t("widgetTitle")}</h1>
                    <p className="text-gray-300">{t("widgetDescription")}</p>
                </header>

                {priceOverview}

                {state === "loading" && <p className="py-16 text-center text-gray-300" role="status">{t("loadingMessage")}</p>}

                {state === "error" && (
                    <div className="rounded-xl border border-orange-500/30 bg-[#262626]">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4 text-sm text-gray-300" role="status">
                            <p>{t("fallbackMessage")}</p>
                            <button type="button" className="font-semibold text-orange-400 underline underline-offset-4" onClick={() => window.location.reload()}>{t("retry")}</button>
                        </div>
                        <CourselyWidget showHeader={false} activityType="Course" />
                    </div>
                )}

                {state === "ready" && (courses.length === 0 ? <p className="py-16 text-center text-gray-400" role="status">{t("noCoursesMessage")}</p> : (
                    <>
                        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#262626] p-4 sm:flex-row sm:items-end">
                            <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm text-gray-300">
                                {t("searchCourses")}
                                <span className="relative">
                                    <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchPlaceholder")} className="w-full rounded-lg border border-white/15 bg-[#1a1a1a] p-2.5 pl-10 text-white placeholder:text-gray-500 focus:border-orange-400 focus:outline-none" />
                                </span>
                            </label>
                            {levels.length > 0 && <label className="flex flex-col gap-1.5 text-sm text-gray-300 sm:max-w-[12rem]">
                                {t("filterLevel")}
                                <select value={level} onChange={(event) => setLevel(event.target.value)} className="rounded-lg border border-white/15 bg-[#1a1a1a] p-2.5 text-white focus:border-orange-400 focus:outline-none">
                                    <option value="">{t("allLevels")}</option>
                                    {levels.map((item) => <option key={item} value={item}>{item}</option>)}
                                </select>
                            </label>}
                        </div>
                        <p className="mb-4 text-sm text-gray-400" aria-live="polite">{t("courseCount", { count: visibleCourses.length })}</p>
                        {visibleCourses.length > 0 ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {visibleCourses.map((course) => <CourseCard key={course.id} course={course} locale={locale} />)}
                        </div> : <div className="py-10 text-center">
                            <p className="mb-4 text-gray-300">{t("noMatchingCourses")}</p>
                            <button type="button" className="font-semibold text-orange-400 underline underline-offset-4" onClick={() => { setSearch(""); setLevel(""); }}>{t("clearFilters")}</button>
                        </div>}
                    </>
                ))}
            </section>
        </div>
    );
}
