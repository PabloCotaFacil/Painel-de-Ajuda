import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Inter"',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0efff',
          500: '#0071e3',
          600: '#0066cc',
          700: '#0055b3',
          800: '#1d1d1f',
          900: '#0a0a0c',
        },
        apple: {
          blue: '#0071e3',
          blueHover: '#0077ed',
          canvas: '#f5f5f7',
          surface: '#ffffff',
          ink: '#1d1d1f',
          muted: '#6e6e73',
          darkCanvas: '#000000',
          darkSurface: '#1c1c1e',
          darkElevated: '#2c2c2e',
          darkInk: '#f5f5f7',
          darkMuted: '#a1a1a6',
        },
        accent: {
          cyan: '#06b6d4',
          teal: '#0d9488',
        },
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.22, 1, 0.36, 1)',
        'apple-spring': 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      boxShadow: {
        apple: '0 2px 12px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.03)',
        'apple-hover': '0 14px 34px -8px rgba(0, 0, 0, 0.09), 0 4px 12px -2px rgba(0, 0, 0, 0.04)',
        'apple-float': '0 24px 60px -12px rgba(0, 0, 0, 0.16), 0 4px 16px -4px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
