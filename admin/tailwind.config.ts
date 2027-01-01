import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        gm: {
          purple: '#F0B44C',
          purpleSoft: '#F7D59A',
          orange: '#F97316',
          teal: '#19A89D',
          coral: '#E45B55',
          black: '#F7F3EA',
          charcoal: '#FFFDFC',
          surface: '#F1EDE4',
          elevated: '#E7E1D7',
          border: '#DDD5C8',
          text: '#101113',
          muted: '#68645E',
          success: '#16794A',
          warning: '#D97706',
          danger: '#C33C35',
          info: '#2563EB',
          focus: '#19A89D',
          hover: '#D98A06',
          active: '#B86A00',
          disabled: '#C8C1B6',
          midnight: '#151A20',
          midnightSoft: '#242B33',
          champagne: '#E9D6AA',
          ivory: '#FFFDFC',
          stageGlow: '#F2C66D',
          onPrimary: '#FFFFFF',
        },
      },
    },
  },
  plugins: [],
};

export default config;
