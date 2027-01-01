import type { Metadata } from "next";
import { Playfair_Display, Lato, Great_Vibes } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import "@/app/globals.css";
import Script from "next/script";
import TranslationProvider from "@/i18n/TranslationProvider";
import { Footer } from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Navbar } from "@/components/Navbar";
import initTranslations, { APP_NAMESPACES } from "@/i18n";
import { CONSENT_MODE_BOOTSTRAP } from "@/lib/consentBootstrap.mjs";
import { GTM_ID } from "@/lib/gtm";
import { buildRootMetadata } from "@/lib/seo";

const playfair = Playfair_Display({
    style: ["normal", "italic"],
    subsets: ["latin"],
    variable: "--font-playfair",
    display: "swap",
});

const lato = Lato({
    weight: ["300", "400", "700", "900"],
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
            <GoogleTagManager gtmId={GTM_ID} />
            <body
                className={`${playfair.variable} ${lato.variable} ${greatVibes.variable} font-sans bg-fuego-surface-base text-white antialiased`}
            >
                {/* beforeInteractive körs före GoogleTagManager (afterInteractive), inklusive återställning från localStorage. */}
                <Script id="google-consent-mode" strategy="beforeInteractive">
                    {CONSENT_MODE_BOOTSTRAP}
                </Script>

                {/*
                  Noscript-innehåll parsas inte som DOM när JS är på.
                  dangerouslySetInnerHTML gör att server och klient renderar samma sträng
                  och undviker hydration mismatch på iframe-elementet.
                */}
                <noscript
                    dangerouslySetInnerHTML={{
                        __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
                    }}
                />

                <TranslationProvider
                    namespaces={APP_NAMESPACES}
                    resources={resources}
                    lang={params.lang}
                >
                    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[6000] focus:rounded-xl focus:bg-orange-500 focus:px-4 focus:py-3 focus:font-bold focus:text-fuego-on-accent">
                        {params.lang === "en" ? "Skip to content" : "Hoppa till innehållet"}
                    </a>
                    <Navbar />

                    <main id="main-content" tabIndex={-1} className="min-h-screen">{children}</main>

                    <Footer />
                    <CookieConsent />
                    <WhatsAppButton />
                </TranslationProvider>
            </body>
        </html>
    );
}
