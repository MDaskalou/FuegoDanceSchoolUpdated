export interface CourselyWeekdayTime {
    weekday: number;
    startTime: string;
    endTime: string;
}

export interface CourselyCourse {
    id: string;
    name: string;
    description: string;
    style: string;
    level: string;
    periodName: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    weekdayTimes: CourselyWeekdayTime[];
    room: string;
    city: string;
    teachers: string;
    price: number | null;
    currency: string;
    signupOpen: boolean | null;
    registrationStatus: string;
    spotsLeft: number | null;
    bookedPercentage: number | null;
    signupUrl: string | null;
    bannerUrl: string | null;
}

const endpoint = "https://app.coursely.se/api/public/classes/FuegoDance?type=Course&statuses=active";

function record(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === "object" && !Array.isArray(value)
        ? value as Record<string, unknown>
        : null;
}

const string = (value: unknown) => typeof value === "string" ? value.trim() : "";
const amount = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
const count = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;

/** Fuego's default caps apply when Coursely does not provide a total capacity. */
function bookedPercentage(item: Record<string, unknown>, spotsLeft: number | null): number | null {
    const capacities = [count(item.capacity), count(item.maxParticipants)].filter((value): value is number => value !== null && value > 0);
    const levelFiveLabel = /\b(?:level|nivå|l)[\s-]*5\b/i;
    const isLevelFive = string(item.level) === "5" || levelFiveLabel.test(string(item.level)) || levelFiveLabel.test(string(item.name));
    const capacity = capacities[0] ?? (isLevelFive ? 20 : 40);
    if (capacities.some((value) => value !== capacity) || spotsLeft === null || spotsLeft > capacity) return null;
    // Never round up to 100% when places are still available.
    return Math.floor((100 * (capacity - spotsLeft)) / capacity);
}

function currencyCode(value: unknown) {
    const code = string(value).toUpperCase();
    return /^[A-Z]{3}$/.test(code) ? code : "";
}

function bookingUrl(value: unknown): string | null {
    try {
        const url = new URL(string(value));
        return url.origin === "https://app.coursely.se" && !url.username && !url.password ? url.href : null;
    } catch {
        return null;
    }
}

/** Coursely banners can be hosted on its own domain or a separate image CDN. */
function imageUrl(value: unknown): string | null {
    try {
        const url = new URL(string(value));
        return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
    } catch {
        return null;
    }
}

function parseWeekdayTimes(value: unknown): CourselyWeekdayTime[] {
    if (!Array.isArray(value)) return [];

    return value.flatMap((item) => {
        const day = record(item);
        if (!day || typeof day.weekday !== "number" || !Number.isInteger(day.weekday) || day.weekday < 0 || day.weekday > 7) return [];
        const startTime = string(day.startTime);
        const endTime = string(day.endTime);
        if (!startTime || !endTime) return [];
        return [{ weekday: day.weekday || 7, startTime, endTime }];
    }).sort((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime));
}

/** Fuego's display order is independent of the weekday a course starts on. */
function courseSortRank(course: CourselyCourse): number {
    const name = course.name.normalize("NFC");
    if (/\bfootwork\b/i.test(name)) return 70;
    if (/\bfoundations?\b/i.test(name)) {
        if (/\bsolo\b/i.test(name)) return 60;
        if (/\b(?:couples?|par)\b/i.test(name)) return 61;
        return 62;
    }

    const levelPattern = /\b(?:level|nivå|l)[\s-]*([1-5])\b/i;
    const level = course.level.normalize("NFC");
    const number = name.match(levelPattern)?.[1] ?? level.match(levelPattern)?.[1] ?? (/^[1-5]$/.test(level) ? level : undefined);
    if (number) {
        const technique = /\b(?:technique|teknik)\w*/i.test(name);
        return Number(number) * 10 + (technique ? 1 : 0);
    }

    return 100;
}

/** Treat the public API as untrusted input and expose only active courses. */
export function parseCourselyCourses(payload: unknown): CourselyCourse[] {
    const response = record(payload);
    if (!response || !Array.isArray(response.classes)) {
        throw new Error("Unexpected Coursely response: missing classes array");
    }

    const defaultCurrency = currencyCode(record(response.client)?.currency);
    const courses = new Map<string, CourselyCourse>();

    for (const value of response.classes) {
        const item = record(value);
        if (!item || !string(item.type) || !string(item.status)) {
            throw new Error("Unexpected Coursely response: missing class type or status");
        }
        if (string(item.type).toLowerCase() !== "course" || string(item.status).toLowerCase() !== "active") continue;

        const id = string(item.id);
        const name = string(item.name);
        if (!id || !name) throw new Error("Unexpected Coursely response: missing course identity");
        const spotsLeft = count(item.spotsLeft);

        courses.set(id, {
            id,
            name,
            description: string(item.description),
            style: string(item.style),
            level: string(item.level),
            periodName: string(record(item.period)?.name),
            startDate: string(item.startDate),
            endDate: string(item.endDate),
            startTime: string(item.startTime),
            endTime: string(item.endTime),
            weekdayTimes: parseWeekdayTimes(item.weekdayTimes),
            room: string(item.room),
            city: string(item.city),
            teachers: string(item.teachers),
            price: amount(item.price),
            currency: currencyCode(item.currency) || defaultCurrency,
            signupOpen: typeof item.signupOpen === "boolean" ? item.signupOpen : null,
            registrationStatus: string(item.registrationStatus).toLowerCase(),
            spotsLeft,
            bookedPercentage: bookedPercentage(item, spotsLeft),
            signupUrl: bookingUrl(item.signupUrl),
            bannerUrl: imageUrl(item.bannerUrl),
        });
    }

    return [...courses.values()].sort((a, b) =>
        courseSortRank(a) - courseSortRank(b) ||
        (a.startDate || "9999").localeCompare(b.startDate || "9999") ||
        a.startTime.localeCompare(b.startTime) || a.name.localeCompare(b.name)
    );
}

/** No credentials or user-controlled upstream URLs are needed. */
export async function fetchCourselyCourses(fetcher: typeof fetch = fetch): Promise<CourselyCourse[]> {
    const response = await fetcher(endpoint, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
        redirect: "error",
    });
    if (!response.ok) throw new Error(`Coursely returned HTTP ${response.status}`);
    return parseCourselyCourses(await response.json());
}
