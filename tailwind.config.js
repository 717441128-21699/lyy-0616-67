/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1.5rem',
        lg: '2rem',
        xl: '3rem',
      },
    },
    extend: {
      colors: {
        ink: {
          950: '#0D0D0D',
          900: '#1A1A1A',
          800: '#2A2A2A',
          700: '#3D3D3D',
          600: '#525252',
          500: '#717171',
        },
        ivory: {
          50: '#FBF9F3',
          100: '#F5F1E8',
          200: '#EBE4D1',
          300: '#DCCFAE',
        },
        gold: {
          50: '#FBF6EC',
          100: '#F3E7C8',
          200: '#E6CF95',
          300: '#D4B05F',
          400: '#C89A46',
          500: '#B8894E',
          600: '#A37540',
          700: '#8B6914',
        },
        stone: {
          sage: '#5C7A7D',
          sageLight: '#8AA8AB',
        },
        status: {
          available: '#4A8B5C',
          limited: '#C67A2A',
          soldout: '#8B3A3A',
        }
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', 'Georgia', 'serif'],
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"SF Mono"', 'Consolas', 'monospace'],
      },
      spacing: {
        '18': '4.5rem',
        '128': '32rem',
        '144': '36rem',
      },
      boxShadow: {
        'art': '0 4px 24px -8px rgba(26, 26, 26, 0.12)',
        'art-hover': '0 12px 40px -12px rgba(26, 26, 26, 0.18)',
        'gold': '0 4px 20px -4px rgba(184, 137, 78, 0.35)',
      },
      borderWidth: {
        '1': '1px',
        '3': '3px',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) both',
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.4, 0, 0.2, 1) both',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGold: {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(184,137,78,0.5)' },
          '50%': { boxShadow: '0 0 0 12px rgba(184,137,78,0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backgroundImage: {
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
        'grain': "linear-gradient(135deg, rgba(184,137,78,0.03) 0%, rgba(26,26,26,0.02) 100%)",
      },
    },
  },
  plugins: [],
};
