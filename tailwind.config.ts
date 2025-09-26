import type { Config } from 'tailwindcss'
import plugin from 'tailwindcss/plugin'
import formsPlugin from '@tailwindcss/forms'
import typographyPlugin from '@tailwindcss/typography'
import containerQueriesPlugin from '@tailwindcss/container-queries'

// Design token system
const designTokens = {
  colors: {
    // Brand Colors
    brand: {
      primary: '#0f172a',   // Slate-900
      secondary: '#1e40af', // Blue-700
      accent: '#38bdf8',    // Sky-400
      tertiary: '#10b981', // Emerald-500
    },
    // Semantic Colors
    semantic: {
      success: '#10b981',   // Emerald-500
      warning: '#f59e0b',   // Amber-500
      error: '#ef4444',     // Red-500
      info: '#3b82f6',      // Blue-500
    },
    // Neutral Palette
    neutral: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
      950: '#020617',
    },
    // Surface Colors
    surface: {
      background: '#ffffff',
      foreground: '#0f172a',
      muted: '#f8fafc',
      'muted-foreground': '#64748b',
      card: '#ffffff',
      'card-foreground': '#0f172a',
      popover: '#ffffff',
      'popover-foreground': '#0f172a',
      border: '#e2e8f0',
      input: '#e2e8f0',
      ring: '#3b82f6',
    }
  },
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
    '4xl': '5rem',   // 80px
    '5xl': '6rem',   // 96px
  },
  typography: {
    fontFamily: {
      sans: ['Inter Variable', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      mono: ['JetBrains Mono Variable', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      display: ['Cal Sans', 'Inter Variable', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
    },
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem' }],     // 12px
      sm: ['0.875rem', { lineHeight: '1.25rem' }], // 14px
      base: ['1rem', { lineHeight: '1.5rem' }],    // 16px
      lg: ['1.125rem', { lineHeight: '1.75rem' }], // 18px
      xl: ['1.25rem', { lineHeight: '1.75rem' }],  // 20px
      '2xl': ['1.5rem', { lineHeight: '2rem' }],   // 24px
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
      '4xl': ['2.25rem', { lineHeight: '2.5rem' }],   // 36px
      '5xl': ['3rem', { lineHeight: '1' }],           // 48px
      '6xl': ['3.75rem', { lineHeight: '1' }],        // 60px
      '7xl': ['4.5rem', { lineHeight: '1' }],         // 72px
      '8xl': ['6rem', { lineHeight: '1' }],           // 96px
      '9xl': ['8rem', { lineHeight: '1' }],           // 128px
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
      black: '900',
    }
  },
  borderRadius: {
    none: '0',
    xs: '0.125rem',   // 2px
    sm: '0.25rem',    // 4px
    base: '0.375rem', // 6px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.5rem',  // 24px
    '3xl': '2rem',    // 32px
    full: '9999px',
  },
  boxShadow: {
    xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    base: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    md: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    lg: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    xl: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    glow: '0 0 20px rgb(59 130 246 / 0.3)',
  },
  animation: {
    // Performance-optimized animations
    'fade-in': 'fadeIn 0.5s ease-in-out',
    'fade-out': 'fadeOut 0.5s ease-in-out',
    'slide-up': 'slideUp 0.3s ease-out',
    'slide-down': 'slideDown 0.3s ease-out',
    'scale-in': 'scaleIn 0.2s ease-out',
    'scale-out': 'scaleOut 0.2s ease-in',
    'bounce-gentle': 'bounceGentle 0.6s ease-out',
    'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
  }
}

const config: Config = {
  content: [
    './src/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
    './ui/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        // Design system colors
        ...designTokens.colors.brand,
        ...designTokens.colors.semantic,
        ...designTokens.colors.surface,
        
        // Legacy support
        primary: designTokens.colors.brand.primary,
        accent: designTokens.colors.brand.accent,
        
        // Additional UI colors
        destructive: {
          DEFAULT: designTokens.colors.semantic.error,
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: designTokens.colors.neutral[100],
          foreground: designTokens.colors.neutral[900],
        },
      },
      
      // Enhanced typography
      fontFamily: designTokens.typography.fontFamily,
      fontSize: designTokens.typography.fontSize,
      fontWeight: designTokens.typography.fontWeight,
      
      // Enhanced spacing
      spacing: designTokens.spacing,
      
      // Enhanced border radius
      borderRadius: designTokens.borderRadius,
      
      // Enhanced shadows
      boxShadow: designTokens.boxShadow,
      
      // Animation keyframes
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        scaleOut: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.9)', opacity: '0' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      
      // Animation utilities
      animation: designTokens.animation,
      
      // Enhanced backdrop blur
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        base: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      
      // Grid system
      gridTemplateColumns: {
        'auto-fit': 'repeat(auto-fit, minmax(0, 1fr))',
        'auto-fill': 'repeat(auto-fill, minmax(0, 1fr))',
      },
    },
  },
  plugins: [
    // Custom utility plugin
    plugin(function({ addUtilities, theme }) {
      // Glass morphism utilities
      addUtilities({
        '.glass': {
          'backdrop-filter': 'blur(16px) saturate(180%)',
          'background-color': 'rgba(255, 255, 255, 0.75)',
          'border': '1px solid rgba(255, 255, 255, 0.125)',
        },
        '.glass-dark': {
          'backdrop-filter': 'blur(16px) saturate(180%)',
          'background-color': 'rgba(15, 23, 42, 0.75)',
          'border': '1px solid rgba(255, 255, 255, 0.125)',
        },
      })
      
      // Focus ring utilities
      addUtilities({
        '.focus-ring': {
          '&:focus-visible': {
            'outline': '2px solid transparent',
            'outline-offset': '2px',
            'box-shadow': `0 0 0 2px ${theme('colors.ring')}`,
          },
        },
      })
      
      // Text gradient utilities
      addUtilities({
        '.text-gradient': {
          'background': 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
          'background-clip': 'text',
          'color': 'transparent',
        },
      })
    }),
    
    // Forms plugin for better form styling
    formsPlugin,
    
    // Typography plugin for rich text
    typographyPlugin,
    
    // Container queries
    containerQueriesPlugin,
  ],
}

export default config