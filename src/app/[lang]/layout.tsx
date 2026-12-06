import type { Metadata } from "next";
import { Playfair_Display, Lato, Great_Vibes } from "next/font/google";
import ConsentAnalytics from "@/components/ConsentAnalytics";
import "@/app/globals.css";
import Script from "next/script";
import TranslationProvider from "@/i18n/TranslationProvider";
import { Footer } from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import { Navbar } from "@/components/Navbar";
import initTranslations, { APP_NAMESPACES } from "@/i18n";
import { buildConsentBootstrap } from "@/lib/consentBootstrap.mjs";
import { ANALYTICS_ENABLED, GA4_ID, GTM_ID } from "@/lib/gtm";
import { buildRootMetadata } from "@/lib/seo";

const playfair = Playfair_Display({
    subsets: ["latin"],
    variable: "--font-playfair",
    display: "swap",
});

const lato = Lato({
    weight: ["300", "400", "700"],
    subsets: ["latin"],
    variable: "--font-lato",
    display: "swap",
});

const greatVibes = Great_Vibes({
    weight: ["400"],
    subsets: ["latin"],
    variable: "--font-greatvibes",
    display: "swap",
});

export async function generateMetadata({
    params,
}: {
    params: { lang: string };
}): Promise<Metadata> {
    return buildRootMetadata({ lang: params.lang });
}

interface RootLayoutProps {
    children: React.ReactNode;
    params: {
        lang: string;
    };
}

export default async function RootLayout({
    children,
    params,
}: RootLayoutProps) {
    const { resources } = await initTranslations(params.lang, APP_NAMESPACES);

    return (
        <html lang={params.lang} className="scroll-smooth">
            <body
                className={`${playfair.variable} ${lato.variable} ${greatVibes.variable} font-sans bg-[#121212] text-white antialiased`}
            >
                {/* Establish the consent gate before any optional tag can load. */}
                <Script id="google-consent-mode" strategy="beforeInteractive">
                    {buildConsentBootstrap(GA4_ID)}
                </Script>

                <ConsentAnalytics gtmId={GTM_ID} enabled={ANALYTICS_ENABLED} />

                <TranslationProvider
                    namespaces={APP_NAMESPACES}
                    resources={resources}
                    lang={params.lang}
                >
                    <Navbar />

                    <main className="min-h-screen">{children}</main>

                    <Footer />
                    <CookieConsent />
                </TranslationProvider>
            </body>
        </html>
    );
}
