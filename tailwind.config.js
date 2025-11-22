/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter Tight', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                zinc: {
                    950: '#09090b',
                },
            },
            animation: {
                'spin-slow': 'spin 12s linear infinite',
                'gradient-x': 'gradient-x 8s ease infinite',
                'pulse-glow': 'pulse-glow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                'gradient-x': {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
                'pulse-glow': {
                    '0%, 100%': {
                        opacity: '1',
                        boxShadow: '0 0 20px rgba(59, 130, 246, 0.1)'
                    },
                    '50%': {
                        opacity: '0.8',
                        boxShadow: '0 0 30px rgba(59, 130, 246, 0.2)'
                    },
                },
            },
        },
    },
    plugins: [],
}
