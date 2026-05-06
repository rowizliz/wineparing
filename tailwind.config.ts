import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeInStagger: {
          from: { opacity: '0', transform: 'translateY(20px) scale(0.97)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        slideDown: {
          from: { opacity: '0', maxHeight: '0', transform: 'translateY(-8px)' },
          to: { opacity: '1', maxHeight: '900px', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(100%)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUpFade: {
          from: { opacity: '0', transform: 'translateY(40px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 rgba(123,45,78,0)' },
          '50%': { boxShadow: '0 0 32px rgba(123,45,78,0.18)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        overlayIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.92)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        ripple: {
          to: { transform: 'scale(4)', opacity: '0' },
        },
        tiltIn: {
          from: { transform: 'perspective(800px) rotateY(8deg) scale(0.96)' },
          to: { transform: 'perspective(800px) rotateY(0deg) scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        fadeInStagger: 'fadeInStagger 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        slideDown: 'slideDown 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        slideUp: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        slideUpFade: 'slideUpFade 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        pulseGlow: 'pulseGlow 3s ease-in-out infinite',
        shimmer: 'shimmer 1.8s ease-in-out infinite',
        overlayIn: 'overlayIn 0.25s ease',
        scaleIn: 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        ripple: 'ripple 0.6s linear',
        tiltIn: 'tiltIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        float: 'float 4s ease-in-out infinite',
      },
      colors: {
        bg: '#FAFAF8',
        'bg-card': '#FFFFFF',
        'bg-card-hover': '#F6F3F1',
        surface: '#F0EDEA',
        border: '#E8E3DE',
        'border-light': '#D4CFC9',
        gold: '#B8956A',
        'gold-light': '#D7B98B',
        'gold-dark': '#8F6F45',
        'wine-red': '#7B2D4E',
        'wine-red-light': '#9E4068',
        'wine-red-dark': '#5A1E38',
        accent: '#7B2D4E',
        'accent-light': '#9E4068',
        'accent-dark': '#5A1E38',
        'white-soft': '#1A1A1A',
        muted: '#7A746E',
        'muted-light': '#5A544F',
        'text-dim': '#5A544F',
        ink: '#1A1816',
        graphite: '#2B2927',
        porcelain: '#FFFFFF',
        champagne: '#F4E7D3',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Be Vietnam Pro', 'Helvetica Neue', 'sans-serif'],
      },
      borderRadius: {
        pill: '999px',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        soft: '0 12px 40px rgba(42, 31, 22, 0.08)',
        card: '0 18px 60px rgba(42, 31, 22, 0.10)',
        glow: '0 0 40px rgba(123,45,78,0.16)',
        'inner-soft': 'inset 0 2px 8px rgba(42, 31, 22, 0.06)',
        modal: '0 -20px 80px rgba(42, 31, 22, 0.18)',
      },
    },
  },
  plugins: [],
};

export default config;
