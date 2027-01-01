import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

// Transpile the pure TypeScript API adapter in memory so the tests also run on Node 20.
const source = readFileSync(new URL("../src/lib/coursely.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { parseCourselyCourses, fetchCourselyCourses } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const course = {
    id: "course-1",
    name: "Bachata level 1",
    description: "Learn the basics of Bachata.",
    status: "active",
    type: "Course",
    style: "Bachata",
    level: "Beginner",
    startDate: "2027-01-25",
    endDate: "2027-03-29",
    period: { name: "VT 2027" },
    weekdayTimes: [
        { weekday: 5, startTime: "20:00", endTime: "21:00" },
        { weekday: 3, startTime: "18:00", endTime: "19:00" },
    ],
    price: 1200,
    signupOpen: true,
    registrationStatus: "open",
    spotsLeft: 8,
    signupUrl: "https://app.coursely.se/dance-school/register/bachata",
    bannerUrl: "https://example.com/banners/bachata.jpg",
};
const payload = {
    client: { currency: "SEK" },
    classes: [
        course,
        { ...course, id: "draft", status: "draft" },
        { ...course, id: "party", type: "Event" },
        { ...course, id: "closed", name: "Closed course", signupOpen: false, spotsLeft: 0 },
        { ...course, id: "free", name: "Free course", price: 0, spotsLeft: null, signupUrl: "javascript:alert(1)" },
    ],
};

const parsed = parseCourselyCourses(payload);
assert.equal(parsed.length, 3);
const active = parsed.find((item) => item.id === "course-1");
assert.equal(active.price, 1200);
assert.equal(active.description, course.description);
assert.equal(active.currency, "SEK");
assert.equal(active.periodName, "VT 2027");
assert.equal(active.spotsLeft, 8);
assert.equal(active.bookedPercentage, 80);
assert.equal(active.signupUrl, course.signupUrl);
assert.equal(active.bannerUrl, course.bannerUrl);
assert.deepEqual(active.weekdayTimes.map((time) => time.weekday), [3, 5]);
assert.equal(parsed.find((item) => item.id === "closed").signupOpen, false);
assert.equal(parsed.find((item) => item.id === "closed").spotsLeft, 0);
assert.equal(parsed.find((item) => item.id === "closed").bookedPercentage, 100);
assert.equal(parsed.find((item) => item.id === "free").price, 0);
assert.equal(parsed.find((item) => item.id === "free").spotsLeft, null);
assert.equal(parsed.find((item) => item.id === "free").bookedPercentage, null);
assert.equal(parsed.find((item) => item.id === "free").signupUrl, null);
assert.equal(parseCourselyCourses({ classes: [] }).length, 0);
assert.throws(() => parseCourselyCourses({ error: "Unavailable" }));
assert.throws(() => parseCourselyCourses({ classes: [{ ...course, id: "" }] }));

const percentage = (fields) => parseCourselyCourses({ classes: [{ ...course, ...fields }] })[0].bookedPercentage;
assert.equal(percentage({ spotsLeft: 10 }), 75);
assert.equal(percentage({ spotsLeft: 40 }), 0);
assert.equal(percentage({ name: "Bachata Level 5", level: "Advanced", spotsLeft: 5 }), 75);
assert.equal(percentage({ name: "Nivå 5", level: "", spotsLeft: 5 }), 75);
assert.equal(percentage({ name: "Nivå 5", level: "", spotsLeft: 21 }), null);
assert.equal(percentage({ level: "Level 5", spotsLeft: 10 }), 50);
assert.equal(percentage({ level: "5", spotsLeft: 20 }), 0);
assert.equal(percentage({ name: "Level 50", spotsLeft: 10 }), 75);
assert.equal(percentage({ capacity: 32, spotsLeft: 8 }), 75);
assert.equal(percentage({ maxParticipants: 20, spotsLeft: 5 }), 75);
assert.equal(percentage({ capacity: 40, maxParticipants: 20, spotsLeft: 5 }), null);
assert.equal(percentage({ spotsLeft: 41 }), null);
assert.equal(percentage({ spotsLeft: -1 }), null);
assert.equal(percentage({ spotsLeft: null }), null);
assert.equal(percentage({ capacity: 1000, spotsLeft: 1 }), 99);

const banner = (value) => parseCourselyCourses({ classes: [{ ...course, bannerUrl: value }] })[0].bannerUrl;
assert.equal(banner(undefined), null);
assert.equal(banner(null), null);
assert.equal(banner(""), null);
assert.equal(banner("https://cdn.example.com/image.webp"), "https://cdn.example.com/image.webp");
assert.equal(banner("http://example.com/image.jpg"), null);
assert.equal(banner("javascript:alert(1)"), null);
assert.equal(banner("https://user:password@example.com/image.jpg"), null);

const description = (value) => parseCourselyCourses({ classes: [{ ...course, description: value }] })[0].description;
assert.equal(description(undefined), "");
assert.equal(description(null), "");
assert.equal(description("   "), "");
assert.equal(description({ text: "Invalid" }), "");
assert.equal(description("  First line.\nSecond line.  "), "First line.\nSecond line.");

const orderedNames = [
    "Nivå 1", "Level 2", "Nivå 3", "Nivå 3 Teknik", "Level 4", "Level 4 Technique",
    "Nivå 5", "Foundations Solo", "Foundation Couple", "Footwork", "New course",
];
const shuffledClasses = [...orderedNames].reverse().map((name, index) => ({
    ...course,
    id: `ordered-${index}`,
    name,
    level: "",
    startDate: `2027-01-${String(index + 1).padStart(2, "0")}`,
}));
assert.deepEqual(parseCourselyCourses({ classes: shuffledClasses }).map((item) => item.name), orderedNames);

const result = await fetchCourselyCourses(async (url, options) => {
    const requestUrl = new URL(url);
    assert.equal(requestUrl.hostname, "app.coursely.se");
    assert.equal(requestUrl.pathname, "/api/public/classes/FuegoDance");
    assert.equal(requestUrl.searchParams.get("type"), "Course");
    assert.equal(requestUrl.searchParams.get("statuses"), "active");
    assert.equal(options.cache, "no-store");
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json(payload);
});
assert.deepEqual(result, parsed);
await assert.rejects(() => fetchCourselyCourses(async () => new Response(null, { status: 503 })), /HTTP 503/);
await assert.rejects(() => fetchCourselyCourses(async () => Response.json({ error: "Unavailable" })));
await assert.rejects(() => fetchCourselyCourses(async () => { throw new Error("Network failure"); }), /Network failure/);

console.log("Coursely course parsing, filters, booking URLs, availability and upstream error tests passed.");
