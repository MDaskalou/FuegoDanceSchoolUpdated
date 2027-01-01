"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, CalendarDays, ChevronDown, Clock, MapPin, Search, Users } from "lucide-react";
import Image from "next/image";
import CourselyWidget from "@/components/CourselyWidget";
import type { CourselyCourse } from "@/lib/coursely";
import { isOptimizableCourselyBanner } from "@/lib/courselyImagePolicy.mjs";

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

function courseWeekdays(course: CourselyCourse): number[] {
    const scheduledDays = [...new Set(course.weekdayTimes.map((time) => time.weekday).filter((weekday) => Number.isInteger(weekday) && weekday >= 1 && weekday <= 7))];
    if (scheduledDays.length > 0) return scheduledDays;

    // If the recurring weekday is missing, use the actual first session date.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(course.startDate)) return [];
    const date = new Date(course.startDate + "T00:00:00Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== course.startDate) return [];
    return [date.getUTCDay() || 7];
}

function formatPrice(course: CourselyCourse, locale: string) {
    if (course.price === null || !course.currency) return "";
    return new Intl.NumberFormat(locale, {
        style: "currency", currency: course.currency, maximumFractionDigits: 2, minimumFractionDigits: 0,
    }).format(course.price);
}

// Match the card widths in the responsive course grid, not the full viewport.
const COURSE_BANNER_SIZES = "(min-width: 1280px) 356px, (min-width: 1024px) 314px, (min-width: 768px) 356px, (min-width: 640px) 292px, calc(100vw - 34px)";

function CourseBanner({ url, firstVisible }: { url: string | null; firstVisible: boolean }) {
    const [imageMode, setImageMode] = useState<"optimized" | "original" | "failed">(
        () => isOptimizableCourselyBanner(url) ? "optimized" : "original"
    );
    const loading = firstVisible ? "eager" : "lazy";

    return (
        <div className="relative aspect-[5/1] w-full shrink-0 overflow-hidden border-b border-white/5 bg-[#191614]">
            {url && imageMode === "optimized" ? (
                <Image
                    src={url}
                    alt=""
                    fill
                    sizes={COURSE_BANNER_SIZES}
                    quality={75}
                    loading={loading}
                    fetchPriority={firstVisible ? "high" : undefined}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="object-contain"
                    onError={() => setImageMode("original")}
                />
            ) : url && imageMode === "original" ? (
                // Other public image hosts (or failed optimization) keep the original browser request.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt="" loading={loading} fetchPriority={firstVisible ? "high" : undefined} decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-contain" onError={() => setImageMode("failed")} />
            ) : (
                <div aria-hidden="true" className="flex h-full w-full items-center justify-center bg-gradient-to-r from-[#211714] via-[#302015] to-[#211714]">
                    <Image src="/icon.png" alt="" width={34} height={34} className="h-[34px] w-[34px]" />
                </div>
            )}
        </div>
    );
}

const DESCRIPTION_PREVIEW_LENGTH = 145;

function CourseCard({ course, locale, firstVisible }: { course: CourselyCourse; locale: string; firstVisible: boolean }) {
    const { t } = useTranslation("courselyWidgetTranslation");
    const descriptionId = useId();
    const [descriptionExpanded, setDescriptionExpanded] = useState(false);
    const description = course.description || "";
    const hasLongDescription = description.length > DESCRIPTION_PREVIEW_LENGTH;
    const previewSlice = description.slice(0, DESCRIPTION_PREVIEW_LENGTH);
    const descriptionPreview = hasLongDescription && !descriptionExpanded
        ? (previewSlice.replace(/\s+\S*$/, "").trimEnd() || previewSlice) + "…"
        : description;
    const start = formatDate(course.startDate, locale);
    const end = formatDate(course.endDate, locale);
    const dates = start && end && start !== end ? start + " - " + end : start || end;
    const location = course.city;
    const price = formatPrice(course, locale);
    const waitlist = /wait(?:ing)?[\s_-]*list/.test(course.registrationStatus);
    const signupUrl = course.signupOpen === true ? course.signupUrl : null;
    const showLevel = Boolean(course.level) && /\b(?:foundations?|footwork)\b/i.test(course.name);
    const levelLabel = showLevel ? (/^\d+$/.test(course.level) ? `${t("filterLevel")} ${course.level}` : course.level) : "";
    const hasTimes = course.weekdayTimes.length > 0 || Boolean(course.startTime);
    const hasDetails = hasTimes || Boolean(dates || course.teachers || location);
    const booked = course.bookedPercentage;
    const bookingLabel = t(waitlist ? "joinWaitlist" : "bookCourse");

    return (
        <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#242424] shadow-[0_8px_24px_rgba(0,0,0,0.15)] transition-[border-color,box-shadow,transform] duration-300 hover:border-orange-500/60 hover:shadow-[0_14px_32px_rgba(0,0,0,0.25)] focus-within:border-orange-500/60 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
            <CourseBanner key={course.bannerUrl ?? "no-banner"} url={course.bannerUrl} firstVisible={firstVisible} />
            <div className="flex flex-1 flex-col gap-3 p-4 sm:gap-4 sm:p-6">
                <div className="min-w-0">
                    {(levelLabel || course.periodName) && (
                        <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                            {levelLabel && <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-xs font-bold leading-tight text-orange-300">{levelLabel}</span>}
                            {course.periodName && <span className="break-words text-xs font-medium text-gray-400">{course.periodName}</span>}
                        </div>
                    )}
                    <h2 className="fuego-title-card break-words text-white">{course.name}</h2>
                </div>

                {hasDetails && (
                    <div className="space-y-2.5 rounded-xl border border-white/5 bg-black/[0.12] px-3 py-3.5 text-sm text-gray-300">
                        {hasTimes && (
                            <div className="flex items-start gap-2.5 text-white">
                                <Clock size={17} className="mt-0.5 shrink-0 text-orange-500" aria-hidden="true" />
                                <div className="min-w-0 space-y-1 font-semibold tabular-nums">
                                    {course.weekdayTimes.length > 0 ? course.weekdayTimes.map((time, index) => (
                                        <p key={time.weekday + "-" + time.startTime + "-" + index} className="first-letter:uppercase">{formatWeekday(time.weekday, locale)} · {time.startTime}–{time.endTime}</p>
                                    )) : <p>{course.startTime}{course.endTime ? "–" + course.endTime : ""}</p>}
                                </div>
                            </div>
                        )}
                        {course.teachers && <p className="flex items-start gap-2.5"><Users size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" /><span className="min-w-0 break-words">{course.teachers}</span></p>}
                        {dates && <p className="flex items-start gap-2.5"><CalendarDays size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" /><span className="min-w-0 break-words">{dates}</span></p>}
                        {location && <p className="flex items-start gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" /><span className="min-w-0 break-words">{location}</span></p>}
                    </div>
                )}

                {description && (
                    <div className="space-y-2">
                        <p id={descriptionId} className="whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-300">{descriptionPreview}</p>
                        {hasLongDescription && (
                            <button
                                type="button"
                                aria-expanded={descriptionExpanded}
                                aria-controls={descriptionId}
                                onClick={() => setDescriptionExpanded((value) => !value)}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-bold sm:min-h-0 text-orange-400 transition-colors hover:text-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
                            >
                                {t(descriptionExpanded ? "readLess" : "readMore")} <ChevronDown size={16} aria-hidden="true" className={descriptionExpanded ? "rotate-180" : ""} />
                            </button>
                        )}
                    </div>
                )}

                <footer className="mt-auto space-y-3 border-t border-white/10 pt-4">
                    {typeof booked === "number" && (
                        <div className="space-y-1.5 pb-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="text-gray-300">{t("bookedPlaces")}</span>
                                <span className="font-bold tabular-nums text-orange-400">{new Intl.NumberFormat(locale, { style: "percent" }).format(booked / 100)}</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label={t("bookedPlaces")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={booked}>
                                <div className="h-full rounded-full bg-orange-500 transition-[width] duration-500 motion-reduce:transition-none" style={{ width: booked + "%" }} />
                            </div>
                        </div>
                    )}
                    <p className="text-2xl font-bold leading-tight tabular-nums text-white">{price || <span className="text-sm font-normal text-gray-400">{t("priceUnavailable")}</span>}</p>
                    {signupUrl ? (
                        <a href={signupUrl} aria-label={`${bookingLabel} – ${course.name}`} className="fuego-button fuego-button-primary w-full px-4">
                            {bookingLabel} <ArrowRight size={17} aria-hidden="true" />
                        </a>
                    ) : (
                        <p className="flex min-h-12 w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm text-gray-400">
                            {t(course.signupOpen === false ? "registrationClosed" : "bookingUnavailable")}
                        </p>
                    )}
                </footer>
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
    const [day, setDay] = useState("");
    const [pricesExpanded, setPricesExpanded] = useState(false);
    const priceOverviewId = useId();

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
    const availableDays = useMemo(() => [...new Set(courses.flatMap(courseWeekdays))].sort((a, b) => a - b), [courses]);
    const visibleCourses = courses.filter((course) =>
        (!level || course.level === level) &&
        (!day || courseWeekdays(course).includes(Number(day))) &&
        [course.name, course.teachers, course.level, course.style, course.periodName].join(" ").toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale))
    );

    return (
        <div className="min-h-screen bg-fuego-surface-base pt-20 text-white sm:pt-24">
            <section className="container mx-auto max-w-6xl px-4 pb-14 pt-4 sm:pb-20 sm:pt-12">
                <header className="mx-auto mb-6 max-w-2xl text-center sm:mb-10">
                    <h1 className="fuego-title-page mb-4 text-orange-500">{t("widgetTitle")}</h1>
                    <p className="text-gray-300">{t("widgetDescription")}</p>
                </header>

                {priceOverview && (
                    <>
                        <button type="button" aria-expanded={pricesExpanded} aria-controls={priceOverviewId}
                            onClick={() => setPricesExpanded((expanded) => !expanded)}
                            className="fuego-button fuego-button-outline mb-3 w-full justify-between px-4 sm:hidden"
                        >
                            {t(pricesExpanded ? "hidePrices" : "showPrices")}
                            <ChevronDown size={18} aria-hidden="true" className={pricesExpanded ? "shrink-0 rotate-180" : "shrink-0"} />
                        </button>
                        <div id={priceOverviewId} className={pricesExpanded ? "block" : "hidden sm:block"}>
                            {priceOverview}
                        </div>
                    </>
                )}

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
                        <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#262626] p-3 sm:mb-6 sm:flex sm:flex-row sm:p-4 sm:flex-wrap sm:items-end">
                            <label className="col-span-2 flex min-w-0 flex-1 flex-col gap-1.5 text-sm text-gray-300 sm:min-w-[220px]">
                                {t("searchCourses")}
                                <span className="relative">
                                    <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchPlaceholder")} className="min-h-11 w-full rounded-lg border border-white/15 bg-[#1a1a1a] p-2.5 pl-10 text-base text-white sm:min-h-0 sm:text-sm placeholder:text-gray-400 focus:border-orange-400 focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:outline-none" />
                                </span>
                            </label>
                            {levels.length > 0 && <label className={`flex min-w-0 flex-col gap-1.5 text-sm text-gray-300 sm:min-w-[9rem] sm:max-w-[12rem] ${availableDays.length === 0 ? "col-span-2" : ""}`}>
                                {t("filterLevel")}
                                <select value={level} onChange={(event) => setLevel(event.target.value)} className="min-h-11 w-full min-w-0 rounded-lg border border-white/15 bg-[#1a1a1a] p-2.5 text-base text-white focus:border-orange-400 focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:outline-none sm:min-h-0 sm:text-sm">
                                    <option value="">{t("allLevels")}</option>
                                    {levels.map((item) => <option key={item} value={item}>{item}</option>)}
                                </select>
                            </label>}
                            {availableDays.length > 0 && <label className={`flex min-w-0 flex-col gap-1.5 text-sm text-gray-300 sm:min-w-[9rem] sm:max-w-[12rem] ${levels.length === 0 ? "col-span-2" : ""}`}>
                                {t("filterDay")}
                                <select value={day} onChange={(event) => setDay(event.target.value)} className="min-h-11 w-full min-w-0 rounded-lg border border-white/15 bg-[#1a1a1a] p-2.5 text-base text-white focus:border-orange-400 focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:outline-none sm:min-h-0 sm:text-sm">
                                    <option value="">{t("allDays")}</option>
                                    {availableDays.map((weekday) => {
                                        const name = formatWeekday(weekday, locale);
                                        return <option key={weekday} value={weekday}>{name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)}</option>;
                                    })}
                                </select>
                            </label>}
                        </div>
                        <p className="mb-4 text-sm text-gray-400" aria-live="polite">{t("courseCount", { count: visibleCourses.length })}</p>
                        {visibleCourses.length > 0 ? <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
                            {visibleCourses.map((course, index) => <CourseCard key={course.id} course={course} locale={locale} firstVisible={index === 0} />)}
                        </div> : <div className="py-10 text-center">
                            <p className="mb-4 text-gray-300">{t("noMatchingCourses")}</p>
                            <button type="button" className="font-semibold text-orange-400 underline underline-offset-4" onClick={() => { setSearch(""); setLevel(""); setDay(""); }}>{t("clearFilters")}</button>
                        </div>}
                    </>
                ))}
            </section>
        </div>
    );
}
