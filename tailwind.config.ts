import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Fuego's warm orange scale, shared by every orange utility.
                orange: {
                    50: '#fff7ed',
                    100: '#ffedd9',
                    200: '#ffd8b2',
                    300: '#ffc28a',
                    400: '#ffaa60',
                    500: 'rgb(var(--fuego-orange-rgb) / <alpha-value>)',
                    600: 'rgb(var(--fuego-orange-darker-rgb) / <alpha-value>)',
                    700: '#d36b13',
                    800: '#a94e12',
                    900: '#78380f',
                    950: '#45200c',
                },
                'fuego-surface': {
                    base: 'var(--fuego-surface-base)',
                    raised: 'var(--fuego-surface-raised)',
                    warm: 'var(--fuego-surface-warm)',
                    deep: 'var(--fuego-surface-deep)',
                },
                'fuego-orange': 'rgb(var(--fuego-orange-rgb) / <alpha-value>)',
                'fuego-on-accent': '#181818',
                'fuego-orange-darker': 'rgb(var(--fuego-orange-darker-rgb) / <alpha-value>)',
            },
            fontFamily: {
                sans: ['var(--font-lato)', 'Arial', 'sans-serif'],
                serif: ['var(--font-playfair)', 'Georgia', 'serif'],
                playfair: ['var(--font-playfair)', 'Georgia', 'serif'],
                'great-vibes': ['var(--font-greatvibes)', 'cursive'],
            },
            keyframes: {
                fadeSlideUp: {
                    '0%': {opacity: '0', transform: 'translateY(20px)'},
                    '100%': {opacity: '1', transform: 'translateY(0)'},
                },
                // --- NYTT FÖR INSTAGRAM FEED ---
                scroll: {
                    '0%': { transform: 'translateX(0)' },
                    '100%': { transform: 'translateX(-50%)' },
                },
            },
            animation: {
                'fadeSlideUp': 'fadeSlideUp 0.6s ease-out forwards',

                // Animation för Huvudrubrik (Startar direkt)
                'hero-title': 'fadeSlideUp 0.8s ease-out forwards',

                // Animation för Underrubrik (Startar efter 0.2s)
                'hero-subtitle': 'fadeSlideUp 0.8s ease-out 0.2s forwards',

                // Animation för CTA-gruppen (Startar efter 0.4s)
                'hero-cta': 'fadeSlideUp 0.8s ease-out 0.4s forwards',

                // --- NYTT FÖR INSTAGRAM FEED ---
                // Ändra "40s" om du vill att det ska gå snabbare eller långsammare
                'scroll': 'scroll 40s linear infinite',
            }
        }
    },
    plugins: [],
}

export default config