export const REVIEW_PLATFORMS = {
    google: {
        name: "Google Reviews",
        href: "https://www.google.com/maps/place/FuegoDanceSchool/",
        rating: 4.9,
    },
    trustpilot: {
        name: "Trustpilot",
        href: "https://se.trustpilot.com/review/fuegodanceschool.com",
        rating: 4.5,
    },
} as const;

export function formatReviewRating(rating: number, lang: string) {
    return new Intl.NumberFormat(lang.startsWith("en") ? "en-GB" : "sv-SE", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    }).format(rating);
}
