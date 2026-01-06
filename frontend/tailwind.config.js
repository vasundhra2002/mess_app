/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Futuristic Dark Palette
                background: "#0f172a", // Slate 900
                surface: "#1e293b",    // Slate 800
                primary: "#06b6d4",    // Cyan 500
                secondary: "#8b5cf6",  // Violet 500
                accent: "#f472b6",     // Pink 400
                // Text
                "text-primary": "#f8fafc",
                "text-secondary": "#94a3b8",
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                display: ['Orbitron', 'sans-serif'], // For headers if we want extra futuristic feel, need to import or just use sans for now
            },
            boxShadow: {
                'neon': '0 0 5px theme("colors.primary"), 0 0 20px theme("colors.primary")',
                'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
            }
        },
    },
    plugins: [],
}
