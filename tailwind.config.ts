import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'

const config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-purple': '#7C5CFF',
        'brand-purple-dark': '#5B3DF5',
        'brand-dark': '#0F172A',
        'brand-black': '#111827',
        'brand-white': '#FFFFFF',
        'brand-gray': '#E5E7EB',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        'card-foreground': 'hsl(var(--card-foreground))',
        popover: 'hsl(var(--popover))',
        'popover-foreground': 'hsl(var(--popover-foreground))',
        muted: 'hsl(var(--muted))',
        'muted-foreground': 'hsl(var(--muted-foreground))',
        accent: 'hsl(var(--accent))',
        'accent-foreground': 'hsl(var(--accent-foreground))',
        destructive: 'hsl(var(--destructive))',
        'destructive-foreground': 'hsl(var(--destructive-foreground))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', ...defaultTheme.fontFamily.sans],
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        md: '8px',
        lg: '16px',
        xl: '24px',
      },
      boxShadow: {
        'glass': 'rgba(31, 41, 55, 0.1) 0 1px 3px 0, rgba(31, 41, 55, 0.06) 0 1px 2px 0',
        'glass-lg': 'rgba(31, 41, 55, 0.15) 0 10px 15px -3px, rgba(31, 41, 55, 0.1) 0 4px 6px -2px',
      },
    },
  },
  plugins: [
    require('tailwindcss/plugin')(function ({ addBase, e, theme }) {
      addBase({
        ':root': {
          '--radius': '0.5rem',
          '--background': '15 23 42',
          '--foreground': '255 255 255',
          '--card': '17 24 39',
          '--card-foreground': '255 255 255',
          '--popover': '17 24 39',
          '--popover-foreground': '255 255 255',
          '--muted': '107 114 128',
          '--muted-foreground': '31 41 55',
          '--accent': '124 92 255',
          '--accent-foreground': '255 255 255',
          '--destructive': '239 68 68',
          '--destructive-foreground': '255 255 255',
          '--border': '55 65 81',
          '--input': '31 41 55',
          '--ring': '124 92 255',
        },
      })
    }),
  ],
} satisfies Config

export default config
