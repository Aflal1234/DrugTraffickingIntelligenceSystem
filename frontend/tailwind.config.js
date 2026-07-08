/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0F172A", // slate-900
        sidebar: "#111827",    // gray-900
        card: "#1E293B",       // slate-800
        primary: "#2563EB",    // blue-600
        success: "#10B981",    // emerald-500
        warning: "#F59E0B",    // amber-500
        danger: "#EF4444",     // red-500
        textLight: "#F8FAFC",  // slate-50
        textMuted: "#94A3B8"   // slate-400
      }
    },
  },
  plugins: [],
}
