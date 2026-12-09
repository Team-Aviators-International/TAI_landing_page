/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: {
          warm: '#F1ECEA',
          ink: '#1F2430',
          muted: '#938B90',
        },
        portal: {
          sky: '#C0C9D9',
          horizon: '#EFCEBE',
        },
        studio: {
          obsidian: '#101114',
          text: '#F5F5F7',
          slate: '#8E929B',
          cyan: '#38BDF8',
        },
        manifesto: {
          obsidian: '#12141B',
          muted: '#6E7180',
          bright: '#F8FAFC',
          gold: '#F59E0B',
        },
      },
    },
  },
  plugins: [],
};
