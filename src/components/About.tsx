import Link from "next/link";
import { FaCircle } from "react-icons/fa";
import Image from "next/image";
import { getServerT } from "@/i18n";
import aboutLeft from "../../public/img/About/Aboutleft1.jpg";
import aboutRight from "../../public/img/About/Aboutright1.jpg";
import about6 from "../../public/img/About/About6.jpg";
import about7 from "../../public/img/About/About7.jpg";
import about8 from "../../public/img/About/About8.jpg";

interface AboutProps {
    lang: string;
}

export default async function About({ lang }: AboutProps) {
    const t = await getServerT(lang, "aboutTranslation");

    const cardBaseClasses = "p-4 sm:p-8 rounded-xl shadow-xl backdrop-blur-sm";
    const uniquePoints = [t("uniquePoint1"), t("uniquePoint2")];
    const studentGoals = [t("goalPoint1"), t("goalPoint2"), t("goalPoint3"), t("goalPoint4")];

    return (
        <section
            id="about-section"
            className="relative scroll-mt-28 overflow-x-hidden bg-fuego-surface-base py-12 text-white sm:py-24"
        >
            {/* Side images are positioned against the SECTION, not the text column */}
            <div className="absolute left-0 top-[15%] z-10 hidden h-80 w-64 -rotate-2 overflow-hidden rounded-xl shadow-2xl ring-2 ring-orange-500 ring-offset-2 ring-offset-fuego-surface-base md:block md:h-96 md:w-80 lg:top-1/4">
                <div className="relative h-full w-full">
                    <Image
                        src={aboutLeft}
                        alt={t("aboutImgLeftAlt")}
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                        sizes="(max-width: 768px) 0vw, 320px"
                        placeholder="blur"
                    />
                </div>
            </div>

            <div className="absolute left-0 top-[65%] z-10 hidden w-64 grid-cols-2 gap-2 md:grid md:w-80">
                <div className="relative row-span-2 h-64 overflow-hidden rounded-lg border-2 border-orange-500/50 shadow-lg rotate-[-2deg] md:h-72">
                    <Image
                        src={about8}
                        alt="Fuego moment large"
                        fill
                        className="object-cover transition-transform duration-700 hover:scale-110"
                        sizes="200px"
                        placeholder="blur"
                    />
                </div>
                <div className="relative h-32 overflow-hidden rounded-lg border-2 border-orange-500/50 shadow-lg rotate-[2deg] md:h-36">
                    <Image
                        src={about6}
                        alt="Fuego moment small 1"
                        fill
                        className="object-cover object-top transition-transform duration-700 hover:scale-110"
                        sizes="150px"
                        placeholder="blur"
                    />
                </div>
                <div className="relative h-32 overflow-hidden rounded-lg border-2 border-orange-500/50 shadow-lg rotate-[-1deg] md:h-36">
                    <Image
                        src={about7}
                        alt="Fuego moment small 2"
                        fill
                        className="object-cover transition-transform duration-700 hover:scale-110"
                        sizes="150px"
                        placeholder="blur"
                    />
                </div>
            </div>

            <div className="absolute right-0 top-1/3 z-10 hidden h-80 w-64 rotate-2 overflow-hidden rounded-xl shadow-2xl ring-2 ring-orange-500 ring-offset-2 ring-offset-fuego-surface-base md:top-1/2 md:block md:h-96 md:w-80">
                <div className="relative h-full w-full">
                    <Image
                        src={aboutRight}
                        alt={t("aboutImgRightAlt")}
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                        sizes="(max-width: 768px) 0vw, 320px"
                        placeholder="blur"
                    />
                </div>
            </div>

            <div className="container relative z-20 mx-auto max-w-5xl px-4">
                <h2 data-fuego-reveal className="fuego-title-section mb-10 text-center text-orange-500 drop-shadow-lg">
                    {t("aboutTitle")}
                </h2>

                <div data-fuego-reveal className={`mx-auto mb-6 max-w-3xl sm:mb-16 border border-white/10 bg-[#262626]/90 ${cardBaseClasses}`}>
                    <p className="fuego-body-copy mb-6 text-gray-200">{t("aboutText1")}</p>
                    <p className="fuego-body-copy mb-6 text-gray-200">{t("aboutText2")}</p>
                    <p className="fuego-body-copy text-gray-200">{t("aboutText3")}</p>
                </div>

                <h3 data-fuego-reveal className="fuego-title-subsection mb-8 text-center drop-shadow-md">
                    {t("uniqueTitle")}
                </h3>
                <div data-fuego-reveal className={`mx-auto mb-6 max-w-3xl sm:mb-16 border border-white/10 bg-[#262626]/90 ${cardBaseClasses}`}>
                    <ul className="space-y-4 sm:space-y-6">
                        {uniquePoints.map((point, index) => (
                            <li key={index} className="flex items-start">
                                <FaCircle className="mr-3 mt-2 h-2 w-2 flex-shrink-0 text-orange-500" />
                                <span className="fuego-body-copy text-gray-200">{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <h3 data-fuego-reveal className="fuego-title-subsection mb-8 text-center drop-shadow-md">
                    {t("studentGoalTitle")}
                </h3>
                <div data-fuego-reveal className={`mx-auto mb-6 max-w-3xl sm:mb-16 border border-white/10 bg-[#262626]/90 ${cardBaseClasses}`}>
                    <ul className="space-y-4 sm:space-y-6">
                        {studentGoals.map((goal, index) => (
                            <li key={index} className="flex items-start">
                                <FaCircle className="mr-3 mt-2 h-2 w-2 flex-shrink-0 text-orange-500" />
                                <span className="fuego-body-copy text-gray-200">{goal}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-12 text-center">
                    <Link
                        href={`/${lang}/instructors`}
                        className="fuego-button fuego-button-secondary fuego-button-large"
                    >
                        {t("ctaInstructor")}
                    </Link>
                </div>
            </div>
        </section>
    );
}
