import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COURSE_KEYS, validateRegistration } from "../src/lib/openHouseShared.mjs";

const locale = (lang, name) => JSON.parse(readFileSync(
    new URL(`../public/locales/${lang}/${name}Translation.json`, import.meta.url), "utf8"
).replace(/^\uFEFF/, ""));

const expectedSchedule = [
    ["dayMonday", "18:00–19:00", "Level 4 Technique", "Mikael & Johanna"],
    ["dayMonday", "19:05–20:05", "Level 4", "Mikael & Johanna"],
    ["dayMonday", "20:10–21:10", "Foundation Couple", "Mikael & Johanna"],
    ["dayTuesday", "18:00–19:00", "Level 2", "Mikael & Ines"],
    ["dayTuesday", "19:05–20:05", "Foundation Solo", "Mikael"],
    ["dayTuesday", "20:10–21:10", "Footwork", "Mikael"],
    ["dayWednesday", "18:00–19:00", "Level 3 Technique", "Andris & Lisa"],
    ["dayWednesday", "19:05–20:05", "Level 3", "Andris & Lisa"],
    ["dayThursday", "18:00–19:00", "Level 1", "Feras & Sasha"],
    ["dayThursday", "19:05–21:05", "Level 5", "Mikael & Irina"],
    ["daySunday", "16:00–17:00", "Party Workshop", ""],
    ["daySunday", "17:00–20:00", "Social Dance", ""],
];

for (const lang of ["sv", "en"]) {
    const schedule = locale(lang, "schedule");
    const prices = locale(lang, "price");
    const feature = locale(lang, "feature");
    const openhouse = locale(lang, "openhouse");
    const faq = locale(lang, "faq");
    assert.deepEqual(schedule.courses.map(({ dayKey, time, name, instructors }) => [dayKey, time, name, instructors]), expectedSchedule);
    assert.match(schedule.schedulePreamble, /2027.*4–13.*10/);
    assert.match(schedule.openHouseInfo, /3/);
    assert.equal(schedule.courses.find((course) => course.name === "Level 5").noteKey, "noteLevel5Application");
    assert.ok(schedule.courses.filter((course) => course.dayKey === "daySunday").every((course) => course.isDropIn));
    assert.deepEqual(prices.courses.filter((course) => course.count).map(({ count, price, saving = 0 }) => [count, price, saving]),
        Array.from({ length: 5 }, (_, i) => [i + 1, 1200 + i * 900, i * 300]));
    assert.equal(prices.courses.find((course) => course.labelKey === "level5Label").price, 2200);
    assert.deepEqual(prices.dropInItems.map((item) => item.price), [120, 80]);
    assert.match(prices.discountStudent, /10/);
    assert.match(prices.discountCouple, /15.*Level 5/);
    assert.equal(feature.guidedSocial.time, "17:00–20:00");
    assert.equal(feature.guidedSocial.workshopTime, "16:00–17:00");
    assert.deepEqual(Object.keys(openhouse.courseLabels).sort(), [...COURSE_KEYS].sort());
    assert.match(openhouse.formTitle, /3/);
    assert.match(faq.categories[2].questions[0].a, /2027.*10.*4–13/);
    assert.match(faq.categories[3].questions[0].a, /2[ ,]200/);
    assert.match(faq.categories[3].questions[3].a, /15.*Level 5/);
    assert.doesNotMatch(JSON.stringify(faq), /(?:vecka|weeks?) 49/);
}

const registration = {
    registrationId: "8b6f5c2e-1a4d-4f8b-9c3e-123456789abc",
    name: "Test Person", email: "test@example.com", role: "lead",
    referral: "other", language: "sv", message: "",
    courses: ["foundation-couple", "foundation-solo", "footwork"],
};
assert.equal(validateRegistration(registration).ok, true);
assert.equal(validateRegistration({ ...registration, courses: ["level-5"] }).ok, false);
assert.equal(validateRegistration({ ...registration, courses: ["advanced-foundation"] }).ok, true);
for (const env of ["production", "test"]) {
    const code = readFileSync(new URL(`./open-house-${env}/Code.gs`, import.meta.url), "utf8");
    for (const key of COURSE_KEYS) assert.ok(code.includes(`"${key}": true`), `Missing ${key} in ${env} Apps Script`);
}
console.log("Spring 2027 schedule, prices, locales and Open House course tests passed.");
