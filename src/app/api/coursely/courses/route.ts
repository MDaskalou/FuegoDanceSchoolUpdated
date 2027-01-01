import { NextResponse } from "next/server";
import { fetchCourselyCourses } from "@/lib/coursely";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
    try {
        const courses = await fetchCourselyCourses();
        return NextResponse.json({ courses }, { headers });
    } catch (error) {
        console.warn("Could not load Coursely courses:", error instanceof Error ? error.message : "Unknown error");
        return NextResponse.json({ error: "Courses unavailable" }, { status: 502, headers });
    }
}
