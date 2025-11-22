/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#f2fcfd',
                    100: '#e6f9fb',
                    200: '#cbf2f6',
                    300: '#a0e6ee',
                    400: '#6cd3e1',
                    500: '#3aa6b9', // Brand Color
                    600: '#2d889b',
                    700: '#266d7d',
                    800: '#245a68',
                    900: '#214b58',
                    950: '#13303a',
                }
            }
        },
    },
    plugins: [],
}
