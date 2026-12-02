export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        verde: {
          escuro: '#1A4731',
          DEFAULT: '#2D6A4F',
          medio: '#3D8C68',
          claro: '#E8F5EE',
        },
        ouro: {
          DEFAULT: '#D4A017',
          claro: '#FFF8E7',
          borda: '#FCD34D',
        },
      },
      fontFamily: {
        sora: ['Sora', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 4px rgba(26,71,49,0.08), 0 1px 2px rgba(26,71,49,0.04)',
        'card-hover': '0 4px 12px rgba(26,71,49,0.12)',
      },
    },
  },
  plugins: [],
}
